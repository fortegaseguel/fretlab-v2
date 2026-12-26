import { newId } from "./ids";
import { effects } from "./expression";
import { importer, type model } from "@coderline/alphatab";
import type { Material } from "./session";
import type { MusicalEvent, ScoreMeasure } from "./components/model";

/**
 * Playing order of the bars: repeats and numbered endings are written out, so that the
 * track can be used as a backing. Every bar keeps its written number. Jumps such as
 * D.S. or Coda are not followed.
 */
export function playingOrder(
  bars: Pick<model.MasterBar, "isRepeatStart" | "repeatCount" | "alternateEndings">[],
) {
  const order: number[] = [];
  let start = 0,
    pass = 1,
    i = 0;
  while (i < bars.length && order.length < 4000) {
    const bar = bars[i];
    if (bar.isRepeatStart && i !== start) {
      start = i;
      pass = 1;
    }
    if (bar.alternateEndings && !(bar.alternateEndings & (1 << (pass - 1)))) {
      i++;
      continue;
    }
    order.push(i);
    if (bar.repeatCount > 1) {
      if (pass < bar.repeatCount) {
        pass++;
        i = start;
        continue;
      }
      start = i + 1;
      pass = 1;
    }
    i++;
  }
  return order;
}

/** Tonic of a key signature given in fifths. */
const tonicOf = (fifths: number, minor: boolean) => (((fifths * 7 + (minor ? 9 : 0)) % 12) + 12) % 12;

export async function importGuitarPro(file: File): Promise<Material[]> {
  const score = importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(await file.arrayBuffer()));
  const order = playingOrder(score.masterBars);
  const results: Material[] = [];
  const piece = { id: newId(), title: score.title || file.name.replace(/\.[^.]+$/, "") };
  for (const track of score.tracks) {
    for (const staff of track.staves) {
      if (staff.isPercussion) continue;
      // With a capo, fret 0 is the capo itself.
      const tuning = [...staff.tuning].reverse().map((n) => n + staff.capo);
      if (!tuning.length) continue;
      const events: MusicalEvent[] = [];
      const measures: ScoreMeasure[] = [];
      let offset = 0;
      for (const index of order) {
        const bar = staff.bars[index];
        const master = bar.masterBar;
        const numerator = master.timeSignatureNumerator,
          denominator = master.timeSignatureDenominator;
        const written = Math.round((480 * 4 * numerator) / denominator);
        let length = master.isAnacrusis ? Math.round(master.calculateDuration(true) / 2) : written;
        const voices = bar.voices.filter((v) => v.beats.some((b) => b.notes.length));
        voices.forEach((voice, part) => {
          for (const beat of voice.beats) {
            const start = Math.round(beat.playbackStart / 2);
            const duration = Math.max(1, Math.round(beat.playbackDuration / 2));
            length = Math.max(length, start + duration);
            for (const note of beat.notes) {
              const string = note.string - 1;
              if (string < 0 || string >= tuning.length || note.fret < 0) continue;
              events.push({
                id: String(events.length),
                track: "lead",
                // A harmonic sounds above the fret where it is touched.
                pitch: note.isHarmonic ? note.realValue : tuning[string] + note.fret,
                string,
                fret: note.fret,
                startTick: offset + start,
                durationTicks: duration,
                velocity: 80,
                ...(voices.length > 1 && { part: part ? "lower" : "upper" }),
                ...effects(note),
              });
            }
          }
        });
        measures.push({
          number: index + 1,
          start: offset,
          end: offset + length,
          numerator,
          ...(denominator !== 4 && { denominator }),
        });
        offset += length;
      }
      if (events.length) {
        const first = staff.bars[order[0]];
        results.push({
          id: newId(),
          title: piece.title + " · " + track.name,
          source: "import",
          piece: {
            ...piece,
            track: track.name + (track.staves.length > 1 ? " " + (track.staves.indexOf(staff) + 1) : ""),
          },
          tuning,
          root: tonicOf(first.keySignature, first.keySignatureType === 1),
          min: 0,
          max: Math.max(12, ...events.map((e) => e.fret ?? 0)),
          score: {
            events: events.sort((a, b) => a.startTick - b.startTick),
            durationTicks: offset,
            tempo: [{ tick: 0, bpm: score.tempo || 90 }],
            beatsPerBar: ((measures[0]?.numerator ?? 4) * 4) / (measures[0]?.denominator ?? 4),
            measures,
          },
        });
      }
    }
  }
  if (!results.length) throw new Error("No se encontraron pistas de guitarra con digitación.");
  return results;
}

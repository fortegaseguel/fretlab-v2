import { effects } from "./expression";
import { importer } from "@coderline/alphatab";
import type { Material } from "./session";
import type { MusicalEvent } from "./components/model";
export async function importGuitarPro(file: File): Promise<Material[]> {
  const score = importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(await file.arrayBuffer()));
  const results: Material[] = [];
  for (const track of score.tracks) {
    for (const staff of track.staves) {
      const tuning = [...staff.tuning].reverse();
      if (!tuning.length) continue;
      const events: MusicalEvent[] = [];
      const measures: { number: number; start: number; end: number; numerator: number }[] = [];
      let offset = 0;
      for (const bar of staff.bars) {
        let barLength = 0;
        for (const voice of bar.voices) {
          let local = 0;
          for (const beat of voice.beats) {
            const duration = Math.max(1, Math.round(beat.playbackDuration / 2));
            for (const note of beat.notes) {
              const string = note.string - 1;
              if (string < 0 || string >= tuning.length || note.fret < 0) continue;
              events.push({
                id: String(events.length),
                track: "lead",
                pitch: tuning[string] + note.fret,
                string,
                fret: note.fret,
                startTick: offset + local,
                durationTicks: duration,
                velocity: 80,
                ...effects(note),
              });
            }
            local += duration;
          }
          barLength = Math.max(barLength, local);
        }
        const numerator = bar.masterBar.timeSignatureNumerator;
        const denominator = bar.masterBar.timeSignatureDenominator;
        const length = Math.max(barLength, Math.round((480 * 4 * numerator) / denominator));
        measures.push({ number: measures.length + 1, start: offset, end: offset + length, numerator });
        offset += length;
      }
      if (events.length)
        results.push({
          id: crypto.randomUUID(),
          title: (score.title || file.name) + " · " + track.name,
          source: "import",
          tuning,
          root: 0,
          min: 0,
          max: Math.max(12, ...events.map((e) => e.fret ?? 0)),
          score: {
            events: events.sort((a, b) => a.startTick - b.startTick),
            durationTicks: offset,
            tempo: [{ tick: 0, bpm: score.tempo || 90 }],
            beatsPerBar: measures[0]?.numerator ?? 4,
            measures,
          },
        });
    }
  }
  if (!results.length) throw new Error("No se encontraron pistas de guitarra con digitación.");
  return results;
}

import { PPQ, type MusicalEvent, type ScoreMeasure } from "./components/model";
import { measureIndex } from "./components/score-measures";
import type { HarmonySpan } from "./harmonic-map";
import { spellOver } from "./theory";

/**
 * A performer's reading of a written phrase. Pitches, rhythm, strings and frets
 * stay as written. Accents, joined notes and vibrato are added by explicit
 * rules, and every technique is reported so that the student can judge it.
 */
export interface Choice {
  tick: number;
  bar: number;
  text: string;
}
const fretted = (e: MusicalEvent) => e.fret !== undefined && e.fret > 0;

export function interpret(
  events: MusicalEvent[],
  measures: ScoreMeasure[],
  harmony: HarmonySpan[],
  root: number,
): { events: MusicalEvent[]; choices: Choice[] } {
  const attacks = new Map<number, MusicalEvent[]>();
  for (const e of events)
    if (e.track === "lead" && e.pitch !== undefined && !e.muted)
      attacks.set(e.startTick, [...(attacks.get(e.startTick) ?? []), e]);
  const groups = [...attacks].sort(([a], [b]) => a - b);
  const changes = new Map<MusicalEvent, Partial<MusicalEvent>>();
  const choices: Choice[] = [];
  const arrivals = new Set(harmony.filter((h, i) => i && h.root !== harmony[i - 1].root).map((h) => h.start));
  const peak = Math.max(...groups.flatMap(([, notes]) => notes.map((n) => n.pitch!)));
  const name = (e: MusicalEvent) =>
    spellOver(
      e.pitch!,
      harmony.find((h) => h.start <= e.startTick && e.startTick < h.end),
      root,
    );
  let lastJoin = -Infinity,
    lastSlide = -Infinity;
  groups.forEach(([tick, notes], i) => {
    const bar = measureIndex(measures, tick);
    const at = tick - (measures[bar]?.start ?? 0);
    // Metric weight: the downbeat leads, offbeats recede, an arrival is marked.
    const weight = at % PPQ ? 0.76 : at === 0 ? 1 : at === 2 * PPQ ? 0.94 : 0.88;
    const sorted = [...notes].sort((a, b) => a.pitch! - b.pitch!);
    sorted.forEach((e, voice) => {
      const top = voice === sorted.length - 1;
      const level =
        weight *
        (top ? 1 : voice ? 0.72 : 0.84) *
        (arrivals.has(tick) && top ? 1.06 : 1) *
        (e.pitch === peak && groups.length > 2 ? 1.06 : 1);
      changes.set(e, {
        velocity: Math.max(
          1,
          Math.min(127, Math.round((e.velocity > 1 ? e.velocity : e.velocity * 127) * level * 1.06)),
        ),
        // A chord is strummed from the low string, not struck like a piano.
        attackOffsetTicks: voice ? voice * 7 : undefined,
      });
    });
    if (notes.length !== 1) return;
    const e = notes[0];
    const next = groups[i + 1]?.[0] ?? Infinity;
    const release = tick + e.durationTicks;
    if (fretted(e) && (e.durationTicks >= 2 * PPQ || (e.durationTicks >= PPQ && next > release))) {
      changes.get(e)!.vibrato = true;
      choices.push({
        tick,
        bar,
        text: `Vibrato en ${name(e)}. La nota se sostiene, así que cobra vida cuando ya está afinada.`,
      });
    }
    const before = groups[i - 1];
    if (!before || before[1].length !== 1) return;
    const p = before[1][0];
    if (p.string === undefined || p.string !== e.string || p.startTick + p.durationTicks !== tick) return;
    const distance = e.fret! - p.fret!;
    if (!distance) return;
    const shift = p.position !== undefined && e.position !== undefined && p.position !== e.position;
    if (shift || arrivals.has(tick)) {
      const far = shift ? 5 : 2;
      if (fretted(p) && fretted(e) && Math.abs(distance) <= far && tick - lastSlide >= 4 * PPQ) {
        changes.get(e)!.articulation = distance > 0 ? "slide-up" : "slide-down";
        choices.push({
          tick,
          bar,
          text: `Slide de ${name(p)} a ${name(e)}. ${
            shift
              ? "Aprovecha el cambio de posición para no cortar la línea."
              : "La línea llega al acorde nuevo sin volver a pulsar."
          }`,
        });
        lastSlide = lastJoin = tick;
      }
      return;
    }
    // Join weak notes to the strong one before them, never two in a row.
    if (at % PPQ && Math.abs(distance) <= 4 && e.durationTicks <= PPQ && tick - lastJoin > PPQ / 2) {
      changes.get(e)!.articulation = distance > 0 ? "hammer-on" : "pull-off";
      choices.push({
        tick,
        bar,
        text: `${distance > 0 ? "Hammer-on" : "Pull-off"} de ${name(p)} a ${name(e)}. Púa en el pulso, ligado en el contratiempo.`,
      });
      lastJoin = tick;
    }
  });
  return {
    events: events.map((e) => (changes.has(e) ? { ...e, ...changes.get(e) } : e)),
    choices: choices.sort((a, b) => a.tick - b.tick),
  };
}

/** Styles whose rhythm section plays triplet eighths. */
export const swingStyles = new Set(["swing", "blues"]);
const LONG = (PPQ * 2) / 3;
const lead = (events: MusicalEvent[]) => events.filter((e) => e.track === "lead");
const edges = (e: MusicalEvent) => [e.startTick, e.startTick + e.durationTicks];
const beatOf = (tick: number) => Math.floor(tick / PPQ);

/** Beats divided in two eighths. Written triplets already sit on the swing grid. */
export function swungBeats(events: MusicalEvent[]) {
  const beats = new Set<number>();
  for (const e of lead(events)) for (const t of edges(e)) if (t % PPQ === PPQ / 2) beats.add(beatOf(t));
  return beats;
}
/** Sixteenths, or triplets and eighths in one beat, would be distorted. */
export function canSwing(events: MusicalEvent[]) {
  const beats = swungBeats(events);
  return lead(events).every((e) =>
    edges(e).every((t) => {
      const inBeat = t % PPQ;
      return !inBeat || inBeat === PPQ / 2 || (inBeat % (PPQ / 3) === 0 && !beats.has(beatOf(t)));
    }),
  );
}
/** Written position to played position, continuous inside each swung beat. */
export function swung(tick: number, beats: Set<number>) {
  if (!beats.has(beatOf(tick))) return tick;
  const t = tick % PPQ,
    half = PPQ / 2;
  return tick - t + (t <= half ? (t * LONG) / half : LONG + ((t - half) * (PPQ - LONG)) / half);
}
export function unswung(tick: number, beats: Set<number>) {
  if (!beats.has(beatOf(tick))) return tick;
  const t = tick % PPQ,
    half = PPQ / 2;
  return tick - t + (t <= LONG ? (t * half) / LONG : half + ((t - LONG) * half) / (PPQ - LONG));
}
export function swing(events: MusicalEvent[]) {
  const beats = swungBeats(events);
  return events.map((e) => {
    if (e.track !== "lead") return e;
    const startTick = Math.round(swung(e.startTick, beats));
    return {
      ...e,
      startTick,
      durationTicks: Math.round(swung(e.startTick + e.durationTicks, beats)) - startTick,
    };
  });
}

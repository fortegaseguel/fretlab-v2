import { chordName, inferHarmony, type HarmonySpan } from "./harmonic-map";
import type { Material } from "./session";
import { scoreMeasures } from "./components/score-measures";
import type { MusicalEvent } from "./components/model";

export const approaches = {
  secondary: "Dominante secundario",
  passing: "Dominante de paso (sustituto tritonal)",
  dim: "Disminuido de paso",
  aug: "Aumentado de paso",
};
export type Approach = keyof typeof approaches;
export function approach(target: HarmonySpan, kind: Approach, tonic: number) {
  const offset = { secondary: 7, passing: 1, dim: 11, aug: 7 }[kind];
  const quality = ({ secondary: "7", passing: "7", dim: "dim", aug: "aug" } as const)[kind];
  const h: HarmonySpan = {
    ...target,
    root: (target.root + offset) % 12,
    quality,
    origin: "modified",
    bass: undefined,
    partial: undefined,
  };
  const name = kind === "secondary" && target.root === tonic ? "Dominante principal" : approaches[kind];
  const motion = {
    secondary: "La tercera sube un semitono hacia la fundamental.",
    passing: "La fundamental desciende un semitono hacia el acorde de llegada.",
    dim: "La fundamental del disminuido sube un semitono.",
    aug: "La tercera del aumentado asciende a la fundamental de llegada.",
  };
  return { h, name, description: chordName(h) + " → " + chordName(target, tonic) + ". " + motion[kind] };
}
export function insertApproach(m: Material, index: number, kind: Approach): Material {
  const harmony = [...(m.harmony ?? inferHarmony(m.score))];
  const prev = harmony[index - 1],
    target = harmony[index];
  if (!prev || !target || prev.end !== target.start || prev.end - prev.start < 480)
    throw new Error("Elige un destino con al menos un pulso de armonía inmediatamente anterior.");
  const { h, name } = approach(target, kind, m.root);
  const start = prev.end - Math.min(480, Math.floor((prev.end - prev.start) / 2));
  if (prev.root === h.root && prev.quality === h.quality)
    throw new Error("Ese acorde ya precede al destino.");
  harmony.splice(index - 1, 1, { ...prev, end: start }, { ...h, start, end: prev.end });
  return {
    ...m,
    lesson: undefined,
    id: crypto.randomUUID(),
    parentId: m.id,
    source: "playground",
    title: m.title + " · " + name,
    harmony,
  };
}

// A melodic variation takes the upper line, retaining its exact string positions and rests.
export function varyMelody(m: Material, enrich: boolean): Material {
  const byTime = new Map<number, MusicalEvent>();
  const written = m.score.events.some((e) => e.voice === "melody");
  for (const e of m.score.events) {
    if (e.track !== "lead" || e.pitch === undefined || (written && e.voice !== "melody")) continue;
    if ((byTime.get(e.startTick)?.pitch ?? -1) < e.pitch) byTime.set(e.startTick, { ...e, muted: false });
  }
  const line = [...byTime.values()].sort((a, b) => a.startTick - b.startTick);
  const harmony = m.harmony ?? inferHarmony(m.score);
  const starts = [...scoreMeasures(m.score), ...harmony].map((h) => h.start).sort((a, b) => a - b);
  const boundaries = new Set(starts);
  let boundary = 0;
  const events: MusicalEvent[] = [];
  const free = (e: MusicalEvent) =>
    !e.continued && (!e.articulation || e.articulation === "normal") && !e.pitchCurve;
  let changes = 0;
  for (const [i, e] of line.entries()) {
    const next = line[i + 1],
      prev = events.at(-1);
    while (boundary < starts.length && starts[boundary] <= e.startTick) boundary++;
    if (
      !enrich &&
      prev &&
      next &&
      free(e) &&
      free(prev) &&
      free(next) &&
      !boundaries.has(e.startTick) &&
      prev.startTick + prev.durationTicks === e.startTick &&
      e.durationTicks <= 480 &&
      (e.startTick % 960 !== 0 || e.pitch === prev.pitch) &&
      prev.durationTicks + e.durationTicks <= 960 &&
      (starts[boundary] ?? Infinity) >= e.startTick + e.durationTicks &&
      (starts[boundary - 1] ?? 0) <= prev.startTick
    ) {
      prev.durationTicks += e.durationTicks;
      changes++;
      continue;
    }
    events.push(e);
    if (
      !enrich ||
      !next ||
      !free(e) ||
      !free(next) ||
      e.durationTicks < 480 ||
      next.startTick !== e.startTick + e.durationTicks ||
      next.fret === undefined ||
      next.string === undefined ||
      next.pitch === undefined ||
      (changes && !boundaries.has(next.startTick) && next.startTick % 960 !== 0)
    )
      continue;
    const distance = Math.sign(e.pitch! - next.pitch) || -1;
    const d = [distance, -distance].find(
      (d) => next.fret! + d >= m.min && next.fret! + d <= m.max && next.pitch! + d !== e.pitch,
    );
    if (!d) continue;
    e.durationTicks -= 240;
    events.push({
      id: "approach:" + crypto.randomUUID(),
      track: "lead",
      pitch: next.pitch + d,
      string: next.string,
      fret: next.fret + d,
      startTick: next.startTick - 240,
      durationTicks: 240,
      velocity: next.velocity * 0.8,
      voice: next.voice,
    });
    changes++;
  }
  if (!changes && (enrich || events.length === m.score.events.length))
    throw new Error(
      "No hay notas aptas para esta variación sin alterar silencios, técnicas o límites de compás.",
    );
  return {
    ...m,
    source: "playground",
    id: crypto.randomUUID(),
    parentId: m.id,
    lesson: undefined,
    fingering: undefined,
    title: m.title + (enrich ? " · Aproximaciones" : " · Melodía reducida"),
    harmony,
    score: { ...m.score, events },
  };
}

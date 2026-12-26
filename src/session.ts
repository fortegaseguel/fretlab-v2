import { newId } from "./ids";
import type { StyleId } from "./style-backing";
import type { HarmonySpan } from "./harmonic-map";
import { inferHarmony } from "./harmonic-map";
import { fingerPhrase, type FingeringOptions } from "./music";
import type { MusicalEvent, Score } from "./components/model";
import type { LessonContext } from "./lesson-transfer";
export const tuning = [40, 45, 50, 55, 59, 64];
export interface Material {
  id: string;
  title: string;
  source: "study" | "playground" | "import";
  score: Score;
  tuning: number[];
  root: number;
  min: number;
  max: number;
  harmony?: HarmonySpan[];
  /** Feel the phrase was written for. */
  style?: StyleId;
  parentId?: string;
  registerShift?: number;
  /** Lessons by layers: how many notes of each chord are in play, and the strings they use. */
  layer?: { size: number; strings: number[]; neckEnd: number };
  lesson?: LessonContext;
  /** A track of a Guitar Pro file: every track of the same file is one piece. */
  piece?: { id: string; title: string; track: string };
  /** How the route was fingered: hand opening used, allowed maximum and position shifts. */
  fingering?: {
    span: number;
    reach: number;
    /** Chords played in another disposition than written, explained. */
    revoiced: string[];
    /** Some written technique had no route in this key and is picked instead. */
    adapted?: boolean;
    shifts: { beat: number; from: number; to: number }[];
  };
}
export function makeMaterial(
  title: string,
  notes: number[][],
  bpm = 90,
  root = 0,
  min = 0,
  max = 12,
  source: Material["source"] = "study",
  step = 480,
  options: FingeringOptions = {},
): Material {
  const path = fingerPhrase(notes, min, max, options);
  if (path.length !== notes.length)
    throw new Error("No existe una digitación completa en la región seleccionada.");
  const events: MusicalEvent[] = notes.flatMap((ns, i) =>
    ns.map((pitch, j) => ({
      id: i + ":" + j,
      track: "lead",
      pitch,
      startTick: i * step,
      durationTicks: step,
      velocity: 90,
      string: 6 - path[i][j].string,
      fret: path[i][j].fret,
    })),
  );
  const score: Score = {
    events,
    durationTicks: notes.length * step,
    tempo: [{ tick: 0, bpm }],
    beatsPerBar: 4,
  };
  return {
    id: newId(),
    title,
    source,
    score,
    harmony: inferHarmony(score),
    tuning: [...tuning],
    root,
    min,
    max,
  };
}
export function readLibrary(): Material[] {
  try {
    return JSON.parse(localStorage.getItem("fretlab.v2.materials") || "[]");
  } catch {
    return [];
  }
}
export function saveMaterial(m: Material) {
  const all = readLibrary();
  localStorage.setItem("fretlab.v2.materials", JSON.stringify([m, ...all.filter((x) => x.id !== m.id)]));
}
export function deleteMaterial(id: string) {
  localStorage.setItem("fretlab.v2.materials", JSON.stringify(readLibrary().filter((x) => x.id !== id)));
}
export function simplify(m: Material): Material {
  const groups = new Map<number, MusicalEvent[]>();
  for (const e of m.score.events) {
    const g = groups.get(e.startTick) ?? [];
    g.push(e);
    groups.set(e.startTick, g);
  }
  const events = [...groups.values()].map((g) =>
    g.reduce((a, b) => ((a.pitch ?? 0) >= (b.pitch ?? 0) ? a : b)),
  );
  return {
    ...m,
    id: newId(),
    parentId: m.id,
    title: m.title + " · voz superior",
    score: { ...m.score, events },
  };
}
export function transpose(m: Material, delta: number): Material {
  const groups = new Map<number, MusicalEvent[]>();
  for (const e of m.score.events) {
    const g = groups.get(e.startTick) ?? [];
    g.push(e);
    groups.set(e.startTick, g);
  }
  const rows = [...groups.values()].sort((a, b) => a[0].startTick - b[0].startTick);
  if (rows.some((g) => g.some((e) => e.pitch === undefined))) throw new Error("Material sin altura definida");
  const path = fingerPhrase(
    rows.map((g) => g.map((e) => e.pitch! + delta)),
    m.min,
    m.max,
  );
  if (path.length !== rows.length) throw new Error("La transposición no cabe en la región.");
  return {
    ...m,
    id: newId(),
    parentId: m.id,
    harmony: m.harmony?.map((h) => ({
      ...h,
      root: (h.root + delta + 12) % 12,
      bass: h.bass === undefined ? undefined : (h.bass + delta + 12) % 12,
    })),
    title: m.title + " · " + (delta > 0 ? "+" : "") + delta + " st",
    root: (m.root + delta + 12) % 12,
    score: {
      ...m.score,
      events: rows.flatMap((g, i) =>
        g.map((e, j) => ({
          ...e,
          pitch: e.pitch! + delta,
          string: 6 - path[i][j].string,
          fret: path[i][j].fret,
        })),
      ),
    },
  };
}

// Fingering engine policy on top of the route search (music.ts / nearestRegion).
// - Starts with the compact hand (4 frets) and widens only as far as the learner allows.
// - Never violates an explicit constraint (strings, skip, fixed register): when nothing fits,
//   it reports where, why, and which single change would make it playable.
// - Assigns left-hand fingers from the chosen hand position.
import { voicings, type FingeringOptions, type Position } from "./music";
import { spellIn } from "./harmonic-map";

/** Largest fret distance (max − min fretted) the hand may cover: 3 → 4 frets (one per finger). */
export type Reach = 3 | 4 | 5;
export const COMPACT: Reach = 3;
export const reachLabels: Record<Reach, string> = {
  3: "Compacta · 4 trastes, un dedo por traste",
  4: "Moderada · hasta 5 trastes",
  5: "Amplia · hasta 6 trastes",
};

export type Fix = {
  label: string;
  change: { reach?: Reach; skip?: boolean; strings?: number[]; register?: "auto" };
};
export type Diagnosis = {
  message: string;
  /** Where it fails: attack index, beat and the notes involved. */
  at?: { index: number; beat?: number; notes: number[] };
  fixes: Fix[];
};
export class FingeringError extends Error {
  constructor(public diagnosis: Diagnosis) {
    super(diagnosis.message);
  }
}

type Solver<T> = (policy: FingeringOptions) => T | null;

/** Try compact first, then widen one fret at a time up to `reach`. */
export function widen<T>(
  policy: FingeringOptions,
  reach: number,
  solve: Solver<T>,
): { result: T; span: number } | null {
  const start = Math.min(policy.maxSpan ?? COMPACT, reach);
  for (let span = start; span <= Math.max(start, reach); span++) {
    const result = solve({ ...policy, maxSpan: span });
    if (result) return { result, span };
  }
  return null;
}

const ALL_STRINGS = [1, 2, 3, 4, 5, 6];
const playableAt = (notes: number[], octaves: number[], policy: FingeringOptions) =>
  octaves.some(
    (o) =>
      voicings(
        notes.map((n) => n + o),
        0,
        24,
        policy,
      ).length > 0,
  );

/** The set as written, or (3+ notes) in drop 2 / drop 3, keeping the top note. */
const dispositions = (set: number[]) => {
  if (set.length < 3) return [set];
  const down = [...set].sort((a, b) => b - a);
  return [set, ...[1, 2].map((d) => down.map((n, j) => (j === d ? n - 12 : n)))];
};
const playableSomehow = (notes: number[], octaves: number[], policy: FingeringOptions) =>
  dispositions(notes).some((d) => playableAt(d, octaves, policy));

/** Explain why no route exists and which single change would make it playable. */
export function diagnose(
  sets: number[][],
  policy: FingeringOptions,
  reach: number,
  register: number | "auto",
  beats?: number[],
  meter = 4,
  tonic?: number,
): Diagnosis {
  const octaves = register === "auto" ? [0, -12, 12, -24, 24] : [register];
  const strict = { ...policy, maxSpan: reach };
  const index = sets.findIndex((ns) => !playableSomehow(ns, octaves, strict));
  const where = (i: number) => {
    const beat = beats?.[i];
    if (beat === undefined) return "";
    const bar = Math.floor(beat / meter) + 1,
      pulse = Math.round(((beat % meter) + 1) * 100) / 100;
    return " en el compás " + bar + ", tiempo " + pulse;
  };
  if (index < 0)
    return {
      message:
        "Cada ataque se puede tocar por separado, pero no hay un recorrido continuo dentro de una región con esta extensión de mano.",
      fixes:
        reach < 5
          ? [{ label: "Permitir hasta " + (reach + 2) + " trastes", change: { reach: (reach + 1) as Reach } }]
          : [],
    };
  const notes = [...sets[index]].sort((a, b) => a - b);
  const names = notes.map((n) => spellIn(n % 12, tonic)).join("–");
  const fixes: Fix[] = [];
  const reasons: string[] = [];
  if (
    policy.stringPolicy === "skip" &&
    notes.length === 2 &&
    playableSomehow(notes, octaves, { ...strict, stringPolicy: "auto" })
  ) {
    reasons.push("con salto de cuerda obligatorio esa doble nota no cabe en la mano");
    fixes.push({ label: "Quitar el salto de cuerda", change: { skip: false } });
  }
  const strings = policy.strings ?? ALL_STRINGS;
  if (strings.length < 6 && playableSomehow(notes, octaves, { ...strict, strings: ALL_STRINGS })) {
    reasons.push(
      notes.length > strings.length
        ? "hay " + notes.length + " notas simultáneas y solo " + strings.length + " cuerdas habilitadas"
        : "las cuerdas habilitadas no alcanzan esas alturas a la vez",
    );
    fixes.push({ label: "Habilitar las seis cuerdas", change: { strings: ALL_STRINGS } });
  }
  for (const wider of [4, 5] as Reach[])
    if (wider > reach && playableSomehow(notes, octaves, { ...policy, maxSpan: wider })) {
      reasons.push("necesita abrir la mano a " + (wider + 1) + " trastes");
      fixes.push({ label: "Permitir hasta " + (wider + 1) + " trastes", change: { reach: wider } });
      break;
    }
  if (register !== "auto" && playableSomehow(notes, [0, -12, 12, -24, 24], strict)) {
    reasons.push("el registro fijado deja esas notas fuera del mástil");
    fixes.push({ label: "Registro automático", change: { register: "auto" } });
  }
  if (!fixes.length) {
    const low = notes[0] + Math.min(...octaves),
      high = notes[notes.length - 1] + Math.max(...octaves);
    reasons.push(
      notes[notes.length - 1] - notes[0] > 48 || high < 40 || low > 88
        ? "las alturas quedan fuera del registro de la guitarra"
        : "ni abriendo la mano a 6 trastes existe una posición para esas notas juntas",
    );
  }
  return {
    message:
      "No hay digitación para " +
      names +
      where(index) +
      ": " +
      reasons.join("; ") +
      ". No se cambió ninguna restricción por ti.",
    at: { index, beat: beats?.[index], notes },
    fixes,
  };
}

/**
 * Left-hand fingers for one attack, from the hand position (fret of the index finger).
 * Open strings get 0. Notes beyond the 4-fret box are stretches of the 1st or 4th finger.
 */
export function assignFingers(
  voicing: Position[],
  anchor: number,
): { finger: number; stretch: boolean; barre?: boolean }[] {
  type Finger = { finger: number; stretch: boolean; barre?: boolean };
  const out = voicing.map((p): Finger => {
    if (p.fret === 0) return { finger: 0, stretch: false };
    const offset = p.fret - anchor;
    if (offset < 0) return { finger: 1, stretch: true };
    if (offset > 3) return { finger: 4, stretch: true };
    return { finger: offset + 1, stretch: false };
  });
  // Two notes on the same fret: give the thicker string a free neighbouring finger;
  // the index finger, or no free finger, means a (partial) barre.
  const used = new Set(out.map((f) => f.finger));
  voicing.forEach((p, k) => {
    const f = out[k];
    if (!f.finger) return;
    const twin = voicing.findIndex((q, m) => m !== k && q.fret === p.fret && out[m].finger === f.finger);
    if (twin < 0) return;
    if (f.finger === 1) {
      out[k] = { ...f, barre: true };
      out[twin] = { ...out[twin], barre: true };
      return;
    }
    const thicker = p.string > voicing[twin].string ? k : twin;
    const free = [f.finger - 1, f.finger + 1].find((x) => x >= 2 && x <= 4 && !used.has(x));
    if (free !== undefined) {
      out[thicker] = { ...out[thicker], finger: free };
      used.add(free);
    } else {
      out[k] = { ...f, barre: true };
      out[twin] = { ...out[twin], barre: true };
    }
  });
  return out;
}

/** Hand position changes along the route: where the index finger moves and how far. */
export function positionShifts(anchors: number[], beats: number[]) {
  const shifts: { beat: number; from: number; to: number }[] = [];
  for (let i = 1; i < anchors.length; i++)
    if (anchors[i] !== anchors[i - 1]) shifts.push({ beat: beats[i], from: anchors[i - 1], to: anchors[i] });
  return shifts;
}

export const fingerNames = ["al aire", "índice", "medio", "anular", "meñique"];

/**
 * Re-voice simultaneous sets of three or more notes that no hand can play as written:
 * drop 2, then drop 3 (an inner voice moves down an octave). The top note (melody) never moves.
 * Every change is reported so the learner knows the disposition differs from the written one.
 */
export function revoice(
  sets: number[][],
  policy: FingeringOptions,
  reach: number,
  register: number | "auto",
  beats?: number[],
  meter = 4,
  tonic?: number,
): { sets: number[][]; changes: string[] } {
  const octaves = register === "auto" ? [0, -12, 12, -24, 24] : [register];
  const strict = { ...policy, maxSpan: reach };
  const memo = new Map<string, number[] | null>();
  const grouped = new Map<string, Set<number>>();
  const out = sets.map((set, i) => {
    if (set.length < 3) return set;
    const key = set.join(",");
    if (!memo.has(key)) {
      let found: number[] | null = null;
      if (!playableAt(set, octaves, strict)) {
        const down = [...set].sort((a, b) => b - a); // high → low
        for (const drop of [1, 2]) {
          if (drop >= down.length - 0) break;
          const moved = down.map((n, j) => (j === drop ? n - 12 : n));
          if (playableAt(moved, octaves, strict)) {
            found = moved;
            break;
          }
        }
      }
      memo.set(key, found);
    }
    const replaced = memo.get(key);
    if (!replaced) return set;
    const sorted = [...set].sort((a, b) => b - a);
    const dropIndex = sorted.findIndex((n, j) => replaced[j] !== n);
    const name = spellIn(sorted[dropIndex] % 12, tonic);
    const beat = beats?.[i];
    const text =
      "acorde en drop " + (dropIndex + 1) + " (" + name + " baja una octava; la melodía no cambia).";
    const bars = grouped.get(text) ?? new Set<number>();
    if (beat !== undefined) bars.add(Math.floor(beat / meter) + 1);
    grouped.set(text, bars);
    // keep the original order of voices so fingering indices stay aligned
    return set.map((n) => (n === sorted[dropIndex] ? n - 12 : n));
  });
  const changes = [...grouped].map(([text, bars]) => {
    const list = [...bars].sort((a, b) => a - b);
    if (!list.length) return text[0].toUpperCase() + text.slice(1);
    const span =
      list.length > 2 && list.every((b, k) => k === 0 || b === list[k - 1] + 1)
        ? list[0] + "–" + list[list.length - 1]
        : list.join(", ");
    return (list.length === 1 ? "Compás " : "Compases ") + span + ": " + text;
  });
  return { sets: out, changes };
}

/** Every close, drop 2, drop 3 and drop 2+4 disposition of the same notes, low to high. */
function inversions(set: number[]): number[][] {
  const close = [...new Set(set.map((n) => ((n % 12) + 12) % 12))].sort((a, b) => a - b);
  if (close.length !== set.length) return [];
  const bass = Math.floor(Math.min(...set) / 12) * 12;
  return close.flatMap((_, k) => {
    const stack = close.map((_, j) => close[(k + j) % close.length] + (k + j >= close.length ? 12 : 0));
    const drops = [[], [2], [3], [2, 4]].filter((d) => d.every((n) => n <= stack.length));
    return drops.flatMap((d) =>
      [-12, 0, 12, 24].map((o) =>
        stack.map((n, j) => n + bass + o - (d.includes(stack.length - j) ? 12 : 0)).sort((a, b) => a - b),
      ),
    );
  });
}
/**
 * A narrow region asks for another inversion, as a guitarist would do, before leaving it. The top
 * note stays when it can; otherwise the closest one is chosen. Returns null when nothing changes.
 */
export function settle(
  sets: number[][],
  min: number,
  max: number,
  policy: FingeringOptions,
  reach: number,
  register: number | "auto",
  beats: number[],
  meter: number,
): { sets: number[][]; octave: number; changes: string[] } | null {
  const strict = { ...policy, maxSpan: reach };
  const fits = (set: number[]) => voicings(set, min, max, strict).length > 0;
  let best: { sets: number[][]; octave: number; bars: Set<number>; cost: number } | null = null;
  for (const octave of register === "auto" ? [0, -12, 12] : [register]) {
    const memo = new Map<string, { set: number[]; cost: number } | null>();
    const bars = new Set<number>();
    let cost = Math.abs(octave) / 4;
    let previous: number | undefined;
    const out = sets.map((written, i) => {
      const set = written.map((n) => n + octave);
      if (fits(set)) {
        previous = Math.max(...set);
        return written;
      }
      if (set.length < 3) {
        cost += 12;
        return written;
      }
      const top = Math.max(...set),
        low = Math.min(...set);
      const key = set.join(",") + ":" + previous;
      if (!memo.has(key)) {
        const options = inversions(set)
          .filter(fits)
          .map((s) => ({
            set: s,
            cost:
              Math.abs(s.at(-1)! - top) * 2 +
              Math.abs(s[0] - low) * 0.5 +
              // Neighbouring chords move as little as possible.
              (previous === undefined ? 0 : Math.abs(s.at(-1)! - previous) * 0.5),
          }))
          .sort((a, b) => a.cost - b.cost);
        memo.set(key, options[0] ?? null);
      }
      const found = memo.get(key);
      if (!found) {
        cost += 30;
        return written;
      }
      cost += found.cost * 0.25;
      bars.add(Math.floor(beats[i] / meter) + 1);
      previous = found.set.at(-1);
      // Voices keep their order, so the bass stays the bass and the melody the melody.
      const order = [...set].sort((a, b) => a - b);
      return set.map((n) => found.set[order.indexOf(n)] - octave);
    });
    if (bars.size && (!best || cost < best.cost)) best = { sets: out, octave, bars, cost };
  }
  if (!best) return null;
  const list = [...best.bars].sort((a, b) => a - b);
  return {
    sets: best.sets,
    octave: best.octave,
    changes: [
      (list.length === 1 ? "Compás " : "Compases ") +
        list.join(", ") +
        ": otra inversión del mismo acorde para quedar entre los trastes " +
        min +
        " y " +
        max +
        ".",
    ],
  };
}

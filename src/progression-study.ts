import { cadenceStudies, designedCadence } from "./cadence-studies";
import { editChords, hasEdits, type ChordEdit } from "./progression-edit";
import type { Example, Attack } from "./guided-material";
import { formulas, type HarmonySpan } from "./harmonic-map";
import { pc } from "./theory";
import { voicings } from "./music";
type Chord = [number, HarmonySpan["quality"]];
type Plan = { label: string; minor?: boolean; chords: Chord[] };
export const plans: Record<string, Plan> = {
  ...Object.fromEntries(
    cadenceStudies.map((s) => [s.id, { label: s.label, minor: s.minor, chords: s.chords }]),
  ),
  turn: {
    label: "I–vi–ii–V",
    chords: [
      [0, "maj7"],
      [9, "m7"],
      [2, "m7"],
      [7, "7"],
    ],
  },
  pop: {
    label: "I–V–vi–IV",
    chords: [
      [0, "major"],
      [7, "major"],
      [9, "minor"],
      [5, "major"],
    ],
  },
  doo: {
    label: "I–vi–IV–V",
    chords: [
      [0, "major"],
      [9, "minor"],
      [5, "major"],
      [7, "7"],
    ],
  },
  minorCadence: {
    label: "i–iv–V7–i",
    minor: true,
    chords: [
      [0, "minor"],
      [5, "minor"],
      [7, "7"],
      [0, "minor"],
    ],
  },
  borrow: {
    label: "I–IV–iv–I",
    chords: [
      [0, "major"],
      [5, "major"],
      [5, "minor"],
      [0, "major"],
    ],
  },
  tritone: {
    label: "ii–♭II7–I",
    chords: [
      [2, "m7"],
      [1, "7"],
      [0, "maj7"],
      [0, "maj7"],
    ],
  },
  backdoor: {
    label: "ivm7–♭VII7–I",
    chords: [
      [5, "m7"],
      [10, "7"],
      [0, "maj7"],
      [0, "maj7"],
    ],
  },
  blues: {
    label: "Blues de 12 compases",
    chords: [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7].map((n) => [n, "7"] as Chord),
  },
  dorian: {
    label: "Vamp dórico i7–IV7",
    minor: true,
    chords: [
      [0, "m7"],
      [5, "7"],
      [0, "m7"],
      [5, "7"],
    ],
  },
};
export const resources = [
  "thirds",
  "sixths",
  "mixed",
  "triads",
  "sevenths",
  "arpeggio",
  "pent",
  "guides",
  "motif",
  "designed",
] as const;
export type Resource = (typeof resources)[number];
export const resourceLabels: Record<Resource, string> = {
  thirds: "Terceras",
  sixths: "Sextas",
  mixed: "Terceras y sextas",
  triads: "Tríadas",
  sevenths: "Tétradas",
  arpeggio: "Arpegios",
  pent: "Pentatónica contextual",
  guides: "Notas guía",
  motif: "Motivos y aproximaciones",
  designed: "Frases diseñadas · 3 niveles",
};
export function progressionExample(
  id: string,
  resource: Resource,
  root: number,
  seed = 0,
  edits?: ChordEdit[],
): Example {
  // Designed phrases keep their melody (reharmonization); generated resources are rebuilt over the edited chords.
  if (resource === "designed" && cadenceStudies.some((s) => s.id === id))
    return editChords(designedCadence(id, root, seed), edits);
  if (resource === "designed") resource = "motif";
  const plan = plans[id] ?? plans.jazz;
  const chords: HarmonySpan[] = plan.chords
    .map(([offset, quality], i) => ({
      root: pc(root + offset),
      quality,
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: (edits?.[i] ? "modified" : "pedagogical") as HarmonySpan["origin"],
    }))
    .map((h, i) => (edits?.[i] ? { ...h, root: pc(root + edits[i]![0]), quality: edits[i]![1] } : h));
  const attacks: Attack[] = [];
  let prev = 60;
  let rng = seed >>> 0;
  const rand = () => {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  };
  function nearest(pcs: number[], target: number) {
    return Array.from({ length: 25 }, (_, i) => 48 + i)
      .filter((n) => pcs.includes(pc(n)))
      .sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
  }
  for (const [i, h] of chords.entries()) {
    const ints = formulas[h.quality],
      pcs = ints.map((n) => pc(n + h.root));
    const r = nearest([h.root], prev);
    const tri = [r, r + ints[1], r + ints[2]];
    const seventh = ints[3] ?? (h.quality === "major" ? 11 : 10);
    const tetr = [...tri, r + seventh];
    const guide = [pc(h.root + ints[1]), pc(h.root + seventh)];
    const minor = ints[1] === 3;
    const pent = (minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map((n) => pc(n + h.root));
    const add = (notes: number[], beat: number, duration: number) => {
      attacks.push({ notes, beat: i * 4 + beat, duration });
      prev = notes[notes.length - 1];
    };
    if (resource === "triads" || resource === "sevenths") {
      const n = resource === "triads" ? tri : tetr;
      const pitchClasses = n.map(pc);
      const choices: number[][] = [];
      function collect(j: number, selected: number[]) {
        if (j === pitchClasses.length) {
          const sorted = [...selected].sort((a, b) => a - b);
          if (voicings(sorted, 0, 24, { maxSpan: 3 }).length) choices.push(sorted);
          return;
        }
        for (let p = 48; p <= 76; p++) if (pc(p) === pitchClasses[j]) collect(j + 1, [...selected, p]);
      }
      collect(0, []);
      choices.sort(
        (a, b) =>
          Math.abs(a[a.length - 1] - prev) - Math.abs(b[b.length - 1] - prev) ||
          a[a.length - 1] - a[0] - (b[b.length - 1] - b[0]),
      );
      const v = choices.length ? choices[(seed + i) % Math.min(choices.length, 3)] : n;
      add(v, 0, 1.75);
      add(v, 2.5, 1.25);
      continue;
    }
    if (resource === "guides") {
      const a = nearest([guide[0]], prev),
        b = nearest([guide[1]], a + 4);
      add([a, b], 0, 2);
      add([a, b], 2.5, 1);
      continue;
    }
    if (["thirds", "sixths", "mixed"].includes(resource)) {
      const a = nearest([pc(h.root + ints[1])], prev),
        b = nearest([h.root], a - 4);
      const d = resource === "thirds" ? 3 : resource === "sixths" ? 6 : (i + seed) % 2 ? 6 : 3;
      const pair = d === 3 ? [b, a] : [a, b + 12];
      add(pair, 0, 1);
      const fifth = nearest([pc(h.root + ints[2])], a);
      add(
        d === 3
          ? [nearest([pc(h.root + ints[1])], fifth - 4), fifth]
          : [fifth, nearest([pc(h.root + ints[1])], fifth + 9)],
        1.5,
        0.5,
      );
      add(pair, 2.5, 1.25);
      continue;
    }
    const pool = resource === "pent" ? pent : pcs;
    const offsets = resource === "arpeggio" ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, 0.5, 1.5, 2, 3];
    for (const [j, beat] of offsets.entries()) {
      const target = j === 0 || j === offsets.length - 1 ? pcs : pool;
      let n = nearest(target, prev + (j % 2 ? 3 : -2) + Math.round(rand() * 2));
      if (resource === "motif" && j === offsets.length - 2) n = nearest(pcs, prev) - 1;
      add([n], beat, Math.min(0.48, 4 - beat));
    }
  }
  return {
    title:
      plan.label + " · " + resourceLabels[resource] + (hasEdits(edits) ? " · progresión modificada" : ""),
    intention:
      "Sigue los cambios de acorde: escucha los apoyos, compara el registro y practica la misma estructura sobre otra tonalidad.",
    attacks,
    chords,
    root,
    meter: 4,
    beats: chords.length * 4,
  };
}

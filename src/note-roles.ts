import { formulas, type HarmonySpan } from "./harmonic-map";
import { chordDegrees, pc, spellOver } from "./theory";
import { soundingPitch, type MusicalEvent } from "./components/model";
// Melodic function of each note relative to the chord that sounds under it.
// Rule set (explicit, not stylistic judgement):
// - chord tone: root, guide (3rd/7th family) or other chord tone (5th, 6th, ♭9 written in the symbol);
// - non-chord tone on the beat or sustained ≥ 1 beat with an available tension name: tension;
// - otherwise diatonic to the key: passing; otherwise: chromatic;
// - target: chord tone that arrives on a chord change, or the last note of the phrase.
export type Role = "root" | "guide" | "chord" | "tension" | "passing" | "chromatic";
export type NoteRole = { role: Role; degree: string; target: boolean; label: string; name: string };
export const roleLabels: Record<Role, string> = {
  root: "Fundamental",
  guide: "Nota guía",
  chord: "Nota del acorde",
  tension: "Tensión",
  passing: "Nota de paso",
  chromatic: "Cromatismo",
};
const tensionNames: Record<number, string> = {
  1: "♭9",
  2: "9",
  3: "♯9",
  5: "11",
  6: "♯11",
  8: "♭13",
  9: "13",
};
const otherNames = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"];
export function keyScale(harmony: HarmonySpan[], keyRoot: number): number[] {
  const tonic = harmony.find((h) => pc(h.root) === pc(keyRoot));
  const minor = !!tonic && formulas[tonic.quality][1] === 3;
  // Minor keys accept natural and harmonic minor (leading tone) as diatonic material.
  return (minor ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).map((n) => pc(n + keyRoot));
}
export function noteRole(
  pitch: number,
  chord: HarmonySpan | undefined,
  scale: number[],
  strong: boolean,
): Omit<NoteRole, "target" | "name"> {
  if (!chord) {
    const diatonic = scale.includes(pc(pitch));
    return {
      role: diatonic ? "passing" : "chromatic",
      degree: "",
      label: diatonic ? roleLabels.passing : roleLabels.chromatic,
    };
  }
  const i = pc(pitch - chord.root),
    tones = formulas[chord.quality].map(pc),
    index = tones.indexOf(i);
  if (index >= 0) {
    const degree = chordDegrees[chord.quality][index];
    const role: Role = index === 0 ? "root" : /3|7/.test(degree) && !/9/.test(degree) ? "guide" : "chord";
    return { role, degree, label: roleLabels[role] };
  }
  const tension = tensionNames[i];
  // ♯9 needs a dominant context; 11 over a major third is an avoid note (it falls back to passing/chromatic).
  const major3 = tones.includes(4),
    dominant = major3 && tones.includes(10);
  const available = tension !== undefined && !(i === 3 && !dominant) && !(i === 5 && major3);
  if (strong && available) return { role: "tension", degree: tension, label: roleLabels.tension };
  const diatonic = scale.includes(pc(pitch));
  const role: Role = diatonic ? "passing" : "chromatic";
  return { role, degree: tension ?? otherNames[i], label: roleLabels[role] };
}
export function analyzeRoles(
  events: MusicalEvent[],
  harmony: HarmonySpan[],
  keyRoot: number,
): Map<string, NoteRole> {
  const lead = events
    .filter((e) => e.track === "lead" && e.pitch !== undefined && !e.countIn)
    .sort((a, b) => a.startTick - b.startTick);
  const scale = keyScale(harmony, keyRoot),
    result = new Map<string, NoteRole>();
  const lastStart = lead.length ? Math.max(...lead.map((e) => e.startTick)) : -1;
  const arrivals = new Set<number>();
  for (const h of harmony) {
    const first = lead.find((e) => e.startTick >= h.start && e.startTick < h.end);
    if (first) arrivals.add(first.startTick);
  }
  for (const e of lead) {
    const chord = harmony.find((h) => h.start <= e.startTick && h.end > e.startTick);
    const strong = e.startTick % 480 === 0 || e.durationTicks >= 480;
    const pitch = soundingPitch(e);
    const r = noteRole(pitch, chord, scale, strong);
    const name = spellOver(pitch, chord, keyRoot);
    const isChordTone = r.role === "root" || r.role === "guide" || r.role === "chord";
    const target = isChordTone && (arrivals.has(e.startTick) || e.startTick === lastStart);
    result.set(e.id, { ...r, name, target, label: r.label + (target ? " · objetivo" : "") });
  }
  return result;
}
/** Colours of the neck: what each sounding note does in its chord. */
export function roleLayers(active: MusicalEvent[], roles: Map<string, NoteRole>) {
  const layers = new Map<number, { label: string; symbol: string; className: string }>();
  for (const e of active) {
    const r = roles.get(e.id);
    if (r && e.pitch !== undefined)
      layers.set(((e.pitch % 12) + 12) % 12, {
        label: r.label + (r.degree ? " (" + r.degree + ")" : ""),
        symbol: "",
        className: "role-" + r.role + (r.target ? " role-target" : ""),
      });
  }
  return layers;
}

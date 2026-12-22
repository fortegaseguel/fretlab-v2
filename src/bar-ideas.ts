import type { MusicalEvent, ScoreMeasure } from "./components/model";
import { soundingPitch } from "./components/model";
import { chordName, type HarmonySpan } from "./harmonic-map";
import type { NoteRole } from "./note-roles";

/** The name of a degree, in words, as it is said in the lessons. */
export function degreeWord(degree: string) {
  const n = degree.replace(/[♭♯#b]/g, "");
  return (
    {
      "1": "fundamental",
      "3": "tercera",
      "5": "quinta",
      "6": "sexta",
      "7": "séptima",
      "9": "novena",
      "11": "oncena",
      "13": "trecena",
    }[n] ?? degree
  );
}
const isChordTone = (r?: NoteRole) => !!r && ["root", "guide", "chord"].includes(r.role);

/**
 * What the lead does in each bar, in a few words: the decision of whoever improvises, not a
 * description of every note. The rules go from the most particular to the most general.
 */
export function barIdeas(
  events: MusicalEvent[],
  measures: readonly ScoreMeasure[],
  harmony: HarmonySpan[],
  roles: Map<string, NoteRole>,
  tonic: number,
): string[] {
  const lead = events.filter((e) => e.track === "lead" && e.pitch !== undefined && !e.countIn);
  return measures.map((m) => {
    const here = lead
      .filter((e) => e.startTick >= m.start && e.startTick < m.end)
      .sort((a, b) => a.startTick - b.startTick);
    if (!here.length) return "Silencio: escucha a la banda";
    const starts = [...new Set(here.map((e) => e.startTick))];
    const at = (t: number) => here.filter((e) => e.startTick === t);
    const together = Math.max(...starts.map((t) => at(t).length));
    // With several voices, the top one carries the idea.
    const top = starts.map((t) => at(t).sort((a, b) => soundingPitch(b) - soundingPitch(a))[0]);
    if (together === 2) {
      const pair = at(starts.find((t) => at(t).length === 2)!);
      const gap = Math.abs(soundingPitch(pair[0]) - soundingPitch(pair[1])) % 12;
      const kind = [
        "Octavas",
        "Segundas",
        "Segundas",
        "Terceras",
        "Terceras",
        "Cuartas",
        "Tritonos",
        "Quintas",
        "Sextas",
        "Sextas",
        "Séptimas",
        "Séptimas",
      ][gap];
      const r = roles.get(top[0].id);
      return r?.degree ? kind + ", arriba la " + degreeWord(r.degree) : kind;
    }
    if (together >= 3 && starts.length <= 2) {
      const r = roles.get(top[top.length - 1].id);
      return r?.degree ? "Acorde con la " + degreeWord(r.degree) + " arriba" : "Acordes completos";
    }
    const line = top;
    const role = (e: MusicalEvent) => roles.get(e.id);
    for (let i = 0; i + 2 < line.length; i++) {
      const [a, b, t] = [line[i], line[i + 1], line[i + 2]].map(soundingPitch);
      const target = role(line[i + 2]);
      if (
        isChordTone(target) &&
        (!isChordTone(role(line[i])) || !isChordTone(role(line[i + 1]))) &&
        (a - t) * (b - t) < 0 &&
        Math.abs(a - t) <= 2 &&
        Math.abs(b - t) <= 2
      )
        return "Rodea la " + degreeWord(target!.degree);
    }
    for (let i = 0; i + 1 < line.length; i++) {
      const target = role(line[i + 1]);
      if (
        role(line[i])?.role === "chromatic" &&
        isChordTone(target) &&
        Math.abs(soundingPitch(line[i]) - soundingPitch(line[i + 1])) === 1
      )
        return "Cromatismo hacia la " + degreeWord(target!.degree);
    }
    const tension = line.find((e) => role(e)?.role === "tension");
    if (tension) return "Color: la " + role(tension)!.degree;
    const distinct = new Set(line.map((e) => soundingPitch(e)));
    const longest = [...line].sort((a, b) => b.durationTicks - a.durationTicks)[0];
    const word = role(longest)?.degree ? degreeWord(role(longest)!.degree) : "";
    if (distinct.size === 1 && word) {
      // One pitch: what changes is the rhythm, so that is what the bar is about.
      if (line.length === 1) return "Nota larga: la " + word;
      if (line[0].startTick > m.start) return "Entra tarde: la " + word;
      if (line.some((e) => (e.startTick - m.start) % 480)) return "La " + word + " a contratiempo";
      return "La " + word + " en el pulso";
    }
    if (distinct.size === 2 && word) {
      const other = line.find((e) => soundingPitch(e) !== soundingPitch(longest));
      const r = other && roles.get(other.id);
      if (r?.degree && degreeWord(r.degree) === word) return "La " + word + " en dos octavas";
      return r?.degree ? "La " + word + " y la " + degreeWord(r.degree) : "Dos notas: la " + word;
    }
    const chord = harmony.find((h) => h.start < m.end && h.end > m.start);
    if (line.every((e) => isChordTone(role(e))))
      return line.some((e) => role(e)?.role === "guide") &&
        line.filter((e) => role(e)?.role === "guide").length * 2 >= line.length &&
        distinct.size <= 3
        ? "Notas guía"
        : chord
          ? "Arpegio de " + chordName(chord, tonic)
          : "Notas del acorde";
    const steps = line
      .slice(1)
      .filter((e, i) => Math.abs(soundingPitch(e) - soundingPitch(line[i])) <= 2).length;
    if (steps * 2 >= line.length - 1) return "Escala entre notas del acorde";
    return "Saltos entre notas del acorde";
  });
}

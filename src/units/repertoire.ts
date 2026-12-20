import type { Unit } from "../advanced-catalog";
import type { Attack, Example } from "../guided-material";
import { formulas, type HarmonySpan } from "../harmonic-map";
import { candidates, voicings } from "../music";
import { melodies, songExample, songs } from "../songs";
import { skeleton } from "./build";

const pc = (n: number) => ((n % 12) + 12) % 12;
const cache = new Map<string, number[]>();
/**
 * Two voices under a melody note: the third and the seventh when the chord has one, the third and
 * the root or the fifth in a triad. Falls back to one voice, and to none, before asking for a
 * position that a hand cannot hold.
 */
function under(n: number, h: HarmonySpan): number[] {
  const key = n + ":" + h.root + h.quality;
  const hit = cache.get(key);
  if (hit) return hit;
  const tones = formulas[h.quality].map((i) => pc(i + h.root));
  const third = tones[1],
    guide = tones[3];
  const below = Array.from({ length: 14 }, (_, i) => n - 3 - i).filter(
    (x) => x >= 45 && tones.includes(pc(x)),
  );
  const playable = (notes: number[]) => voicings(notes, 0, 12, { maxSpan: 3 }).length > 0;
  const options: { notes: number[]; cost: number }[] = [];
  for (const a of below) {
    options.push({ notes: [n, a], cost: 20 + (pc(a) === third || pc(a) === guide ? 0 : 4) + (n - a) * 0.2 });
    for (const b of below) {
      if (b >= a || pc(a) === pc(b)) continue;
      const set = [n, a, b].map(pc);
      const missing = [third, guide].filter((t) => t !== undefined && !set.includes(t)).length;
      options.push({
        notes: [n, a, b],
        cost:
          missing * 4 +
          (set[1] === set[0] || set[2] === set[0] ? 3 : 0) +
          (a - b <= 2 ? 5 : 0) +
          (n - b) * 0.25 +
          Math.max(0, 52 - b),
      });
    }
  }
  const best = options.sort((a, b) => a.cost - b.cost).find((o) => playable(o.notes))?.notes ?? [n];
  cache.set(key, best);
  return best;
}
/** Melody on top and the chord below it, once for each chord. The melody never moves. */
export function harmonized(e: Example): Example {
  const attacks = e.attacks.map((a): Attack => {
    const h = e.chords.find((c) => c.start <= a.beat * 480 + 1e-6 && a.beat * 480 < c.end - 1e-6)!;
    const first = e.attacks.find((x) => x.beat * 480 >= h.start - 1e-6)!;
    // A quick pickup stays alone: the hand is still on its way.
    if (a !== first || a.duration < 0.5 || !candidates(a.notes[0]).length) return a;
    return { ...a, notes: under(a.notes[0], h) };
  });
  return { ...e, attacks };
}

/** Every quarter note becomes a triplet: the melody and two chord tones that fall from it. */
function arpeggiated(e: Example): Example {
  const attacks = e.attacks.flatMap((a): Attack[] => {
    const h = e.chords.find((c) => c.start <= a.beat * 480 + 1e-6 && a.beat * 480 < c.end - 1e-6)!;
    // The inner notes stay near the open strings, as in the original.
    const tones = formulas[h.quality].map((i) => pc(i + h.root)).filter((n) => n !== pc(a.notes[0]));
    const inner = Array.from({ length: 10 }, (_, i) => 61 - i)
      .filter((n) => tones.includes(pc(n)) && n < a.notes[0])
      .slice(0, 2);
    return Array.from({ length: Math.round(a.duration) }, (_, i) =>
      [a.notes[0], ...inner].map((n, j) => ({ notes: [n], beat: a.beat + i + j / 3, duration: 1 / 3 })),
    ).flat();
  });
  return { ...e, attacks };
}

/** Each piece in four stages: melody, its arrivals, melody with chords and other harmony. */
export const repertoire: Unit[] = songs.map((s, i) => {
  // The tempo is remembered by title, so every stage carries the name of its piece.
  const short = s.title.split(/ · |, /)[0];
  const tune = { ...melodies[i], title: short + " · melodía" };
  const bones = {
    ...skeleton(tune),
    title: short + " · solo las llegadas",
    intention:
      "Una nota por acorde: el esqueleto de la melodía. Cántalo y después devuélvele las demás notas.",
  };
  const chordal = {
    ...harmonized(tune),
    title: short + " · con acordes",
    intention:
      "La voz aguda canta y debajo suena la tercera con otra nota del acorde. Toca más fuerte la nota de arriba y apaga la base cuando ya lo sientas firme.",
  };
  // Its accompaniment is what makes this piece what it is, so here it is written out.
  if (s.title.startsWith("Romance"))
    Object.assign(chordal, arpeggiated(tune), {
      title: short + " · con arpegio",
      intention:
        "Cada negra se convierte en un tresillo: primero la melodía y después dos notas del acorde hacia abajo. Deja que la nota aguda suene por encima y que las otras dos casi no se oigan.",
    });
  const other = harmonized(
    songExample(s, s.reharm.title, s.reharm.intention, s.reharm.chords, s.reharm.notes),
  );
  return {
    title: s.title,
    theory: s.theory,
    question: s.question,
    answer: s.answer,
    challenge: s.challenge,
    examples: [tune, bones, chordal, other],
    discover: tune.intention,
    practice: chordal.intention,
    application: other.intention,
  };
});

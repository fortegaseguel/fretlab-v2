import type { Unit } from "../advanced-catalog";
import { compose } from "../advanced-studies";
import type { Attack, Example } from "../guided-material";
import { formulas } from "../harmonic-map";
import { STYLES, type StyleId } from "../style-backing";

// Compact writing of the studies. Bars are separated by «;» and each one reads
//   chords | notes
// with the grammar of `compose`. A note without value keeps the last one written.
export type Take = [title: string, intention: string, music: string];
export function write(feel: string, [title, intention, music]: Take): Example {
  const [key, style, tempo, meter] = feel.split(" ");
  if (!(style in STYLES)) throw new Error("Estilo desconocido: " + style);
  let value = "";
  const text = music
    .trim()
    .split(/\s*;\s*/)
    .map((bar) => {
      const [chords, notes] = bar.split("|").map((x) => x.trim());
      return (
        chords +
        " | " +
        notes
          .split(/\s+/)
          .map((token) => {
            const [body, code] = token.split("/");
            const [pitch, own] = body.split(":");
            value = own ?? value;
            return pitch + ":" + value + (code ? "/" + code : "");
          })
          .join(" ")
      );
    })
    .join("\n");
  return compose(
    title,
    intention,
    { key, style: style as StyleId, tempo: Number(tempo), meter: meter ? Number(meter) : undefined },
    text,
  );
}
/** One note per chord: the chord tone that lasts longest. It shows where the phrase is going. */
export function skeleton(e: Example): Example {
  const attacks = e.chords.flatMap((h): Attack[] => {
    const start = h.start / 480,
      end = h.end / 480;
    const tones = formulas[h.quality].map((n) => (n + h.root) % 12);
    const own = e.attacks
      .map((a) => ({ ...a, notes: a.notes.filter((n) => tones.includes(n % 12)) }))
      .filter((a) => a.beat >= start && a.beat < end && a.notes.length);
    const best = own.sort((a, b) => b.duration - a.duration || b.beat - a.beat)[0];
    return best ? [{ notes: [Math.max(...best.notes)], beat: start, duration: end - start }] : [];
  });
  return { ...e, attacks };
}
/**
 * A study in four stages: the idea, its skeleton, a variation and an application. The skeleton is
 * taken from the first phrase, so both can be compared note by note.
 */
export function unit(
  title: string,
  feel: string,
  theory: string,
  question: string,
  answer: string,
  challenge: string,
  ...takes: [Take, Take, Take]
): Unit {
  const [idea, variation, application] = takes.map((t) => write(feel, t));
  const bones = {
    ...skeleton(idea),
    title: idea.title + " · solo las llegadas",
    intention:
      "Es la frase anterior reducida a una nota por acorde. Cántala, y después vuelve a la frase completa sin perderla de oído.",
  };
  const examples = [idea, bones, variation, application];
  return {
    title,
    theory,
    question,
    answer,
    challenge,
    examples,
    discover: idea.intention,
    practice: variation.intention,
    application: application.intention,
  };
}

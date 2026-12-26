// Turns a lesson text into something a voice can read: note names in solfège, chord symbols in words,
// roman numerals as numbers and the typographic symbols as pauses. The voice is the browser's own
// speech synthesis: nothing leaves the device.

const solfege: Record<string, string> = { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" };
const accidental: Record<string, string> = {
  "♯": " sostenido",
  "#": " sostenido",
  "♭": " bemol",
  b: " bemol",
};
// Longest first, so «m7♭5» is not read as «m» and then «7♭5».
const suffixes: [string, string][] = [
  ["maj7", " séptima mayor"],
  ["mMaj7", " menor con séptima mayor"],
  ["m7♭5", " semidisminuido"],
  ["m7b5", " semidisminuido"],
  ["7alt", " siete alterado"],
  ["7♭9", " siete bemol nueve"],
  ["7b9", " siete bemol nueve"],
  ["dim7", " disminuido séptima"],
  ["dim", " disminuido"],
  ["°", " disminuido"],
  ["ø", " semidisminuido"],
  ["aug", " aumentado"],
  ["m7", " menor séptima"],
  ["m6", " menor sexta"],
  ["m", " menor"],
  ["7", " siete"],
  ["6", " sexta"],
];
const numbers: Record<string, string> = {
  I: "uno",
  II: "dos",
  III: "tres",
  IV: "cuatro",
  V: "cinco",
  VI: "seis",
  VII: "siete",
};

const MARK = "\u0001",
  END = "\u0002";
/** Marks the note tokens of a written text ({C}, {F#}) so they are read as notes once transposed. */
export const markNotes = (text: string) => text.replace(/\{[^}]+\}/g, (t) => MARK + t + END);

function noteWords(note: string, after: string) {
  const name = solfege[note[0]] ?? note[0];
  const sign = note.slice(1).replace(/[♯#♭b]/g, (s) => accidental[s] ?? "");
  const suffix = suffixes.find(([s]) => after.startsWith(s));
  return { words: name + sign + (suffix ? suffix[1] : ""), used: suffix ? suffix[0].length : 0 };
}

/** The text as it should be spoken. */
export function speakable(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== MARK) {
      out += text[i];
      continue;
    }
    const end = text.indexOf(END, i);
    const note = text.slice(i + 1, end);
    const { words, used } = noteWords(note, text.slice(end + 1));
    out += words;
    i = end + used;
  }
  return (
    out
      // Unmarked chord symbols: a capital note with an accidental or a chord suffix (Dm7, B♭, G7).
      .replace(
        /(?<![\p{L}\d])([A-G])([♯♭]?)(maj7|mMaj7|m7♭5|7alt|7♭9|dim7|dim|aug|m7|m6|m|7|°|ø)?(?![\p{L}\d])/gu,
        (whole, n: string, sign: string, suffix?: string) => {
          // A lone capital is a word (Spanish «A»), not a note, unless something marks it as one.
          if (!sign && !suffix) return whole;
          return noteWords(n + sign, suffix ?? "").words;
        },
      )
      // Degrees in a progression: I–V–I, ii–V–I, V7, viiø.
      .replace(
        /(?<![\p{L}])(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(ø|°)?(7)?(?=[–-]|\s*[–-]|$|[\s.,;:)])/gu,
        (
          whole,
          roman: string,
          quality: string | undefined,
          seven: string | undefined,
          offset: number,
          all: string,
        ) => {
          const near = all.slice(Math.max(0, offset - 2), offset + whole.length + 2);
          // Only inside a progression or with a mark of chord: «vi» alone is a Spanish verb.
          if (!/[–-]/.test(near) && !quality && !seven) return whole;
          const n = numbers[roman.toUpperCase()];
          return (
            n +
            (quality === "ø" ? " semidisminuido" : quality === "°" ? " disminuido" : "") +
            (seven ? " siete" : "")
          );
        },
      )
      .replace(/\s*[–—]\s*/g, ", ")
      .replace(/[→]/g, " a ")
      .replace(/[·|]/g, ". ")
      .replace(/[«»"]/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Spanish voices first, Latin American before Spain, as the course is written. */
export function spanishVoices(voices: SpeechSynthesisVoice[]) {
  const rank = (v: SpeechSynthesisVoice) =>
    /es[-_](CL|419|AR|MX|US|CO)/i.test(v.lang) ? 0 : /es[-_]ES/i.test(v.lang) ? 1 : 2;
  return voices.filter((v) => /^es\b|^es[-_]/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
}

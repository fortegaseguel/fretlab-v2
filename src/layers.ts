import type { Attack, Example } from "./guided-material";
import { chordName, formulas, type HarmonySpan } from "./harmonic-map";
import type { StyleId } from "./style-backing";
import { formation, pc } from "./theory";

// Harmony in layers: the same phrase over the same chords, with one, two or three notes of each
// chord. The idea of adding notes by how safely they sound, the three grounds and the top three
// strings come from «Armonía en Capas», by Pedro Bellora. Texts and music here are our own.

export type Size = 1 | 2 | 3;
export const layers: { size: Size; name: string; short: string }[] = [
  { size: 1, name: "Fundamental", short: "1" },
  { size: 2, name: "+ tercera", short: "1 · 3" },
  { size: 3, name: "+ quinta", short: "1 · 3 · 5" },
];

type Ground = {
  id: string;
  label: string;
  /** Tonic of the written key. */
  root: number;
  style: StyleId;
  /** One chord per bar: semitones over the tonic, quality and scale that fills the gaps. */
  chords: [number, HarmonySpan["quality"], number[]][];
};
const major = [0, 2, 4, 5, 7, 9, 11],
  natural = [0, 2, 3, 5, 7, 8, 10],
  harmonic = [0, 2, 3, 5, 7, 8, 11],
  mixolydian = [0, 2, 4, 5, 7, 9, 10];
const over = (scale: number[], by: number) => scale.map((n) => pc(n + by));
export const grounds: Ground[] = [
  // The first ground of the course: home, tension and back (I–V–I). The blues stays as another
  // way to organise music, not as the starting point.
  {
    id: "ivi",
    label: "I–V–I: casa, tensión y vuelta",
    root: 0,
    style: "pop",
    chords: [
      [0, "major", major],
      [0, "major", major],
      [7, "7", major],
      [0, "major", major],
    ],
  },
  {
    id: "blues",
    label: "Blues de cuatro compases",
    root: 10,
    style: "blues",
    chords: [
      [0, "7", mixolydian],
      [5, "7", over(mixolydian, 5)],
      [0, "7", mixolydian],
      [7, "7", over(mixolydian, 7)],
    ],
  },
  {
    id: "major",
    label: "ii–V–I mayor",
    root: 0,
    style: "swing",
    chords: [
      [2, "m7", major],
      [7, "7", major],
      [0, "maj7", major],
      [0, "maj7", major],
    ],
  },
  {
    id: "minor",
    label: "ii–V–i menor",
    root: 9,
    style: "latin",
    chords: [
      [2, "m7b5", natural],
      [7, "7b9", harmonic],
      [0, "m7", natural],
      [0, "m7", natural],
    ],
  },
];
export const groundOf = (id: string) => grounds.find((g) => g.id === id) ?? grounds[0];

// ---- Zones ----
export const ZONE_FRETS = 5;
export const NECK_END = 15;
/** Top three strings, as the tablature counts them and as the neck does. */
export const tabStrings = [1, 2, 3];
export const neckStrings = [3, 4, 5];
const THIRD_STRING = 55;
/** Five hand positions that cover the octave, named after the CAGED form of the tonic. */
export function zones(tonic: number): { start: number; end: number; form: string }[] {
  const sixth = pc(tonic - 4);
  return (
    [
      [-1, "E"],
      [2, "D"],
      [4, "C"],
      [6, "A"],
      [9, "G"],
    ] as const
  )
    .map(([offset, form]) => ({ start: pc(sixth + offset), end: pc(sixth + offset) + ZONE_FRETS - 1, form }))
    .sort((a, b) => a.start - b.start);
}

// ---- Notes of a layer inside a zone ----
type Chord = { root: number; quality: HarmonySpan["quality"] };
/** Every pitch of the layer that the hand reaches in the zone, low to high. */
export function pool(chord: Chord, size: Size, start: number) {
  const tones = formulas[chord.quality].slice(0, size).map((n) => pc(n + chord.root));
  // Five frets on these strings hold fourteen consecutive semitones.
  return Array.from({ length: 14 }, (_, i) => THIRD_STRING + start + i).filter((n) => tones.includes(pc(n)));
}
/**
 * One place for each note of the triad, as close together as the zone allows. A layer takes the first
 * ones, so that adding a layer never moves the notes the hand already knew.
 */
export function shape(chord: Chord, start: number): number[] {
  const options = formulas[chord.quality].slice(0, 3).map((n) => {
    const tone = pc(n + chord.root);
    return pool(chord, 3, start).filter((p) => pc(p) === tone);
  });
  const middle = THIRD_STRING + start + 6.5;
  let best: number[] = [],
    cost = Infinity;
  for (const a of options[0])
    for (const b of options[1])
      for (const c of options[2]) {
        const set = [a, b, c];
        const now =
          Math.max(...set) - Math.min(...set) + Math.abs((a + b + c) / 3 - middle) * 0.1 + (a > b ? 0.5 : 0);
        if (now < cost) {
          cost = now;
          best = set;
        }
      }
  return best;
}

// ---- Exercises ----
/**
 * Bars are separated by «;» and repeat until there are four. Each token reads note:value.
 *   1 3 5   notes of the chord, in their place of the zone
 *   a b c   the same notes from low to high: what matters is the direction
 *   r       silence
 *   > <     the note belongs to the next or to the previous chord
 * With fewer layers the phrase keeps its rhythm: what is missing falls on a note already known.
 */
type Written = { kind: "written"; music: string };
/** Climbs or descends by the notes of each chord and turns at the edge of the zone. */
type Walk = { kind: "walk"; rhythm: string; up: boolean };
/** One chosen note per chord, with or without notes that lead to the next one. */
type Thread = { kind: "thread"; ornament: Ornament; thread?: (number | null)[] };
export type Ornament = "none" | "chord" | "scale";
export type Exercise = { title: string; intention: string; size: Size } & (Written | Walk | Thread);

export type Setup = {
  ground: string;
  /** Position of the zone, from 0 to 4. */
  zone: number;
  size: Size;
  /** Semitones away from the written key. */
  delta: number;
  /** Degree of the thread in each bar: 0, 1, 2 for 1, 3, 5. Null chooses the nearest one. */
  thread?: (number | null)[];
  ornament?: Ornament;
};
const values: Record<string, number> = { w: 4, "h.": 3, h: 2, "q.": 1.5, q: 1, e: 0.5 };
function read(text: string) {
  let beat = 0,
    value = 1;
  return text
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [body, own] = token.split(":");
      if (own) value = values[own];
      const slot = {
        note: body[0],
        shift: body.endsWith(">") ? 1 : body.endsWith("<") ? -1 : 0,
        beat,
        duration: value,
      };
      beat += value;
      return slot;
    });
}
const BARS = 4;
/** Nearest member of the list. With a tie, the lower one. */
const nearest = (list: number[], to: number) =>
  [...list].sort((a, b) => Math.abs(a - to) - Math.abs(b - to) || a - b)[0];

export function threadOf(chords: Chord[], setup: Pick<Setup, "size" | "thread">, start: number): number[] {
  let previous = THIRD_STRING + start + 7;
  return chords.map((chord, bar) => {
    const wanted = setup.thread?.[bar];
    let options = pool(chord, setup.size, start);
    if (wanted !== null && wanted !== undefined && wanted < setup.size)
      options = options.filter((p) => pc(p) === pc(chord.root + formulas[chord.quality][wanted]));
    // Moving by step says more than repeating, and repeating more than jumping.
    const cost = (p: number) => (bar && p === previous ? 2.5 : Math.abs(p - previous));
    previous = options.sort((a, b) => cost(a) - cost(b) || a - b)[0];
    return previous;
  });
}
function leading(target: number, from: number, list: number[]) {
  const below = list.filter((p) => p < target).slice(-2),
    above = list
      .filter((p) => p > target)
      .slice(0, 2)
      .reverse();
  // The ornament comes from the side where the thread was, if there is room for it.
  const order = from > target ? [above, below] : [below, above];
  return order.find((side) => side.length === 2) ?? order.find((side) => side.length) ?? [];
}

/** The example written in its original key, ready for `realize` with the same delta. */
export function layerExample(x: Exercise, setup: Setup): Example {
  const ground = groundOf(setup.ground);
  const tonic = pc(ground.root + setup.delta);
  const { start } = zones(tonic)[setup.zone];
  const chords = ground.chords.map(([n, quality]) => ({ root: pc(tonic + n), quality }));
  const attacks: Attack[] = [];
  const add = (bar: number, beat: number, duration: number, note: number) =>
    attacks.push({ notes: [note - setup.delta], beat: bar * 4 + beat, duration });
  if (x.kind === "written") {
    const bars = x.music.split(";").map(read);
    for (let bar = 0; bar < BARS; bar++)
      for (const s of bars[bar % bars.length]) {
        if (s.note === "r") continue;
        // The first bar has nothing behind and the last one stays at home.
        const chord = chords[Math.max(0, Math.min(BARS - 1, bar + s.shift))];
        const own = shape(chord, start).slice(0, setup.size);
        const index = "135".indexOf(s.note);
        const note =
          index >= 0
            ? (own[index] ?? own[0])
            : [...own].sort((a, b) => a - b)[Math.min("abc".indexOf(s.note), own.length - 1)];
        add(bar, s.beat, s.duration, note);
      }
  } else if (x.kind === "walk") {
    const rhythm = read(x.rhythm);
    let up = x.up,
      last = THIRD_STRING + start + (up ? -1 : 14);
    for (let bar = 0; bar < BARS; bar++) {
      const list = pool(chords[bar], setup.size, start);
      for (const s of rhythm) {
        if (s.note === "r") continue;
        const ahead = (way: boolean) =>
          way ? list.find((p) => p > last) : [...list].reverse().find((p) => p < last);
        let note = ahead(up);
        if (note === undefined) {
          up = !up;
          note = ahead(up) ?? nearest(list, last);
        }
        add(bar, s.beat, s.duration, note);
        last = note;
      }
    }
  } else {
    const ornament = setup.ornament ?? x.ornament;
    const line = threadOf(chords, { size: setup.size, thread: setup.thread ?? x.thread }, start);
    line.forEach((note, bar) => {
      if (ornament === "none" || bar === BARS - 1) return add(bar, 0, 4, note);
      const scale = ground.chords[bar][2].map((n) => pc(n + tonic));
      const list =
        ornament === "chord"
          ? pool(chords[bar], 3, start)
          : Array.from({ length: 14 }, (_, i) => THIRD_STRING + start + i).filter((p) =>
              scale.includes(pc(p)),
            );
      const lead = leading(line[bar + 1], note, list);
      add(bar, 0, 4 - lead.length * 0.5, note);
      lead.forEach((p, i) => add(bar, 4 - (lead.length - i) * 0.5, 0.5, p));
    });
  }
  return {
    exact: true,
    title: x.title,
    intention: x.intention,
    attacks,
    chords: ground.chords.map(([n, quality], i) => ({
      root: pc(ground.root + n),
      quality,
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    })),
    meter: 4,
    root: ground.root,
    beats: BARS * 4,
    suggestedStrings: tabStrings,
    style: ground.style,
    tempo: 76,
  };
}

/** Chords of the ground with the notes that each layer adds, for the labels of the lesson. */
export function inventory(setup: Pick<Setup, "ground" | "delta">) {
  const ground = groundOf(setup.ground);
  const tonic = pc(ground.root + setup.delta);
  const seen = new Set<string>();
  return ground.chords.flatMap(([n, quality], bar) => {
    const span: HarmonySpan = { root: pc(tonic + n), quality, start: 0, end: 1, origin: "pedagogical" };
    const name = chordName(span, tonic);
    const repeated = seen.has(name);
    seen.add(name);
    return [{ bar, name, repeated, notes: formation(span, name.match(/^[A-G][♯♭]*/)![0]).slice(0, 3) }];
  });
}

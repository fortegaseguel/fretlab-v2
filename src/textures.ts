// Written textures: from a lone melody to chord melody, as real voices with their own rhythm.
// Every added voice is a score event (seen in notation, tab and fretboard, heard as guitar),
// independent of the backing track. Reductions needed to make a chord playable are reported.
import { formulas, type HarmonySpan } from "./harmonic-map";
import { exampleIsMinor, type Example } from "./guided-material";
import { harmony, voicings, type FingeringOptions } from "./music";
import { spell } from "./theory";

export type VoiceRole = "melody" | "second" | "inner" | "bass";
export type VoicedNote = { pitch: number; start: number; dur: number; voice: VoiceRole };
export type TextureId = "original" | "melody" | "second" | "bass" | "three" | "full" | "custom";
export type TextureOptions = {
  second: boolean;
  bass: boolean;
  inner: boolean;
  full: boolean;
  bassLine: "root" | "smooth";
  supports: "chord" | "strong";
  secondInterval: "auto" | "third" | "sixth";
};

export const textureLabels: Record<TextureId, string> = {
  original: "Original",
  melody: "Solo melodía",
  second: "Melodía + segunda voz",
  bass: "Melodía + bajo",
  three: "Tres voces",
  full: "Acorde completo + melodía",
  custom: "Personalizado",
};
export const voiceLabels: Record<VoiceRole, string> = {
  melody: "Melodía",
  second: "Segunda voz",
  inner: "Voz interna",
  bass: "Bajo",
};
/** Musical explanation of each texture, used by the tutor. */
export const textureInsights: Record<TextureId, string> = {
  original: "El material tal como fue escrito o diseñado, sin voces añadidas.",
  melody:
    "Solo la línea superior, con su ritmo y sus silencios. Es la referencia: todo lo demás se construye debajo.",
  second:
    "Una segunda voz acompaña cada nota de la melodía a distancia de tercera o de sexta, eligiendo la que pertenece al acorde. Mismo ritmo, dos alturas.",
  bass: "El bajo toca la fundamental en cada cambio de acorde y la sostiene mientras la melodía se mueve. Ya se oye la armonía sin tocar acordes completos.",
  three:
    "Melodía, bajo y una voz interna con la nota que define el acorde (tercera o séptima). Tres voces independientes: el esqueleto de un arreglo.",
  full: "Chord melody: en cada apoyo suenan todas las notas del acorde por debajo de la melodía, que queda arriba. Si un acorde no cabe en la mano se reduce y se indica.",
  custom: "Elige qué voces añadir, cómo se mueve el bajo y dónde caen los apoyos.",
};
export const texturePresets: Record<Exclude<TextureId, "original" | "custom">, TextureOptions> = {
  melody: base(),
  second: { ...base(), second: true },
  bass: { ...base(), bass: true },
  three: { ...base(), bass: true, inner: true },
  full: { ...base(), bass: true, full: true },
};
function base(): TextureOptions {
  return {
    second: false,
    bass: false,
    inner: false,
    full: false,
    bassLine: "root",
    supports: "chord",
    secondInterval: "auto",
  };
}
export const textureLadder: TextureId[] = ["melody", "second", "bass", "three", "full"];

const pc = (n: number) => ((n % 12) + 12) % 12;
const EPS = 1e-6;
const chordPcs = (h: HarmonySpan) => formulas[h.quality].map((x) => pc(x + h.root));
const chordAt = (e: Example, beat: number) =>
  e.chords.find((h) => h.start <= beat * 480 + EPS && h.end > beat * 480 + EPS);

/** The written voices of an example as it stands: top note = melody, lowest of three = bass. */
export function writtenVoices(e: Example): VoicedNote[] {
  return e.attacks.flatMap((a) => {
    const sorted = [...a.notes].sort((x, y) => y - x);
    return sorted.map((pitch, i) => ({
      pitch,
      start: a.beat,
      dur: a.duration,
      voice:
        i === 0
          ? "melody"
          : sorted.length >= 3 && i === sorted.length - 1
            ? "bass"
            : i === 1
              ? "second"
              : "inner",
    }));
  });
}

export function melodyOf(e: Example): VoicedNote[] {
  return e.attacks.map((a) => ({
    pitch: Math.max(...a.notes),
    start: a.beat,
    dur: a.duration,
    voice: "melody",
  }));
}

/** Diatonic note a third (3) or sixth (6) below, within the key of the example. */
function diatonicBelow(e: Example, n: number, steps: 3 | 6, chord: number[]) {
  const majorTonic = exampleIsMinor(e) ? e.root + 3 : e.root;
  try {
    return harmony(n - majorTonic, 9 - steps) + majorTonic - 12;
  } catch {
    const sizes = steps === 3 ? [3, 4] : [8, 9];
    return sizes.map((k) => n - k).find((x) => chord.includes(pc(x))) ?? n - sizes[0];
  }
}

type Support = { start: number; dur: number; chord: HarmonySpan };
function supportPoints(e: Example, opts: TextureOptions): Support[] {
  const total = e.beats;
  const times = new Set<number>();
  for (const h of e.chords) if (h.start / 480 < total) times.add(h.start / 480);
  // Re-strike on every bar line so no support is tied across bars.
  for (let b = 0; b < total; b += e.meter) {
    times.add(b);
    if (opts.supports === "strong" && e.meter === 4) times.add(b + 2);
  }
  // No accompaniment before the melody enters (pickup bars start with the tune).
  const entry = Math.min(...e.attacks.map((a) => a.beat));
  const pickup = entry % e.meter !== 0 ? Math.ceil(entry / e.meter) * e.meter : entry;
  const sorted = [...times].filter((t) => t >= pickup - EPS && chordAt(e, t)).sort((a, b) => a - b);
  return sorted.map((start, i) => {
    const chord = chordAt(e, start)!;
    const end = Math.min(sorted[i + 1] ?? total, chord.end / 480, total);
    return { start, dur: end - start, chord };
  });
}

const sounding = (notes: VoicedNote[], t: number) =>
  notes.filter((n) => n.start <= t + EPS && n.start + n.dur > t + EPS);
const during = (notes: VoicedNote[], start: number, dur: number) =>
  notes.filter((n) => n.start < start + dur - EPS && n.start + n.dur > start + EPS);

export type TextureResult = { notes: VoicedNote[]; report: string[] };

/**
 * Build the voices for a texture. `playable` checks a simultaneous set of pitches; when a full chord
 * does not fit it is reduced (fifth first, then to a shell) and each reduction is reported.
 */
export function applyTexture(
  e: Example,
  texture: TextureId,
  custom?: TextureOptions,
  playable: (pitches: number[]) => boolean = () => true,
): TextureResult {
  if (texture === "original") return { notes: writtenVoices(e), report: [] };
  const opts = texture === "custom" ? (custom ?? base()) : texturePresets[texture];
  const melody = melodyOf(e);
  const notes: VoicedNote[] = [...melody];
  const report: string[] = [];
  const name = (p: number) => spell(p, 0, "1");
  if (opts.second)
    for (const m of melody) {
      const h = chordAt(e, m.start);
      const chord = h ? chordPcs(h) : [];
      const third = diatonicBelow(e, m.pitch, 3, chord),
        sixth = diatonicBelow(e, m.pitch, 6, chord);
      const pick =
        opts.secondInterval === "third"
          ? third
          : opts.secondInterval === "sixth"
            ? sixth
            : chord.includes(pc(third)) || !chord.includes(pc(sixth))
              ? third
              : sixth;
      notes.push({ pitch: pick, start: m.start, dur: m.dur, voice: "second" });
    }
  if (opts.bass || opts.inner || opts.full) {
    let previousBass: number | undefined, previousInner: number | undefined;
    const supports = supportPoints(e, opts);
    supports.forEach((s, index) => {
      const pcs = chordPcs(s.chord);
      // The accompaniment stays under every melody note it sounds with.
      const top = Math.min(...during(melody, s.start, s.dur).map((n) => n.pitch), Infinity);
      const ceiling = Number.isFinite(top) ? top : 67;
      const added: VoicedNote[] = [];
      let bass: number | undefined;
      if (opts.bass || opts.full) {
        const options = (
          opts.bassLine === "smooth" && index > 0 && index < supports.length - 1 ? pcs.slice(0, 3) : [pcs[0]]
        )
          .flatMap((p) => [40, 52].map((low) => low + pc(p - low)))
          .filter((p) => p <= ceiling - 7 && p >= 40);
        const cost = (p: number) =>
          (previousBass === undefined ? Math.abs(p - 45) : Math.abs(p - previousBass)) +
          // A bass that follows its nearest neighbour must not climb into the voices above.
          Math.max(0, p - 50) +
          (pc(p) === pcs[0] ? 0 : 2.5);
        bass = options.sort((a, b) => cost(a) - cost(b))[0];
        if (bass !== undefined) {
          added.push({ pitch: bass, start: s.start, dur: s.dur, voice: "bass" });
          previousBass = bass;
        }
      }
      const low = bass ?? ceiling - 15;
      const between = (p: number) => p > low + 2 && p < ceiling;
      const highestBelow = (target: number) => {
        let p = ceiling - 1;
        while (p > low && pc(p) !== target) p--;
        return between(p) ? p : undefined;
      };
      if (opts.full) {
        const taken = new Set([pc(ceiling), ...(bass !== undefined ? [pc(bass)] : [])]);
        for (const target of pcs.filter((p) => !taken.has(p))) {
          const p = highestBelow(target);
          if (p !== undefined) added.push({ pitch: p, start: s.start, dur: s.dur, voice: "inner" });
        }
      } else if (opts.inner) {
        const guides = [pcs[1], pcs[3], pcs[2], pcs[0]].filter(
          (p) => p !== undefined && p !== pc(ceiling) && (bass === undefined || p !== pc(bass)),
        );
        const candidates = guides.map((g) => highestBelow(g)).filter((p): p is number => p !== undefined);
        const cost = (p: number) =>
          (previousInner === undefined ? 0 : Math.abs(p - previousInner)) + guides.indexOf(pc(p)) * 1.5;
        const inner = candidates.sort((a, b) => cost(a) - cost(b))[0];
        if (inner !== undefined) {
          added.push({ pitch: inner, start: s.start, dur: s.dur, voice: "inner" });
          previousInner = inner;
        }
      }
      // Playability: the support plus whatever is sounding at that instant must fit one hand.
      const instants = [
        s.start,
        ...during(notes, s.start, s.dur)
          .map((n) => n.start)
          .filter((t) => t > s.start + EPS),
      ];
      const check = () =>
        instants.every((t) =>
          playable([...sounding(notes, t), ...sounding(added, t)].map((n) => n.pitch).sort((a, b) => a - b)),
        );
      const bar = Math.floor(s.start / e.meter) + 1;
      if (!check() && opts.full) {
        const fifth = added.findIndex((n) => n.voice === "inner" && pc(n.pitch) === pcs[2]);
        if (fifth >= 0) {
          added.splice(fifth, 1);
          if (check())
            report.push(
              "Compás " + bar + ": " + chordLabel(s.chord) + " sin quinta para que quepa en la mano.",
            );
        }
      }
      if (!check()) {
        // Shell: keep bass and the guide tones only.
        const keep = added.filter((n) => n.voice === "bass" || [pcs[1], pcs[3]].includes(pc(n.pitch)));
        added.splice(0, added.length, ...keep);
        if (check())
          report.push(
            "Compás " + bar + ": " + chordLabel(s.chord) + " reducido a shell (bajo y notas guía).",
          );
      }
      if (!check()) {
        const onlyBass = added.filter((n) => n.voice === "bass");
        added.splice(0, added.length, ...onlyBass);
        report.push(
          check()
            ? "Compás " + bar + ": solo el bajo cabe con la melodía en " + chordLabel(s.chord) + "."
            : "Compás " +
                bar +
                ": no hay digitación con apoyo bajo " +
                name(ceiling) +
                "; queda la melodía sola.",
        );
        if (!check()) added.splice(0, added.length);
      }
      notes.push(...added);
    });
  }
  notes.sort((a, b) => a.start - b.start || b.pitch - a.pitch);
  return { notes, report };
}

function chordLabel(h: HarmonySpan) {
  const suffix: Partial<Record<HarmonySpan["quality"], string>> = {
    major: "",
    minor: "m",
    "7": "7",
    maj7: "maj7",
    m7: "m7",
    m7b5: "m7♭5",
    dim: "°",
    aug: "+",
  };
  return spell(h.root, 0, "1") + (suffix[h.quality] ?? h.quality);
}

/** A set of pitches is playable when some voicing exists on the enabled strings within the allowed hand reach. */
export function playableWith(options: FingeringOptions) {
  const cache = new Map<string, boolean>();
  return (pitches: number[]) => {
    const key = pitches.join(",");
    if (!cache.has(key))
      cache.set(
        key,
        pitches.length <= 1 ||
          voicings(pitches, 0, 24, { ...options, maxSpan: options.maxReach ?? 4 }).length > 0,
      );
    return cache.get(key)!;
  };
}

/** Pitch classes each voice contributes, for the tutor ("the bass plays C, G…"). */
export function voiceSummary(notes: VoicedNote[]) {
  const roles = [...new Set(notes.map((n) => n.voice))];
  return roles.map((voice) => ({ voice, count: notes.filter((n) => n.voice === voice).length }));
}

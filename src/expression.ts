import type { model } from "@coderline/alphatab";
import { soundingPitch, type MusicalEvent, type Articulation } from "./components/model";
import type { Material } from "./session";

// GP encodes bend positions in sixtieths and heights in quarter tones.
export function effects(n: model.Note): Partial<MusicalEvent> {
  const slide = n.slideOrigin?.slideOutType === 2 ? n.slideOrigin : null,
    hammer = n.hammerPullOrigin;
  const curve = n.bendPoints?.map((p) => ({ at: p.offset / 60, semitones: p.value / 2 }));
  const peak = curve?.length ? Math.max(...curve.map((p) => p.semitones)) : 0;
  const vibrato = !!(n.vibrato || n.beat.vibrato);
  const palm = n.isPalmMute || n.beat.isPalmMute;
  // A shift slide ends with a new pick. A legato slide belongs to the destination.
  const shift = n.slideOutType === 1 && n.slideTarget ? n.slideTarget.fret - n.fret : 0;
  function primary(): Articulation {
    if (n.isDead) return "dead";
    if (n.isTieDestination) return "tie";
    if (slide) return slide.fret < n.fret ? "slide-up" : "slide-down";
    if (hammer) return hammer.fret < n.fret ? "hammer-on" : "pull-off";
    if (curve?.length) return curve.at(-1)!.semitones < peak ? "bend-release" : "bend";
    if (n.slideInType) return n.slideInType === 1 ? "slide-up" : "slide-down";
    if (shift || n.slideOutType === 3 || n.slideOutType === 4) return "slide-out";
    if (palm) return "palm-mute";
    if (n.isGhost) return "ghost";
    if (vibrato) return "vibrato";
    return n.isStaccato ? "staccato" : "normal";
  }
  const articulation = primary();
  const exit = shift || (n.slideOutType === 3 ? 2 : n.slideOutType === 4 ? -2 : 0);
  // Dynamics run from ppp (0) to fff (7). mf keeps the former neutral level.
  const accent = n.accentuated ? 10 * n.accentuated : 0;
  const velocity = Math.max(20, Math.min(127, 28 + 14 * Math.min(7, n.dynamics) + accent));
  return {
    velocity,
    articulation,
    vibrato: vibrato || undefined,
    palm: palm || undefined,
    fromPitch: slide ? n.stringTuning + slide.fret : undefined,
    independentSlide: (!!n.slideInType && !slide) || undefined,
    bendSemitones: peak || undefined,
    pitchCurve: curve?.length
      ? curve
      : exit
        ? [
            { at: 0.68, semitones: 0 },
            { at: 1, semitones: exit },
          ]
        : undefined,
  };
}

export function neutral(e: MusicalEvent): MusicalEvent {
  return {
    ...e,
    // Without its bend, the melody still needs the note it was reaching.
    pitch: e.pitch === undefined ? undefined : soundingPitch(e),
    articulation: e.articulation === "tie" ? "tie" : "normal",
    continued: undefined,
    pitchCurve: undefined,
    vibrato: undefined,
    palm: undefined,
    fromPitch: undefined,
    bendSemitones: undefined,
    independentSlide: undefined,
  };
}

export const studies = [
  ["Slide ascendente", "slide-up", "Desliza de La a Si sin volver a pulsar."],
  ["Slide descendente", "slide-down", "Escucha el recorrido continuo de Si a La."],
  ["Hammer-on", "hammer-on", "Percute el séptimo traste con la mano izquierda."],
  ["Pull-off", "pull-off", "Deja preparado el quinto traste y retira el dedo superior."],
  ["Bend", "bend", "Estira La hasta igualar el Si que escucharás al final."],
  ["Bend y retorno", "bend-release", "Sube un tono y vuelve a La antes del último ataque."],
  ["Vibrato", "vibrato", "Sostén La y escucha cuándo comienza a oscilar."],
  ["Palm mute", "palm-mute", "Apoya la palma junto al puente. Compara la duración y el brillo."],
  ["Nota muerta", "dead", "Apaga la cuerda sin presionarla contra el traste. Busca un golpe breve."],
  ["Nota fantasma", "ghost", "Toca la nota central muy suavemente y conserva el pulso."],
] as const;
export function expressionStudy(index: number): Material {
  const [title, articulation] = studies[index];
  const down = articulation === "slide-down" || articulation === "pull-off";
  const frets = down ? [7, 5, 5] : index < 4 ? [5, 7, 7] : [5, 5, index === 4 ? 7 : 5];
  return {
    id: "expression-" + index,
    title,
    source: "playground",
    root: 9,
    tuning: [40, 45, 50, 55, 59, 64],
    min: 3,
    max: 9,
    score: {
      beatsPerBar: 4,
      tempo: [{ tick: 0, bpm: 80 }],
      durationTicks: 1920,
      events: frets.map((fret, i) => ({
        id: String(i),
        track: "lead",
        pitch: 64 + fret,
        fret,
        string: 5,
        startTick: [0, 480, 1440][i],
        durationTicks: i === 1 ? 960 : 480,
        velocity: 90,
        articulation: i === 1 ? articulation : "normal",
      })),
    },
  };
}

export const PPQ = 480;
export type TrackId = "lead" | "bass" | "harmony" | "drums" | "click" | "preview";
export type Articulation =
  | "normal"
  | "legato"
  | "staccato"
  | "hammer-on"
  | "pull-off"
  | "slide-up"
  | "slide-down"
  | "bend"
  | "bend-release"
  | "vibrato"
  | "palm-mute"
  | "dead"
  | "slide-out"
  | "ghost"
  | "tie";
export type InstrumentId = "clean" | "jazz" | "overdrive" | "acoustic" | "bass" | "piano" | "drums";
export interface MusicalEvent {
  id: string;
  startTick: number;
  durationTicks: number;
  pitch?: number;
  string?: number;
  fret?: number;
  velocity: number;
  articulation?: Articulation;
  track: TrackId;
  chordIndex?: number;
  countIn?: boolean;
  vibrato?: boolean;
  palm?: boolean;
  independentSlide?: boolean;
  fromPitch?: number;
  bendSemitones?: number;
  pitchCurve?: { at: number; semitones: number }[];
  continued?: boolean;
  attackOffsetTicks?: number;
  /** Written voice of a polyphonic texture (melody, second, inner, bass). */
  voice?: string;
  /** Notation part: "upper" stems up (melody), "lower" stems down (accompaniment). */
  part?: "upper" | "lower";
  /** Shown but not heard: the learner plays this voice. */
  muted?: boolean;
  /** Left-hand finger (0 open, 1 index … 4 little) and whether it stretches outside the box. */
  finger?: number;
  stretch?: boolean;
  /** One finger presses several strings at this fret. */
  barre?: boolean;
  /** Fret of the index finger (hand position) for this attack. */
  position?: number;
}
/** Pitch heard once the bend has arrived. Other notes sound as fretted. */
export const soundingPitch = (e: MusicalEvent) =>
  e.pitch! + (e.articulation === "bend" ? (e.bendSemitones ?? 2) : 0);
/** Technique written by the author of a phrase for one attack. */
export interface Technique {
  articulation?: Articulation;
  bend?: number;
  vibrato?: boolean;
  palm?: boolean;
}
export interface TempoPoint {
  tick: number;
  bpm: number;
}
export interface Score {
  events: MusicalEvent[];
  durationTicks: number;
  tempo: TempoPoint[];
  beatsPerBar: number;
  measures?: ScoreMeasure[];
}
export interface ScoreMeasure {
  number: number;
  start: number;
  end: number;
  numerator: number;
  /** Written lower figure of the meter. Quarters when missing. */
  denominator?: number;
}
export interface Clock {
  now(): number;
}
export interface AudioSink {
  schedule(event: MusicalEvent, atSeconds: number, durationSeconds: number): () => void;
}

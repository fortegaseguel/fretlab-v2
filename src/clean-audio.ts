import type { TrackId } from "./components/model";
import type { Gesture } from "./performance";

/**
 * FretLab's audio engine.
 *
 * Plays recorded instruments (FreePats electric and nylon guitars and
 * percussion, CC0; the rest, FluidR3 GM, CC BY 3.0; see public/audio/NOTICE.md) and turns guitar gestures into
 * one voice per plucked string, with pitch ramps for slides, hammer-ons,
 * pull-offs and bends, and a delayed vibrato. While samples load, or if they
 * cannot load, a plucked-string synthesizer plays the same gestures.
 */
export type Tone = "clean" | "warm" | "nylon" | "acoustic" | "overdrive";
export const toneLabels: Record<Tone, string> = {
  clean: "Eléctrica limpia",
  warm: "Jazz cálido",
  nylon: "Española de nylon",
  acoustic: "Acústica de acero",
  overdrive: "Saturada",
};
export type Mix = {
  lead: number;
  bass: number;
  harmony: number;
  drums: number;
  click: number;
  preview: number;
};
export const defaultMix: Mix = {
  lead: 0.85,
  bass: 0.55,
  harmony: 0.35,
  drums: 0.3,
  click: 0.85,
  preview: 0.8,
};
type Bank = "electric" | "nylon" | "overdrive" | "acoustic" | "bass" | "piano" | "drums";
interface Manifest {
  /** `soft` marks a gentle pluck. `gain` brings a bank to the level of the others. */
  instruments: Record<Bank, { gain?: number; samples: { midi: number; url: string; soft?: boolean }[] }>;
}
const toneBank: Record<Tone, Bank> = {
  clean: "electric",
  warm: "electric",
  nylon: "nylon",
  acoustic: "acoustic",
  overdrive: "overdrive",
};
let manifestRequest: Promise<Manifest> | null = null;
function loadManifest() {
  manifestRequest ??= fetch("/audio/manifest.json").then((r) => {
    if (!r.ok) throw new Error("Sin catálogo de muestras");
    return r.json() as Promise<Manifest>;
  });
  manifestRequest.catch(() => (manifestRequest = null));
  return manifestRequest;
}

/** Milliseconds and level of the first bounces, different on each side. */
const reflections = {
  left: [
    [11, 0.3],
    [23, -0.2],
    [37, 0.13],
  ],
  right: [
    [14, 0.28],
    [27, -0.18],
    [41, 0.12],
  ],
};
const guitars: Bank[] = ["electric", "nylon", "acoustic", "overdrive"];

/**
 * The nearest recording, gentle or firm. When a note has several takes, or two notes are at the
 * same distance, it goes through them in turn: a repeated note is never a copy.
 */
export function chooseSample<T extends { midi: number; soft?: boolean }>(
  list: T[],
  pitch: number,
  pluck: number,
  gentle: boolean,
): T | undefined {
  const near = (layer: T[]) => {
    const distance = Math.min(...layer.map((s) => Math.abs(s.midi - pitch)));
    return { distance, takes: layer.filter((s) => Math.abs(s.midi - pitch) === distance) };
  };
  const firm = near(list.filter((s) => !s.soft)),
    soft = near(list.filter((s) => s.soft));
  // A gentle take that has to be stretched too far sounds worse than a firm one.
  const { takes } = (gentle && soft.distance <= firm.distance + 1) || !firm.takes.length ? soft : firm;
  return takes[pluck % takes.length];
}
/** Where the note begins to sound, a couple of milliseconds early. */
function attackOf(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0);
  let peak = 0;
  for (const x of data) peak = Math.max(peak, Math.abs(x));
  const first = data.findIndex((x) => Math.abs(x) > peak * 0.05);
  return Math.max(0, first / buffer.sampleRate - 0.002);
}

export class CleanAudio {
  private cache = new Map<string, AudioBuffer>();
  private samples = new Map<string, AudioBuffer>();
  /** Seconds of silence before the attack, which each browser decodes differently. */
  private starts = new Map<string, number>();
  private loading = new Map<Bank, Promise<void>>();
  private manifest: Manifest | null = null;
  private output: GainNode;
  private room: GainNode;
  private channels = new Map<TrackId, GainNode>();
  private voices = new Set<() => void>();
  private plucks = 0;
  /** Last reason the engine fell back to synthesis, for diagnostics. */
  status = "";
  constructor(private c: AudioContext) {
    this.output = c.createGain();
    this.output.gain.value = 0.7;
    const compressor = c.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    this.output.connect(compressor).connect(limiter).connect(c.destination);
    // A small wooden room: a few early reflections and a tail that darkens as it fades.
    const convolver = c.createConvolver(),
      impulse = c.createBuffer(2, Math.floor(c.sampleRate * 1.1), c.sampleRate);
    let seed = 3;
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < data.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const t = i / data.length;
        low += (0.5 * (1 - t) ** 2 + 0.06) * ((seed / 4294967296) * 2 - 1 - low);
        data[i] = low * Math.min(1, t * 40) * Math.pow(1 - t, 3.4) * 0.34;
      }
      for (const [ms, gain] of ch ? reflections.right : reflections.left)
        data[Math.floor((ms / 1000) * c.sampleRate)] += gain;
    }
    convolver.buffer = impulse;
    this.room = c.createGain();
    this.room.gain.value = 0.16;
    this.room.connect(convolver).connect(compressor);
    for (const key of Object.keys(defaultMix) as TrackId[]) {
      const g = c.createGain();
      g.gain.value = defaultMix[key];
      g.connect(key === "click" ? limiter : this.output);
      if (key === "lead" || key === "preview" || key === "harmony") g.connect(this.room);
      this.channels.set(key, g);
    }
  }
  mix(m: Mix) {
    for (const k of Object.keys(m) as TrackId[])
      this.channels.get(k)?.gain.setTargetAtTime(m[k], this.c.currentTime, 0.015);
  }
  /** Loads the banks this tone needs. Resolves when they are ready or have failed. */
  prepare(tone: Tone): Promise<void> {
    const banks: Bank[] = [toneBank[tone], "bass", "piano", "drums"];
    return Promise.all(banks.map((b) => this.loadBank(b))).then(() => undefined);
  }
  private loadBank(bank: Bank) {
    let request = this.loading.get(bank);
    if (!request) {
      request = loadManifest()
        .then(async (m) => {
          this.manifest = m;
          await Promise.allSettled(
            m.instruments[bank].samples.map(async (s) => {
              if (this.samples.has(s.url)) return;
              const response = await fetch(s.url);
              if (!response.ok) throw new Error(s.url);
              const buffer = await this.c.decodeAudioData(await response.arrayBuffer());
              this.starts.set(s.url, attackOf(buffer));
              this.samples.set(s.url, buffer);
            }),
          );
        })
        .catch((e) => {
          this.status = "Muestras no disponibles; se usa síntesis (" + String(e) + ")";
          this.loading.delete(bank);
        });
      this.loading.set(bank, request);
    }
    return request;
  }
  private bankFor(track: TrackId, tone: Tone): Bank {
    return track === "lead" || track === "preview"
      ? toneBank[tone]
      : track === "bass"
        ? "bass"
        : track === "harmony"
          ? "piano"
          : "drums";
  }
  private recorded(bank: Bank, pitch: number, pluck: number, gentle: boolean) {
    const instrument = this.manifest?.instruments[bank];
    const list = instrument?.samples.filter((s) => this.samples.has(s.url));
    if (!instrument || !list?.length) return undefined;
    const take =
      bank === "drums" ? list.find((s) => s.midi === pitch) : chooseSample(list, pitch, pluck, gentle);
    return take
      ? {
          buffer: this.samples.get(take.url)!,
          midi: take.midi,
          from: bank === "drums" ? 0 : this.starts.get(take.url)!,
          gain: instrument.gain ?? 1,
        }
      : undefined;
  }
  /** Synthetic plucked string, used until samples are ready. */
  private synth(pitch: number, track: TrackId, tone: Tone, variant: number) {
    const key = [pitch, track, tone, variant].join(":");
    const old = this.cache.get(key);
    if (old) return old;
    const rate = this.c.sampleRate,
      drum = track === "drums" || track === "click",
      bass = track === "bass";
    const length = drum ? 0.25 : 4;
    const buffer = this.c.createBuffer(1, Math.floor(rate * length), rate),
      data = buffer.getChannelData(0);
    let state = (pitch * 7919 + variant * 131 + 19) >>> 0;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 2147483648 - 1;
    };
    const f = 440 * 2 ** ((pitch - 69) / 12);
    if (drum) {
      let low = 0;
      for (let i = 0; i < data.length; i++) {
        const t = i / rate,
          n = random();
        low += 0.18 * (n - low);
        data[i] =
          pitch === 36
            ? Math.sin(2 * Math.PI * (48 * t + 3 * (1 - Math.exp(-t * 35)))) * Math.exp(-t * 24) * 0.8
            : (n - low) * Math.exp(-t * (pitch === 42 ? 55 : 22)) * 0.45;
      }
    } else {
      const period = rate / f;
      const size = Math.max(2, Math.floor(period));
      const ring = Float32Array.from({ length: size }, () => random());
      let j = 0,
        previous = 0,
        dc = 0;
      const damping = bass ? 0.998 : tone === "warm" ? 0.996 : tone === "acoustic" ? 0.992 : 0.995;
      for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        const x = ring[j];
        const next = ring[(j + 1) % size];
        ring[j] = damping * (0.5 * x + 0.5 * next);
        j = (j + 1) % size;
        const harmonics =
          Math.sin(2 * Math.PI * f * t) * 0.48 * Math.exp(-t * (bass ? 1.3 : 2.3)) +
          Math.sin(4 * Math.PI * f * t) * 0.19 * Math.exp(-t * 5) +
          Math.sin(6 * Math.PI * f * t) * 0.09 * Math.exp(-t * 8);
        dc += 0.005 * (x - dc);
        const picked = (x - dc) * Math.exp(-t * 1.5);
        previous += (tone === "warm" ? 0.22 : 0.47) * (picked - previous);
        data[i] =
          (harmonics + previous * 0.5 + random() * 0.035 * Math.exp(-t * 180)) * Math.min(1, t * 900) * 0.65;
      }
    }
    this.cache.set(key, buffer);
    if (this.cache.size > 128) this.cache.delete(this.cache.keys().next().value!);
    return buffer;
  }
  private click(start: number, accent: boolean, velocity: number) {
    const osc = this.c.createOscillator(),
      env = this.c.createGain();
    osc.type = "triangle";
    osc.frequency.value = accent ? 1850 * 1.4 : 1850;
    const peak = Math.max(0.0001, Math.min(1, velocity) * 0.62);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(peak, start + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);
    osc.connect(env).connect(this.channels.get("click")!);
    const cancel = () => {
      if (!this.voices.delete(cancel)) return;
      try {
        osc.stop();
      } catch {}
    };
    this.voices.add(cancel);
    osc.onended = () => {
      this.voices.delete(cancel);
      osc.disconnect();
      env.disconnect();
    };
    osc.start(start);
    osc.stop(start + 0.07);
  }
  /** Plays one guitar gesture (or any track's note) with its pitch motion. */
  gesture(g: Gesture, tone: Tone, variant = 0) {
    if (g.track === "click") return this.click(g.start, g.pitch >= 84, g.velocity);
    while (this.voices.size >= 96) this.voices.values().next().value?.();
    const bank = this.bankFor(g.track, tone);
    const pluck = this.plucks++;
    const guitar = guitars.includes(bank);
    const sample = g.dead
      ? undefined
      : this.recorded(bank, g.pitch, pluck, tone === "warm" || g.soft || g.velocity < 0.64);
    const src = this.c.createBufferSource(),
      gain = this.c.createGain(),
      filter = this.c.createBiquadFilter();
    let rate = 1;
    if (g.dead) {
      const noise = this.c.createBuffer(1, Math.ceil(this.c.sampleRate * 0.07), this.c.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * Math.exp((-6 * i) / data.length) * 0.65;
      src.buffer = noise;
    } else if (sample) {
      src.buffer = sample.buffer;
      rate = bank === "drums" ? 1 : 2 ** ((g.pitch - sample.midi) / 12);
    } else src.buffer = this.synth(g.pitch, g.track, tone, variant % 3);
    filter.type = "lowpass";
    filter.frequency.value = g.dead ? 2900 : g.palmMute ? 900 : tone === "warm" ? 5200 : 16000;
    filter.Q.value = g.palmMute ? 0.9 : 0.5;
    if (guitar && !g.dead && !g.palmMute) {
      // A hard pick is brighter than a soft one, and the string loses its edge as it rings.
      const touch = Math.min(1, g.velocity) * (g.soft ? 0.6 : 1);
      // The real recordings already lose their edge, so they need less help.
      const real = bank === "electric" || bank === "nylon";
      const open = tone === "warm" ? 1500 + touch * 2600 : real ? 5000 + touch * 11000 : 3200 + touch * 9500;
      const settled =
        tone === "warm" ? Math.max(1400, open * 0.6) : Math.max(2600, open * (real ? 0.6 : 0.42));
      filter.frequency.setValueAtTime(open, g.start);
      filter.frequency.setTargetAtTime(settled, g.start + 0.02, 0.55);
      // No two plucks land exactly alike.
      src.detune.value = ((pluck * 7) % 5) - 2;
    }
    src.playbackRate.setValueAtTime(rate, g.start);
    for (const p of g.points) {
      const value = rate * 2 ** (p.semitones / 12);
      if (p.time <= g.start + 1e-4) src.playbackRate.setValueAtTime(value, g.start);
      else src.playbackRate.exponentialRampToValueAtTime(value, p.time);
    }
    const drum = g.track === "drums";
    const human = guitar ? 0.96 + ((pluck * 3) % 5) * 0.02 : 1;
    const peak = Math.max(0.0005, g.velocity * human * (sample ? (guitar ? 1.6 : 1) * sample.gain : 0.9));
    const length = Math.max(0.03, g.end - g.start);
    const attack = g.soft ? 0.012 : drum ? 0.001 : 0.004;
    const release = drum ? 0.02 : g.palmMute || g.ghost ? 0.03 : 0.11;
    gain.gain.setValueAtTime(0.0001, g.start);
    gain.gain.exponentialRampToValueAtTime(peak * (g.soft ? 0.75 : 1), g.start + attack);
    for (const a of g.accents) {
      // A hammered or pulled note re-excites the string a little.
      gain.gain.setTargetAtTime(peak * a.gain, a.time, 0.004);
    }
    gain.gain.setValueAtTime(
      peak * (g.accents.at(-1)?.gain ?? 1),
      g.start + Math.max(attack, length - 0.005),
    );
    gain.gain.setTargetAtTime(0.0001, g.start + length, release / 3);
    src.connect(filter).connect(gain).connect(this.channels.get(g.track)!);
    let lfo: OscillatorNode | undefined;
    if (g.vibrato && g.vibrato.from < g.end) {
      lfo = this.c.createOscillator();
      const depth = this.c.createGain();
      lfo.frequency.value = 5.2;
      depth.gain.setValueAtTime(0, g.vibrato.from);
      depth.gain.linearRampToValueAtTime(g.vibrato.depth, Math.min(g.end, g.vibrato.from + 0.25));
      lfo.connect(depth).connect(src.detune);
      lfo.start(g.vibrato.from);
      lfo.stop(g.end + release);
    }
    let cancelled = false;
    const cancel = () => {
      if (cancelled) return;
      cancelled = true;
      this.voices.delete(cancel);
      try {
        const now = this.c.currentTime;
        if (g.start > now) src.stop();
        else {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setTargetAtTime(0.0001, now, 0.008);
          src.stop(now + 0.04);
        }
        lfo?.stop();
      } catch {}
    };
    this.voices.add(cancel);
    src.onended = () => {
      this.voices.delete(cancel);
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    src.start(g.start, (sample?.from ?? 0) + (g.soft && sample ? 0.03 : 0));
    src.stop(g.start + length + release * 4);
  }
  play(
    pitch: number,
    track: TrackId,
    start: number,
    duration: number,
    velocity: number,
    tone: Tone,
    variant = 0,
  ) {
    this.gesture(
      {
        id: "n",
        track,
        pitch,
        start,
        end: start + duration,
        velocity: Math.max(0.02, Math.min(1, velocity > 1 ? velocity / 127 : velocity)),
        points: [],
        accents: [],
      },
      tone,
      variant,
    );
  }
  stop() {
    for (const cancel of [...this.voices]) cancel();
    this.voices.clear();
  }
}

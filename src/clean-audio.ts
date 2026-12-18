import type { TrackId } from "./components/model";
export type Tone = "clean" | "warm" | "acoustic";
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
export class CleanAudio {
  private cache = new Map<string, AudioBuffer>();
  private output: GainNode;
  private channels = new Map<TrackId, GainNode>();
  private voices = new Set<AudioBufferSourceNode>();
  constructor(private c: AudioContext) {
    this.output = c.createGain();
    this.output.gain.value = 0.7;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.14;
    this.output.connect(limiter).connect(c.destination);
    for (const key of Object.keys(defaultMix) as TrackId[]) {
      const g = c.createGain();
      g.gain.value = defaultMix[key];
      g.connect(key === "click" ? c.destination : this.output);
      this.channels.set(key, g);
    }
  }
  mix(m: Mix) {
    for (const k of Object.keys(m) as TrackId[])
      this.channels.get(k)?.gain.setTargetAtTime(m[k], this.c.currentTime, 0.015);
  }
  private sample(pitch: number, track: TrackId, tone: Tone, variant: number) {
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
          track === "click"
            ? Math.sin(2 * Math.PI * (pitch === 84 ? 1550 : 1050) * t) * Math.exp(-t * 35) * 0.85
            : pitch === 36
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
  play(
    pitch: number,
    track: TrackId,
    start: number,
    duration: number,
    velocity: number,
    tone: Tone,
    variant = 0,
  ) {
    const source = this.c.createBufferSource(),
      gain = this.c.createGain();
    source.buffer = this.sample(pitch, track, tone, variant % 3);
    const peak =
      track === "click" ? 0.9 : Math.max(0.001, Math.min(1, velocity > 1 ? velocity / 127 : velocity));
    const stop = start + Math.max(0.03, duration),
      release = track === "drums" || track === "click" ? 0.015 : 0.075;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.003);
    gain.gain.setValueAtTime(peak, Math.max(start + 0.003, stop - 0.01));
    gain.gain.exponentialRampToValueAtTime(0.0001, stop + release);
    source.connect(gain).connect(this.channels.get(track)!);
    this.voices.add(source);
    source.onended = () => {
      this.voices.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(start);
    source.stop(stop + release + 0.01);
  }
  stop() {
    for (const v of this.voices) {
      try {
        v.stop();
      } catch {}
    }
    this.voices.clear();
  }
}

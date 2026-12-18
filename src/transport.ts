import { useEffect, useRef, useState } from "react";
import type { Score } from "./components/model";
import { CleanAudio, defaultMix, type Mix, type Tone } from "./clean-audio";
export function useTransport(
  score: Score,
  bpm: number,
  loop: boolean,
  range: [number, number],
  mix: Mix = defaultMix,
  tone: Tone = "clean",
  countIn = 0,
) {
  const [tick, setTick] = useState(0),
    [playing, setPlaying] = useState(false),
    [count, setCount] = useState(0);
  const ctx = useRef<AudioContext | null>(null),
    engine = useRef<CleanAudio | null>(null),
    frame = useRef(0),
    cursor = useRef(0),
    generation = useRef(0);
  function getAudio() {
    if (!ctx.current) {
      ctx.current = new AudioContext();
      engine.current = new CleanAudio(ctx.current);
    }
    engine.current!.mix(mix);
    return { c: ctx.current, a: engine.current! };
  }
  function cancel() {
    generation.current++;
    cancelAnimationFrame(frame.current);
    engine.current?.stop();
    setCount(0);
  }
  function pause() {
    cancel();
    setPlaying(false);
  }
  function seek(t: number) {
    pause();
    cursor.current = Math.max(0, Math.min(score.durationTicks, t));
    setTick(cursor.current);
  }
  function stop() {
    seek(range[0]);
  }
  function audition(p: number) {
    const { c, a } = getAudio();
    void c.resume().then(() => {
      if (c.state === "running") a.play(p, "preview", c.currentTime + 0.01, 0.65, 0.7, tone);
    });
  }
  async function play(withCount = true) {
    cancel();
    const token = generation.current;
    const { c, a } = getAudio();
    try {
      await c.resume();
    } catch {
      return;
    }
    if (token !== generation.current || c.state !== "running") return;
    const start = cursor.current >= range[1] || cursor.current < range[0] ? range[0] : cursor.current;
    const seconds = 60 / bpm / 480;
    const lead = withCount ? countIn : 0;
    const startAudio = c.currentTime + 0.06;
    const base = startAudio + lead * 480 * seconds;
    for (let i = 0; i < lead; i++)
      a.play(i === 0 ? 84 : 79, "click", startAudio + i * 480 * seconds, 0.08, 0.7, tone);
    for (const [i, e] of score.events.entries()) {
      if (
        e.muted ||
        e.pitch === undefined ||
        e.startTick >= range[1] ||
        e.startTick + e.durationTicks <= start
      )
        continue;
      const attack = Math.max(start, e.startTick);
      const end = Math.min(range[1], e.startTick + e.durationTicks);
      a.play(
        e.pitch,
        e.track,
        base + (attack - start) * seconds,
        (end - attack) * seconds * 0.97,
        e.velocity,
        tone,
        i,
      );
    }
    setPlaying(true);
    function update() {
      if (token !== generation.current) return;
      const remaining = Math.max(0, Math.ceil((base - c.currentTime) / (480 * seconds)));
      setCount(Math.min(lead, remaining));
      const t = Math.min(range[1], start + Math.max(0, c.currentTime - base) / seconds);
      cursor.current = t;
      setTick(t);
      if (t >= range[1]) {
        if (loop) {
          cursor.current = range[0];
          void play(false);
        } else {
          setPlaying(false);
          setCount(0);
        }
        return;
      }
      frame.current = requestAnimationFrame(update);
    }
    frame.current = requestAnimationFrame(update);
  }
  useEffect(() => {
    cancel();
    cursor.current = range[0];
    setTick(range[0]);
    setPlaying(false);
    return () => {
      generation.current++;
      cancelAnimationFrame(frame.current);
      engine.current?.stop();
    };
  }, [score, bpm, loop, range[0], range[1], tone, countIn]);
  useEffect(() => {
    engine.current?.mix(mix);
  }, [mix]);
  useEffect(
    () => () => {
      void ctx.current?.close();
    },
    [],
  );
  return {
    tick,
    playing,
    play: () => {
      void play();
    },
    pause,
    stop,
    seek,
    audition,
    count,
  };
}

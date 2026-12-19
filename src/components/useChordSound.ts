import { useEffect, useRef } from "react";
import { CleanAudio, defaultMix } from "../clean-audio";
/** Plays loose chords and scales outside the transport, with the same guitar. */
export function useChordSound() {
  const context = useRef<AudioContext | null>(null),
    engine = useRef<CleanAudio | null>(null);
  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );
  /** One chord, one line, or several chords in a row. */
  return (notes: number[] | number[][], mode: "strum" | "line" = "strum", onStart?: () => void) => {
    if (!context.current) {
      context.current = new AudioContext();
      engine.current = new CleanAudio(context.current);
      engine.current.mix(defaultMix);
    }
    const c = context.current,
      a = engine.current!;
    void c.resume().then(async () => {
      await Promise.race([a.prepare("clean"), new Promise((r) => setTimeout(r, 1500))]);
      if (c.state !== "running") return;
      a.stop();
      const start = c.currentTime + 0.03;
      onStart?.();
      const several = Array.isArray(notes[0]);
      (several ? (notes as number[][]) : [notes as number[]]).forEach((chord, j) =>
        chord.forEach((n, i) =>
          a.play(
            n,
            "preview",
            start + j * 1.25 + i * (mode === "line" ? 0.28 : 0.035),
            mode === "line" ? 0.4 : several ? 1.15 : 1.8,
            0.6,
            "clean",
          ),
        ),
      );
    });
  };
}

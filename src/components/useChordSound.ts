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
  return (notes: number[], mode: "strum" | "line" = "strum") => {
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
      notes.forEach((n, i) =>
        a.play(
          n,
          "preview",
          c.currentTime + 0.03 + i * (mode === "line" ? 0.28 : 0.035),
          mode === "line" ? 0.4 : 1.8,
          0.6,
          "clean",
        ),
      );
    });
  };
}

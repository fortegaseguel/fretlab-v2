import { useEffect, useRef } from "react";
import { CleanAudio, defaultMix } from "../clean-audio";
import { SIDE_STOP } from "../transport";
import { formulas } from "../harmonic-map";
import type { Example } from "../guided-material";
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
  // The transport's Stop (and Play) silences this sound too.
  useEffect(() => {
    const halt = () => engine.current?.stop();
    window.addEventListener(SIDE_STOP, halt);
    return () => window.removeEventListener(SIDE_STOP, halt);
  }, []);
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

/**
 * Plays a short written example outside the lesson player: its chords in the low register and its melody
 * on top, at the example's tempo. For the demos of Chapter 0 and the grammar.
 */
export function usePhrasePlayer() {
  const context = useRef<AudioContext | null>(null),
    engine = useRef<CleanAudio | null>(null);
  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );
  // The transport's Stop (and Play) silences this sound too.
  useEffect(() => {
    const halt = () => engine.current?.stop();
    window.addEventListener(SIDE_STOP, halt);
    return () => window.removeEventListener(SIDE_STOP, halt);
  }, []);
  return (example: Example, delta = 0) => {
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
      const beat = 60 / (example.tempo ?? 90);
      const start = c.currentTime + 0.05;
      for (const h of example.chords) {
        const root = 48 + ((h.root + delta + 12) % 12);
        const at = start + (h.start / 480) * beat,
          length = ((h.end - h.start) / 480) * beat;
        formulas[h.quality].forEach((n, i) =>
          a.play(root + n - (i ? 0 : 12), "preview", at + i * 0.02, length * 0.95, 0.4, "clean"),
        );
      }
      for (const x of example.attacks)
        x.notes.forEach((n) =>
          a.play(n + delta, "preview", start + x.beat * beat, x.duration * beat * 0.95, 0.7, "clean"),
        );
    });
  };
}

import { useEffect, useMemo, useRef, useState } from "react";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { groundOf, layers, neckStrings, shape, zones, ZONE_FRETS, type Size } from "../layers";
import { tuning } from "../session";
import { readTonic } from "../tonic";
import { formation, pc } from "../theory";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

const ground = groundOf("blues");
function blues(tonic: number) {
  const zone = zones(tonic)[2];
  const chords = ground.chords.map(([n, quality]) => {
    const span: HarmonySpan = {
      root: pc(tonic + n),
      quality,
      start: 0,
      end: 1,
      origin: "pedagogical",
    };
    return {
      span,
      name: chordName(span, tonic),
      notes: shape(span, zone.start),
      tones: formation(span, chordName(span, tonic).match(/^[A-G][♯♭]*/)![0]).slice(0, 3),
    };
  });
  return { zone, chords };
}
const says: Record<Size, string> = {
  1: "Una nota por acorde: la que le da nombre. Ya se oye cómo se mueve la armonía.",
  2: "La tercera pinta el acorde. Con dos notas ya tienes algo que contar.",
  3: "Con la quinta, la tríada completa. Las dos primeras no se han movido de sitio.",
};
const place = (midi: number, zone: { start: number }) => {
  const string = [...neckStrings]
    .reverse()
    .find((s) => midi - tuning[s] >= zone.start && midi - tuning[s] < zone.start + ZONE_FRETS)!;
  return { string, fret: midi - tuning[string], midi };
};
const PAUSE = 1250;

/** The first lesson in small: one, two or three notes over a four-bar blues, with the real neck. */
export function HomeDemo() {
  const sound = useChordSound();
  const { zone, chords } = useMemo(() => blues(readTonic()), []);
  const [size, setSize] = useState<Size>(1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPlaying(false);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const chord = chords[index];
  const positions = useMemo(() => chord.notes.slice(0, size).map((n) => place(n, zone)), [chord, size, zone]);
  const tones = chord.tones.slice(0, size);
  const marks = useMemo(
    () =>
      new Map(
        chord.notes.slice(0, size).map((n, i) => [
          pc(n),
          {
            label: ["fundamental", "tercera", "quinta"][i] + " de " + chord.name,
            symbol: "",
            className: "layer-tone " + ["role-root", "role-guide", "role-chord"][i],
          },
        ]),
      ),
    [chord, size],
  );
  function listen(n: Size = size) {
    stop();
    setPlaying(true);
    sound(
      chords.map((c) => c.notes.slice(0, n)),
      "line",
      () => {
        timers.current = [
          ...chords.map((_, i) => window.setTimeout(() => setIndex(i), i * PAUSE)),
          window.setTimeout(() => setPlaying(false), chords.length * PAUSE),
        ];
      },
    );
  }
  return (
    <section className="home-demo" aria-labelledby="demo-title">
      <h2 id="demo-title">Pruébalo aquí mismo</h2>
      <div className="layer-switch" role="group" aria-label="Cuántas notas de cada acorde">
        {layers.map((l) => (
          <button
            key={l.size}
            aria-pressed={size === l.size}
            data-inside={size > l.size || undefined}
            onClick={() => {
              setSize(l.size);
              listen(l.size);
            }}
          >
            {l.name}
          </button>
        ))}
      </div>
      <div className="home-chords" role="group" aria-label="Acordes del blues">
        {chords.map((c, i) => (
          <button
            key={i}
            aria-pressed={index === i}
            onClick={() => {
              stop();
              setIndex(i);
              sound(c.notes.slice(0, size), "line");
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <Fretboard
        start={zone.start}
        end={zone.end}
        tuning={tuning}
        strings={neckStrings}
        notes={new Set(positions.map((p) => pc(p.midi)))}
        positions={positions}
        layers={marks}
        root={chord.span.root}
        names={new Map(tones.map((t, i) => [pc(chord.notes[i]), t.note]))}
        active={[]}
        onNote={(midi) => sound([midi])}
      />
      <p role="status">{says[size]}</p>
      <button className="primary" disabled={playing} onClick={() => listen()}>
        {playing ? "Escucha…" : "Escuchar el blues"}
      </button>
    </section>
  );
}

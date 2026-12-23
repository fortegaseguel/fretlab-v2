import { useEffect, useState } from "react";
import { answerOf, challenge, intervalNames, intervalPlaces, intervalShort } from "../fret-count";
import { spellIn } from "../harmonic-map";
import { lineMaterial, type Note } from "../position";
import type { Material } from "../session";
import { usePreference } from "../preferences";
import { tuning } from "../session";
import { pc } from "../theory";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

const stringName = (s: number) => 6 - s + ".ª";

/**
 * How many frets an interval takes when it crosses strings: one rule for every pair of strings and
 * one exception, between the third and the second. Then quick questions, without points.
 */
export function FretCount({
  root,
  min,
  max,
  onMaterial,
}: {
  root: number;
  min: number;
  max: number;
  /** The practice of the Playground follows what is shown: the note and its interval, place by place. */
  onMaterial?: (m: Material) => void;
}) {
  const sound = useChordSound();
  const [view, setView] = usePreference<"map" | "quiz">("frets.view", "map"),
    [semitones, setSemitones] = usePreference("frets.interval", 4),
    [picked, setFrom] = useState<{ string: number; fret: number }>({ string: 1, fret: 3 }),
    [seed, setSeed] = useState(1),
    [guess, setGuess] = useState<{ string: number; fret: number }>();
  // The neck shows exactly the region; a note left outside it moves in with it.
  const from = picked.fret >= min && picked.fret <= max ? picked : { string: picked.string, fret: min };
  const places = intervalPlaces(from.string, from.fret, semitones, tuning);
  const ask = challenge(seed, tuning, min, max, [3, 4, 5, 7, 9, 10, 12]);
  const answer = answerOf(ask, tuning);
  const start = tuning[from.string] + from.fret;
  const right = guess && guess.string === answer.string && guess.fret === answer.fret;
  const quizStart = tuning[ask.string] + ask.fret;
  const note = (string: number, fret: number): Note => ({
    string,
    fret,
    midi: tuning[string] + fret,
    label: "",
    finger: Math.min(4, Math.max(1, fret - min + 1)),
  });
  // La regla: the note, then its interval in each place, back and forth. El reto: only the note asked.
  const signature = [view, from.string, from.fret, semitones, seed, min, max, root].join(":");
  useEffect(() => {
    if (!onMaterial) return;
    const home = { root, intervals: [0, 4, 7, 11] };
    const line =
      view === "map"
        ? places.flatMap((p) => [note(from.string, from.fret), note(p.string, p.fret)])
        : [0, 1, 2, 3].map(() => note(ask.string, ask.fret));
    if (!line.length) return;
    onMaterial(
      lineMaterial(
        view === "map"
          ? intervalNames[semitones] + " desde " + spellIn(pc(start), root) + " · trastes " + min + "–" + max
          : "Reto: " + intervalNames[ask.semitones] + " desde " + spellIn(pc(quizStart), root),
        root,
        [{ chord: home, notes: line }],
        tuning,
      ),
    );
    // Only a new choice rebuilds the practice; the arrays above are new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  return (
    <div className="caged-tool fret-count">
      <h2>Contar trastes entre cuerdas</h2>
      <div className="reference-tabs" role="group" aria-label="Qué trabajar">
        <button aria-pressed={view === "map"} onClick={() => setView("map")}>
          La regla
        </button>
        <button aria-pressed={view === "quiz"} onClick={() => setView("quiz")}>
          Reto rápido
        </button>
      </div>
      {view === "map" ? (
        <>
          <div className="reference-tabs degree-tabs" role="group" aria-label="Intervalo">
            {[2, 3, 4, 5, 7, 9, 10, 12].map((n) => (
              <button key={n} aria-pressed={semitones === n} onClick={() => setSemitones(n)}>
                <small>{intervalShort[n]}</small> {intervalNames[n]}
              </button>
            ))}
          </div>
          <p>
            Toca cualquier nota del mástil. En la misma cuerda, la {intervalNames[semitones]} está {semitones}{" "}
            trastes más arriba. En la cuerda de al lado, cinco menos: las cuerdas están a una cuarta. Entre la
            3.ª y la 2.ª están a una tercera mayor, así que ahí es un traste más.
          </p>
          <ul className="fret-rules">
            {places.map((p) => (
              <li key={p.string}>
                <strong>Cuerda {stringName(p.string)}</strong> traste {p.fret} · {p.rule}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="fret-question" role="status">
            Desde el <strong>{spellIn(pc(quizStart), root)}</strong> de la cuerda {stringName(ask.string)},
            traste {ask.fret}: ¿dónde está su <strong>{intervalNames[ask.semitones]}</strong> en la cuerda{" "}
            {stringName(ask.to)}?
          </p>
          {guess && (
            <p role="status" className={right ? "fret-right" : "fret-wrong"}>
              {right
                ? "Eso es. Escucha las dos notas juntas."
                : "Mira el traste " +
                  answer.fret +
                  ". " +
                  (intervalPlaces(ask.string, ask.fret, ask.semitones, tuning).find(
                    (p) => p.string === ask.to,
                  )?.rule ?? "")}
            </p>
          )}
          <div className="controls">
            <button
              className="primary"
              onClick={() => {
                setSeed((n) => n + 1);
                setGuess(undefined);
              }}
            >
              Otra pregunta
            </button>
          </div>
        </>
      )}
      <Fretboard
        start={min}
        end={max}
        tuning={tuning}
        root={view === "map" ? pc(start) : pc(quizStart)}
        notes={
          new Set(
            view === "map"
              ? [pc(start), pc(start + semitones)]
              : guess && !right
                ? [pc(quizStart), pc(quizStart + ask.semitones)]
                : [pc(quizStart)],
          )
        }
        names={new Map()}
        chosenPositions={
          view === "map"
            ? [from, ...places.map((p) => ({ string: p.string, fret: p.fret }))]
            : [{ string: ask.string, fret: ask.fret }, ...(guess ? [right ? guess : answer] : [])]
        }
        active={[]}
        onNote={(midi, string, fret) => {
          if (view === "map") {
            setFrom({ string, fret });
            sound([midi, midi + semitones], "line");
            return;
          }
          setGuess({ string, fret });
          sound([quizStart, midi], "line");
        }}
      />
    </div>
  );
}

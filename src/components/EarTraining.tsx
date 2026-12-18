import { useEffect, useRef, useState } from "react";
import { harmony } from "../music";
import { intervalNames, triad, type Interval } from "../lesson-variants";
type Question = { notes: number[][]; answer: string; choices: string[]; explanation: string };
function question(lesson: string, root: number, allowed: Interval[]): Question {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  if (lesson === "thirds") {
    const pool = allowed.filter((d) => d !== 1);
    const ds = pool.length > 1 ? pool : ([3, 4, 5, 6] as Interval[]);
    const d = pick(ds),
      n = 60 + root;
    return {
      notes: [[n, harmony(60, d) + root]],
      answer: intervalNames[d],
      choices: ds.map((x) => intervalNames[x]),
      explanation:
        "Compara la amplitud del intervalo; una tercera contiene 3 o 4 semitonos y una sexta 8 o 9.",
    };
  }
  if (lesson === "triads") {
    const qualities = ["major", "minor", "dim", "aug"] as const;
    const q = pick(qualities),
      names = { major: "Mayor", minor: "Menor", dim: "Disminuida", aug: "Aumentada" };
    return {
      notes: [triad(48 + root, q, 0)],
      answer: names[q],
      choices: Object.values(names),
      explanation: "Escucha la tercera y la quinta: ambas determinan la calidad de la tríada.",
    };
  }
  if (lesson === "voice") {
    const close = pick([true, false]);
    return {
      notes: close
        ? [
            [48, 52, 55],
            [48, 53, 57],
            [47, 50, 55],
            [48, 52, 55],
          ].map((v) => v.map((n) => n + root))
        : [
            [48, 52, 55],
            [53, 57, 60],
            [55, 59, 62],
            [60, 64, 67],
          ].map((v) => v.map((n) => n + root)),
      answer: close ? "Movimiento cercano" : "Saltos amplios",
      choices: ["Movimiento cercano", "Saltos amplios"],
      explanation: "Sigue una voz individual y escucha cuánto cambia su registro entre acordes.",
    };
  }
  const stable = pick([true, false]);
  return {
    notes: [57, 60, 62, 64, stable ? 57 : 62].map((n) => [n + root]),
    answer: stable ? "Tónica" : "Otra nota",
    choices: ["Tónica", "Otra nota"],
    explanation: "La llegada a la tónica de La menor pentatónica produce una sensación de cierre.",
  };
}
export function EarTraining({
  lesson,
  root,
  allowed,
}: {
  lesson: string;
  root: number;
  allowed: Interval[];
}) {
  const [q, setQ] = useState<Question | null>(null),
    [response, setResponse] = useState(""),
    [total, setTotal] = useState(0),
    [correct, setCorrect] = useState(0);
  const context = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void context.current?.close();
    },
    [],
  );
  function play(item: Question) {
    if (context.current) void context.current.close();
    const c = new AudioContext();
    context.current = c;
    void c.resume();
    item.notes.forEach((ns, i) =>
      ns.forEach((n) => {
        const t = c.currentTime + 0.05 + i * 0.65,
          o = c.createOscillator(),
          g = c.createGain();
        o.type = "triangle";
        o.frequency.value = 440 * 2 ** ((n - 69) / 12);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(0.1 / Math.sqrt(ns.length), t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.6);
      }),
    );
  }
  return (
    <details className="region-settings">
      <summary>
        Entrenamiento auditivo · {correct}/{total}
      </summary>
      <p>Escucha sin mirar la digitación e identifica el recurso musical.</p>
      <button
        onClick={() => {
          const next = question(lesson, root, allowed);
          setQ(next);
          setResponse("");
          play(next);
        }}
      >
        Nueva pregunta
      </button>
      {q && (
        <>
          <button onClick={() => play(q)}>Escuchar otra vez</button>
          <div className="quiz">
            {q.choices.map((c) => (
              <button
                key={c}
                disabled={!!response}
                onClick={() => {
                  setResponse(c);
                  setTotal((n) => n + 1);
                  if (c === q.answer) setCorrect((n) => n + 1);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {response && (
            <p role="status">
              {response === q.answer ? "Correcto." : "Respuesta: " + q.answer + ". "}
              {q.explanation}
            </p>
          )}
        </>
      )}
    </details>
  );
}

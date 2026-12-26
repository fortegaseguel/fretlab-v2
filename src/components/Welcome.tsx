import { useState } from "react";
import { contrasts, growth } from "../units/welcome";
import { blockOf } from "../pedagogy/sequence";
import { titleOf } from "../pedagogy/titles";
import { localStudy } from "../workshops";
import { CourseMap } from "./CourseMap";
import { useChordSound } from "./useChordSound";
import type { Example } from "../guided-material";

// The panels of Chapter 0, one per lesson. They sit beside the lesson's own examples and player.

const relations: {
  name: string;
  what: string;
  sound: number[] | number[][];
  line?: boolean;
  lesson: string;
}[] = [
  {
    name: "Nota",
    what: "Un sonido con nombre: {C}. Sola es un punto de referencia.",
    sound: [60],
    lesson: "fundamental-primera-nota",
  },
  {
    name: "Intervalo",
    what: "La distancia entre dos notas: {C}–{E} es una tercera mayor.",
    sound: [60, 64],
    line: true,
    lesson: "escuchar-antes-tocar",
  },
  {
    name: "Grado",
    what: "El lugar de una nota respecto a casa: {E} es el grado 3 de {C}.",
    sound: [60, 62, 64],
    line: true,
    lesson: "escuchar-escala-intervalos",
  },
  {
    name: "Acorde",
    what: "Terceras apiladas que suenan juntas: {C}, {E} y {G}.",
    sound: [48, 52, 55, 60],
    lesson: "quinta-completa-triada",
  },
  {
    name: "Arpegio",
    what: "Las notas del acorde, una detrás de otra.",
    sound: [48, 52, 55, 60],
    line: true,
    lesson: "arpegios-triadas",
  },
  {
    name: "Escala",
    what: "Las notas que conviven en una tonalidad, en orden.",
    sound: [60, 62, 64, 65, 67, 69, 71, 72],
    line: true,
    lesson: "escuchar-escala-intervalos",
  },
  {
    name: "Progresión",
    what: "Un camino de acordes: casa, tensión y vuelta.",
    sound: [
      [48, 52, 55],
      [47, 53, 55],
      [48, 52, 55],
    ],
    lesson: "ivi-puerta",
  },
  {
    name: "Frase",
    what: "Un camino de notas sobre ese camino de acordes.",
    sound: [64, 67, 69, 67, 65, 62, 60],
    line: true,
    lesson: "pregunta-respuesta-capas",
  },
];

const phaseCards = [
  ["Descubrir", "Escuchas y observas. Todavía no hace falta nombrar nada: solo notar qué pasa."],
  ["Comprender", "Ves por qué suena así: grados, intervalos y funciones sobre el mástil."],
  ["Experimentar", "Cambias una cosa: la tonalidad, el ritmo, el recurso o la progresión. Y comparas."],
  ["Aplicar", "Lo usas en una frase, en una pieza o improvisando sobre la base."],
];
const tools = [
  ["Mástil, tablatura y partitura", "Lo mismo de tres maneras, siempre visibles en la lección."],
  ["Reproducción y acompañamiento", "La barra de transporte: tempo, bucle y la base que suena contigo."],
  ["Tutor", "Comenta lo que cambias y propone la tarea siguiente."],
  ["Analizar", "El botón de la barra de la lección: diagramas, recursos melódicos y el mapa de grados."],
  ["Playground", "Laboratorio libre: tu progresión, tu región y tus recursos."],
  ["FretJam", "Toca sobre una pieza y transfórmala sin perder el original."],
];

export function WelcomePanel({
  lesson,
  tonic,
  log,
  onOpen,
  chosen,
  onChoose,
}: {
  lesson: number;
  tonic: number;
  log: string[];
  onOpen: (id: string) => void;
  /** Title of the example now in the lesson's player. */
  chosen?: string;
  /** Puts an example in the lesson's player, with the neck, the tab and the transport. */
  onChoose: (example: Example) => void;
}) {
  const chord = useChordSound();
  const [node, setNode] = useState(0);
  const [step, setStep] = useState(0);
  const write = (s: string) => localStudy(s, tonic);
  if (lesson === 0)
    return (
      <section className="welcome-panel" aria-label="Memorizar o comprender">
        <div className="welcome-compare">
          <div>
            <h3>Memorizar</h3>
            <ul>
              <li>Una forma para cada tonalidad.</li>
              <li>Si la olvidas, no sabes reconstruirla.</li>
              <li>Sabes qué tocar solo donde lo aprendiste.</li>
            </ul>
          </div>
          <div>
            <h3>Comprender</h3>
            <ul>
              <li>Una relación que vale en las doce tonalidades.</li>
              <li>Si la olvidas, la deduces de lo que ya sabes.</li>
              <li>Puedes llevarla a otra canción, otro estilo, otra posición.</li>
            </ul>
          </div>
        </div>
        <h3>Hacia dónde vas</h3>
        <p>
          Interpretar canciones con intención, improvisar con sentido, componer tus propias piezas y decidir
          por tu cuenta qué tocar. Siete bloques llevan de una nota sobre una casa a la modulación y la
          rearmonización.
        </p>
      </section>
    );
  if (lesson === 1) {
    const r = relations[node];
    return (
      <section className="welcome-panel" aria-label="Mapa de relaciones">
        <ol className="relation-chain">
          {relations.map((x, i) => (
            <li key={x.name}>
              <button aria-pressed={i === node} onClick={() => setNode(i)}>
                {x.name}
              </button>
            </li>
          ))}
        </ol>
        <p>
          <strong>{r.name}.</strong> {write(r.what)}
        </p>
        <div className="controls">
          <button
            onClick={() =>
              chord(
                Array.isArray(r.sound[0])
                  ? (r.sound as number[][]).map((c) => c.map((n) => n + tonic))
                  : (r.sound as number[]).map((n) => n + tonic),
                r.line ? "line" : "strum",
              )
            }
          >
            <span aria-hidden="true">▶</span> Escuchar
          </button>
          <button className="link" onClick={() => onOpen(r.lesson)}>
            Lo trabajas en «{titleOf(r.lesson)}»
          </button>
        </div>
        <p className="muted">
          Cada elemento está hecho del anterior. No hace falta dominarlos ahora: el curso los irá conectando.
        </p>
      </section>
    );
  }
  if (lesson === 2)
    return (
      <section className="welcome-panel" aria-label="Cuatro maneras de organizar">
        <ul className="welcome-choices">
          {contrasts.map((e, i) => {
            const on = chosen ? chosen === e.title : i === 0;
            return (
              <li key={e.title}>
                <button className="welcome-choice" aria-pressed={on} onClick={() => onChoose(e)}>
                  <strong>{write(e.title)}</strong>
                  <span>{write(e.intention)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="muted">Lo que eliges pasa al mástil y al reproductor: ▶ lo toca y ■ lo detiene.</p>
        <p className="muted">
          El I–V–I es la columna de la armonía funcional. El vamp, el pedal y el blues organizan la música de
          otra manera, y el curso los trata como lenguajes propios.
        </p>
      </section>
    );
  if (lesson === 3) {
    const g = growth[step];
    return (
      <section className="welcome-panel" aria-label="Una idea que crece">
        <ol className="growth-steps">
          {growth.map((x, i) => (
            <li key={x.step}>
              <button
                aria-pressed={i === step}
                onClick={() => {
                  setStep(i);
                  onChoose(x.example);
                }}
              >
                <span className="phase-num">{i + 1}</span> {x.step}
              </button>
            </li>
          ))}
        </ol>
        <p>
          <strong>{g.step}.</strong> {write(g.adds)}{" "}
          <span className="pill">
            {g.block === 0 ? "Capítulo 0" : "Bloque " + g.block + " · " + blockOf(g.block).title}
          </span>
        </p>
        <div className="controls">
          {step < growth.length - 1 && (
            <button
              onClick={() => {
                setStep(step + 1);
                onChoose(growth[step + 1].example);
              }}
            >
              Siguiente peldaño →
            </button>
          )}
          <span className="muted">El peldaño elegido suena en el reproductor de la lección.</span>
        </div>
        <p className="muted">El ritmo y la llegada a casa no cambian. Lo demás crece con el curso.</p>
      </section>
    );
  }
  if (lesson === 4)
    return (
      <section className="welcome-panel" aria-label="Cómo funciona cada lección">
        <ol className="phase-cards">
          {phaseCards.map(([t, d], i) => (
            <li key={t}>
              <span className="phase-num">{i + 1}</span>
              <strong>{t}</strong> <span className="muted">{d}</span>
            </li>
          ))}
        </ol>
        <h3>Dónde está cada herramienta</h3>
        <dl className="lesson-facts">
          {tools.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  if (lesson === 5)
    return (
      <section className="welcome-panel" aria-label="Tu mapa de aprendizaje">
        <CourseMap log={log} here="tu-mapa" />
        <ul className="welcome-list">
          <li>
            <strong>Bloques.</strong> Cada uno responde a una pregunta musical y vuelve sobre lo anterior con
            más profundidad.
          </li>
          <li>
            <strong>Rutas.</strong> Atraviesan los bloques: puedes seguir una sin perder de vista el conjunto.
          </li>
          <li>
            <strong>Lo recomendado antes.</strong> Cada lección te lo dice, pero nada está cerrado.
          </li>
          <li>
            <strong>Practicar no es dominar.</strong> Explorada, practicada, completada y comprobada son cosas
            distintas, y el curso las cuenta por separado.
          </li>
        </ul>
      </section>
    );
  return (
    <section className="welcome-panel" aria-label="Seguir tocando">
      <p>
        Cuando la nota de cada acorde te salga sin pensar, sigue en «Por capas»: la misma base, una nota más
        cada vez.
      </p>
      <button className="primary" onClick={() => onOpen("fundamental-primera-nota")}>
        Seguir en «{titleOf("fundamental-primera-nota")}» <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}

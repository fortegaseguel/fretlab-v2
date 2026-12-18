import type { Example } from "../guided-material";
import { useState } from "react";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { formation, spell } from "../theory";
import { resolutionOptions } from "../resolution-study";
const degrees = ["1", "2", "3", "4", "5", "6", "7"];
export function ConceptDiagram({ kind, root }: { kind: "thirds" | "triads" | "sevenths"; root: number }) {
  const qualities: HarmonySpan["quality"][] =
    kind === "triads" ? ["major", "minor", "dim", "aug"] : ["maj7", "m7", "7", "m7b5"];
  if (kind === "thirds")
    return (
      <section className="lesson-diagram">
        <h3>Intervalos e inversiones</h3>
        <p>
          Los semitonos deciden la cualidad. Al invertir un intervalo, ambos suman una octava: 12 semitonos, y
          sus números suman 9.
        </p>
        <div className="diagram-grid interval-grid">
          {(
            [
              [3, "♭3", "Tercera menor", "6", "sexta mayor"],
              [4, "3", "Tercera mayor", "♭6", "sexta menor"],
              [5, "4", "Cuarta justa", "5", "quinta justa"],
            ] as const
          ).map(([n, d, name, e, inverse]) => {
            const low = spell(root, 0, "1"),
              high = spell(root, n, d);
            return (
              <div className="diagram-cell interval-cell" key={n}>
                <small className="interval-name">{name}</small>
                <strong className="interval-notes">
                  {low} <span aria-hidden="true">→</span>
                  <span className="sr-only"> a </span> {high}
                </strong>
                <div className="semitone-track" aria-hidden="true">
                  {Array.from({ length: 12 }, (_, i) => (
                    <i key={i} className={i < n ? "on" : ""} />
                  ))}
                </div>
                <p className="interval-count">
                  <b>{n}</b> semitonos
                </p>
                <p className="interval-inverse">
                  Invertida: {high} → {low} es una {inverse} ({e}) de <b>{12 - n}</b> semitonos.
                </p>
              </div>
            );
          })}
        </div>
      </section>
    );
  return (
    <section className="lesson-diagram">
      <h3>{kind === "triads" ? "Cualidades de tríadas" : "Cualidades de tétradas"}</h3>
      <p>Compara qué notas cambian mientras se conserva la fundamental.</p>
      <div className="diagram-grid">
        {qualities.map((quality) => {
          const chord: HarmonySpan = { root, quality, start: 0, end: 1920, origin: "pedagogical" };
          return (
            <div className="diagram-cell" key={quality}>
              <strong>{chordName(chord)}</strong>
              <div className="diagram-stack">
                {formation(chord)
                  .slice()
                  .reverse()
                  .map((n) => (
                    <div key={n.degree} className={"diagram-note " + (n.degree === "1" ? "tonic" : "")}>
                      <span>{n.note}</span>
                      <small>{n.degree}</small>
                    </div>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function ScaleComparison({ root }: { root: number }) {
  const rows = [
    ["Eólica", [0, 2, 3, 5, 7, 8, 10]],
    ["Dórica", [0, 2, 3, 5, 7, 9, 10]],
    ["Menor armónica", [0, 2, 3, 5, 7, 8, 11]],
    ["Menor melódica", [0, 2, 3, 5, 7, 9, 11]],
  ] as const;
  return (
    <section className="lesson-diagram">
      <h3>Escalas menores paralelas</h3>
      <p>Las notas resaltadas cambian con respecto a la menor natural. Menor melódica ascendente / jazz.</p>
      <div className="scale-diagram">
        {rows.map(([name, notes]) => (
          <div className="scale-diagram-row" key={name}>
            <strong>{name}</strong>
            {notes.map((n, i) => (
              <span key={i} className={n !== rows[0][1][i] ? "changed" : i === 0 ? "tonic" : ""}>
                {spell(root, n, degrees[i])}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
export function ResolutionDiagram({ harmony, tonic }: { harmony: HarmonySpan[]; tonic?: number }) {
  const pairs = harmony
    .slice(0, -1)
    .map((a, i) => ({ a, b: harmony[i + 1], index: i }))
    .filter(({ a, b }) => a.root !== b.root || a.quality !== b.quality);
  const [selected, setSelected] = useState(0),
    [expanded, setExpanded] = useState(false),
    [reverse, setReverse] = useState(false);
  if (!pairs.length) return null;
  const { a, b } = pairs[Math.min(selected, pairs.length - 1)],
    from = reverse ? b : a,
    to = reverse ? a : b;
  const options = resolutionOptions(from, to, tonic);
  return (
    <section className="lesson-diagram">
      <h3>Conexiones y resoluciones</h3>
      <div className="controls">
        {pairs.map((p, i) => (
          <button key={p.index} className={selected === i ? "selected" : ""} onClick={() => setSelected(i)}>
            {chordName(p.a, tonic)} → {chordName(p.b, tonic)}
          </button>
        ))}
        <button onClick={() => setReverse((v) => !v)} aria-pressed={reverse}>
          Invertir dirección
        </button>
      </div>
      <p>
        Explora movimientos cercanos por clase de altura; el registro se elige en el instrumento. Son
        posibilidades melódicas, no voces simultáneas obligatorias.
      </p>
      <div className="resolution-header">
        <strong>{chordName(from, tonic)}</strong>
        <span>Distancia</span>
        <strong>{chordName(to, tonic)}</strong>
      </div>
      {options.slice(0, expanded ? options.length : 4).map((r, i) => (
        <div className="resolution-row" key={r.fromDegree + ":" + r.toDegree + ":" + i}>
          <div className="diagram-note">
            <strong>{r.from}</strong>
            <small>{r.fromDegree}</small>
          </div>
          <div className="resolution-link">
            <span>{r.distance === 0 ? "Nota común" : (r.distance > 0 ? "+" : "") + r.distance + " st"}</span>
            <span aria-hidden="true">⟷</span>
          </div>
          <div className="diagram-note">
            <strong>{r.to}</strong>
            <small>{r.toDegree}</small>
          </div>
        </div>
      ))}
      <button onClick={() => setExpanded((v) => !v)}>{expanded ? "Mostrar menos" : "Más conexiones"}</button>
    </section>
  );
}

export function RhythmDiagram({ example }: { example: Example }) {
  const beatCount = Math.min(example.beats, example.meter * 2),
    slots = Math.ceil(beatCount * 2);
  return (
    <section className="lesson-diagram">
      <h3>Ritmo y espacio melódico</h3>
      <p>
        Primeros dos compases: el ataque inicia una nota; la prolongación continúa su duración, y el espacio
        libre es silencio.
      </p>
      <div
        className="rhythm-diagram"
        style={{ gridTemplateColumns: "repeat(" + slots + ",minmax(24px,1fr))" }}
      >
        {Array.from({ length: slots }, (_, i) => {
          const beat = i * 0.5,
            attack = example.attacks.some((a) => a.beat >= beat && a.beat < beat + 0.5),
            held = example.attacks.some((a) => a.beat < beat && a.beat + a.duration > beat);
          return (
            <div
              className={(i % 2 === 0 ? "pulse " : "") + (attack ? "attack" : held ? "held" : "rest")}
              key={i}
              title={attack ? "Ataque" : held ? "Prolongación" : "Silencio"}
            >
              <small>{i % 2 === 0 ? (Math.floor(beat) % example.meter) + 1 : "&"}</small>
              <span>{attack ? "●" : held ? "―" : "·"}</span>
            </div>
          );
        })}
      </div>
      <p className="hint">
        ● ataque · ― prolongación · · silencio. La rejilla agrupa eventos por corcheas; no sustituye la
        notación exacta.
      </p>
    </section>
  );
}

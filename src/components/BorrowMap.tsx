import { useState } from "react";
import { explainLoan, homes, isOwn, loans, parallel, sources, type Home } from "../borrowing";
import { formulas } from "../harmonic-map";
import { noteName } from "../music";
import { openReference } from "../reference";
import { tuning } from "../session";
import { pc } from "../theory";
import { compVoicings } from "../voicing";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

const voiced = (chords: { root: number; intervals: number[] }[]) =>
  compVoicings(chords).map((v, i) => [40 + pc(chords[i].root - 40), ...v]);

const modeLabel = (mode: string) =>
  mode === "Eólico" ? "menor natural (eólico)" : mode === "Jónico" ? "mayor" : mode.toLowerCase();

/** Where borrowed chords come from, what they change, how they are used and what to play over them. */
export function BorrowMap({
  root,
  onRoot,
  unit,
  onStudy,
}: {
  root: number;
  onRoot?: (n: number) => void;
  /** Study on screen: its chord is the first one shown. */
  unit?: number;
  onStudy?: (unit: number) => void;
}) {
  const sound = useChordSound();
  const first = loans.find((l) => l.unit === unit) ?? loans[0];
  const [id, setId] = useState(first.id),
    [over, setOver] = useState(0);
  const loan = loans.find((l) => l.id === id)!;
  const home = loan.home;
  const list = loans.filter((l) => l.home === home);
  const choose = (next: string) => {
    setId(next);
    setOver(0);
  };
  const setHome = (h: Home) => h !== home && choose(loans.find((l) => l.home === h)!.id);
  const { own, other } = parallel(root, home, loan.from);
  const e = explainLoan(loan, root);
  const scale = e.scales[Math.min(over, e.scales.length - 1)];
  const [strum] = voiced([{ root: e.root, intervals: formulas[loan.quality] }]);
  const row = (scaleRow: typeof own, label: string, against?: typeof own) => (
    <div>
      <small>{label}</small>
      <ol>
        {scaleRow.notes.map((n, i) => (
          <li
            key={i}
            data-tonic={i === 0 || undefined}
            data-color={(against && against.scale.notes[i] !== scaleRow.scale.notes[i]) || undefined}
          >
            <button onClick={() => sound([48 + root + scaleRow.scale.notes[i]])}>
              <strong>{n}</strong>
              <small>{scaleRow.formula[i]}</small>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div className="reference-body borrow-map">
      <div className="controls">
        {onRoot && (
          <label>
            Tónica
            <select value={root} onChange={(x) => onRoot(+x.target.value)}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  {noteName(i)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="reference-tabs" role="group" aria-label="Tonalidad de casa">
          {(Object.keys(homes) as Home[]).map((h) => (
            <button key={h} aria-pressed={home === h} onClick={() => setHome(h)}>
              Estoy en {own.notes[0]} {homes[h].label}
            </button>
          ))}
        </div>
      </div>
      <h3>Elige un acorde prestado</h3>
      <div className="sibling-modes">
        {list.map((l) => (
          <button key={l.id} aria-pressed={l.id === id} onClick={() => choose(l.id)}>
            <small>{l.degree}</small>
            <strong>{explainLoan(l, root).name}</strong>
          </button>
        ))}
      </div>
      <p className="origin-sentence">
        {e.name} viene de {own.notes[0]} {modeLabel(loan.from)}.
      </p>
      <p>La tónica no cambia. Las notas marcadas son las que no existen en casa.</p>
      <div className="origin-rows">
        {row(own, "Casa: " + own.notes[0] + " " + homes[home].label)}
        {row(other, "Modo paralelo: " + own.notes[0] + " " + modeLabel(loan.from), own)}
      </div>
      <dl className="origin-facts">
        <div>
          <dt>Sus notas</dt>
          <dd>{e.notes.join(" · ")}</dd>
        </div>
        <div>
          <dt>Lo que cambia</dt>
          <dd>{e.changed.map((c) => c.from + " pasa a " + c.to).join(", ")}</dd>
        </div>
        <div>
          <dt>Cómo se usa</dt>
          <dd>{loan.use}</dd>
        </div>
      </dl>
      <div className="controls borrow-sounds">
        <button onClick={() => sound(strum)}>Oír {e.name}</button>
        <button
          onClick={() =>
            sound(voiced(e.context.map((c) => ({ root: c.root, intervals: formulas[c.quality] }))))
          }
        >
          Oír en contexto: {e.context.map((c) => c.name).join(" – ")}
        </button>
        {onStudy && loan.unit !== unit && (
          <button className="link" onClick={() => onStudy(loan.unit)}>
            Ir a su estudio
          </button>
        )}
      </div>
      <h3>Con qué escala tocar sobre {e.name}</h3>
      <div className="reference-tabs" role="group" aria-label="Escala sobre el acorde">
        {e.scales.map((s, i) => (
          <button key={s.name} aria-pressed={s === scale} onClick={() => setOver(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <p>
        {scale.why}{" "}
        <button
          className="link"
          onClick={() => openReference({ tab: "scales", scale: scale.id, root: e.root })}
        >
          Ver esta escala
        </button>
      </p>
      <p className="muted">
        En el mástil, {scale.notes.join(" · ")}. La nota marcada es la que sale de casa: pasa por ella.
      </p>
      <Fretboard
        start={0}
        end={12}
        tuning={tuning}
        root={e.root}
        notes={new Set(scale.pitches)}
        names={new Map(scale.pitches.map((n, i) => [n, scale.notes[i]]))}
        target={e.changed[0]?.pitch}
        active={[]}
        onNote={(n) => sound([n])}
      />
      <details className="concept">
        <summary>Todos los acordes de los modos paralelos</summary>
        <p>
          Cada fila armoniza otro modo de {own.notes[0]}. Los acordes atenuados ya son de casa; los demás
          puedes tomarlos prestados.
        </p>
        <div className="borrow-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Modo</th>
                {["1", "2", "3", "4", "5", "6", "7"].map((d) => (
                  <th key={d} scope="col">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sources[home].map((mode) => {
                const p = parallel(root, home, mode);
                const ownChords = parallel(root, home, homes[home].scale).chords;
                return (
                  <tr key={mode}>
                    <th scope="row">{mode === "Eólico" ? "Menor natural" : mode}</th>
                    {p.chords.map((c) => (
                      <td key={c.index}>
                        <button
                          data-own={isOwn(c, ownChords) || undefined}
                          aria-label={
                            "Oír " + c.name + (isOwn(c, ownChords) ? ", acorde de casa" : ", prestado")
                          }
                          onClick={() => sound(voiced([{ root: c.root, intervals: c.intervals }])[0])}
                        >
                          {c.name}
                        </button>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

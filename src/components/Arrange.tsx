import { useState } from "react";
import { approach, approaches, insertApproach, varyMelody, type Approach } from "../arrangement";
import { chordName, inferHarmony } from "../harmonic-map";
import { realize, tunes, tuneExample } from "../guided-material";
import { readLibrary, type Material } from "../session";
import { groupPieces } from "../pieces-of-library";
import { Instrument } from "./Instrument";
import { scoreMeasures, measureIndex } from "./score-measures";

type Props = { initial?: Material | null; onSave: (m: Material) => void; onJam: (m: Material) => void };
export function Arrange({ initial, onSave, onJam }: Props) {
  const [library] = useState(readLibrary);
  const grouped = groupPieces(library),
    pieces = grouped.filter((p) => p.tracks.length > 1),
    single = grouped.filter((p) => p.tracks.length === 1).map((p) => p.tracks[0].material);
  const [source, setSource] = useState(initial ? "initial" : "song:0");
  const [history, setHistory] = useState(() => [initial ?? realize(tuneExample(tunes[0]), 0, 12)]);
  const [target, setTarget] = useState(1);
  const [error, setError] = useState("");
  const m = history.at(-1)!;
  const harmony = m.harmony ?? inferHarmony(m.score);
  const measures = scoreMeasures(m.score);
  function change(fn: () => Material, key?: string) {
    try {
      const next = fn();
      if (key) {
        setSource(key);
        setHistory([next]);
      } else setHistory([...history, next]);
      setTarget(key ? 1 : target);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  return (
    <section className="music-lab">
      <h2>Melodía y armonía</h2>
      <div className="controls">
        <label>
          Material{" "}
          <select
            value={source}
            onChange={(e) => {
              const v = e.target.value,
                i = Number(v.split(":")[1]);
              change(
                () =>
                  v === "initial"
                    ? initial!
                    : v.startsWith("song:")
                      ? realize(tuneExample(tunes[i]), 0, 12)
                      : library[i],
                v,
              );
            }}
          >
            {initial && <option value="initial">{initial.title}</option>}
            <optgroup label="Repertorio">
              {tunes.map((t, i) => (
                <option key={i} value={"song:" + i}>
                  {t.title}
                </option>
              ))}
            </optgroup>
            {!!single.length && (
              <optgroup label="Mi biblioteca">
                {single.map((t) => (
                  <option key={t.id} value={"library:" + library.indexOf(t)}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            )}
            {/* A Guitar Pro file with several tracks is one piece: its tracks are chosen inside it. */}
            {pieces.map((p) => (
              <optgroup key={p.id} label={p.title}>
                {p.tracks.map((t) => (
                  <option key={t.material.id} value={"library:" + library.indexOf(t.material)}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <button
          disabled={history.length < 2}
          onClick={() => {
            setHistory(history.slice(0, -1));
            setTarget(1);
            setError("");
          }}
        >
          Deshacer
        </button>
        <button
          disabled={history.length < 2}
          onClick={() => {
            setHistory([history[0]]);
            setTarget(1);
            setError("");
          }}
        >
          Restaurar original
        </button>
      </div>
      <p>
        Trabaja sobre la voz superior. Añade aproximaciones cromáticas de corchea o prolonga las notas
        principales para reducir los ataques.
      </p>
      <div className="controls">
        <button onClick={() => change(() => varyMelody(m, true))}>Enriquecer melodía</button>
        <button onClick={() => change(() => varyMelody(m, false))}>Simplificar melodía</button>
      </div>
      {harmony.length > 1 ? (
        <details className="region-settings" open>
          <summary>Acordes de paso</summary>
          <label>
            Destino{" "}
            <select value={target} onChange={(e) => setTarget(+e.target.value)}>
              {harmony.slice(1).map((h, i) => (
                <option key={i} value={i + 1}>
                  Compás {measureIndex(measures, h.start) + 1} · {chordName(harmony[i])} → {chordName(h)}
                </option>
              ))}
            </select>
          </label>
          <p>
            Inserta hasta un pulso de acompañamiento antes del destino. La melodía se conserva. Escucha las
            tensiones que produce el cambio.
          </p>
          {(Object.keys(approaches) as Approach[]).map((k) => {
            const a = approach(harmony[target], k, m.root);
            return (
              <div key={k} className="controls">
                <button onClick={() => change(() => insertApproach(m, target, k))}>{a.name}</button>
                <span>{a.description}</span>
              </div>
            );
          })}
        </details>
      ) : (
        <p>Para insertar un acorde de paso, elige material con al menos dos acordes.</p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="controls">
        <button onClick={() => onSave(m)}>Guardar variante</button>
        <button onClick={() => onJam(m)}>Abrir en FretJam</button>
        <span role="status">
          {m.score.events.length} notas · {harmony.length} acordes · {history.length - 1}{" "}
          {history.length === 2 ? "cambio" : "cambios"}
        </span>
      </div>
      <Instrument key={m.id} material={m} demonstrate panelKey="arrange" />
    </section>
  );
}

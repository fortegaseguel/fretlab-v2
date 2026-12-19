import { useMemo, useState } from "react";
import {
  chordShapes,
  connect,
  dispositions,
  scaleChords,
  shapesMaterial,
  sonorities,
  stringSet,
  type Shape,
} from "../chord-library";
import { fretValid, usePreference } from "../preferences";
import { scaleOrigin } from "../scale-lore";
import type { Material } from "../session";
import { bassUse, roleNames, scaleUses } from "../chord-functions";
import { ChordDiagram } from "./ChordDiagram";
import { ChordUses } from "./ChordUses";
import { Instrument } from "./Instrument";
import { KeySelect } from "./KeySelect";
import { RegionBar } from "./RegionBar";
import { useChordSound } from "./useChordSound";

const inversionNames = ["Fundamental", "Tercera", "Quinta", "Séptima"];
const bassName = (label: string) =>
  ({ "1": "fundamental", "3": "tercera", "5": "quinta", "7": "séptima", "9": "novena" })[
    label.replace(/[♭♯]/g, "")
  ] ?? "grado " + label;

/** Chords of any scale, in any sonority and disposition, with the shapes that a hand can hold. */
export function ChordLibrary({
  root,
  onRoot,
  scale,
  onScale,
  onSave,
  onJam,
  onScaleInfo,
}: {
  root: number;
  onRoot: (n: number) => void;
  scale: string;
  onScale: (id: string) => void;
  onSave?: (m: Material) => void;
  onJam?: (m: Material) => void;
  onScaleInfo?: () => void;
}) {
  const sound = useChordSound();
  const [sonorityId, setSonority] = usePreference("library.sonority", "seventh"),
    [dispositionId, setDisposition] = usePreference("library.disposition", "drop2"),
    [strings, setStrings] = usePreference("library.strings", "all"),
    [min, setMin] = usePreference<number>("library.min", 0, fretValid),
    [max, setMax] = usePreference<number>("library.max", 12, fretValid),
    [chosen, setChosen] = useState(0);
  const [practice, setPractice] = useState<Material | null>(null);
  const sonority = sonorities.find((s) => s.id === sonorityId) ?? sonorities[1];
  const options = dispositions(sonority.steps.length);
  const disposition = options.find((d) => d.id === dispositionId) ?? options[0];
  const origin = scaleOrigin(root, scale);
  const chords = useMemo(
    () => scaleChords(root, origin.scale.notes, sonority),
    [root, origin.scale.notes, sonority],
  );
  const shapes = useMemo(
    () => chords.map((c) => chordShapes(c, disposition.drops, min, max)),
    [chords, disposition, min, max],
  );
  const sets = useMemo(() => {
    const count = new Map<string, number>();
    shapes.flat().forEach((s) => count.set(stringSet(s), (count.get(stringSet(s)) ?? 0) + 1));
    return [...count.keys()].sort().reverse();
  }, [shapes]);
  const set = sets.includes(strings) ? strings : "all";
  const visible = shapes.map((list) => list.filter((s) => set === "all" || stringSet(s) === set));
  // One shape per degree, chosen so that the hand travels as little as possible.
  const route = useMemo(() => {
    const full = visible.map((l, i) => (l.length ? l : shapes[i]));
    return full.every((l) => l.length) ? connect([...full, full[0]]) : [];
  }, [shapes, set]);
  const chord = chords[Math.min(chosen, chords.length - 1)];
  const uses = scaleUses(root, origin.scale.id, chords, sonority);
  const groups = new Map<number, Shape[]>();
  for (const s of visible[chord.index]) groups.set(s.bass, [...(groups.get(s.bass) ?? []), s]);
  const reset = () => setPractice(null);
  return (
    <div className="chord-library">
      <div className="controls">
        <KeySelect
          root={root}
          scale={scale}
          onRoot={(n) => {
            onRoot(n);
            reset();
          }}
          onScale={(id) => {
            onScale(id);
            reset();
          }}
        />
        <label>
          Sonoridad
          <select
            value={sonority.id}
            onChange={(e) => {
              setSonority(e.target.value);
              reset();
            }}
          >
            {sonorities.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Disposición
          <select
            value={disposition.id}
            onChange={(e) => {
              setDisposition(e.target.value);
              reset();
            }}
          >
            {options.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Cuerdas
          <select
            value={set}
            onChange={(e) => {
              setStrings(e.target.value);
              reset();
            }}
          >
            <option value="all">Todos los grupos</option>
            {sets.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {sonority.about} {disposition.about}{" "}
        {!origin.own && (
          <>
            {origin.sentence}{" "}
            {onScaleInfo && (
              <button className="link" onClick={onScaleInfo}>
                De dónde viene
              </button>
            )}
          </>
        )}
      </p>
      <RegionBar
        min={min}
        max={max}
        onChange={(a, b) => {
          setMin(a);
          setMax(b);
          reset();
        }}
      />
      <h3>Los acordes de la escala</h3>
      <p>Cada forma está elegida para que la mano se mueva lo menos posible hasta la siguiente.</p>
      <div className="chord-row">
        {chords.map((c, i) => {
          const shape = route[i] ?? visible[i][0];
          return (
            <button
              key={i}
              aria-pressed={chord.index === i}
              onClick={() => {
                setChosen(i);
                if (shape) sound(shape.positions.map((p) => p.midi));
              }}
            >
              <small>{c.degree}</small>
              <strong>{c.name}</strong>
              <b data-role={uses[i].role}>{roleNames[uses[i].role]}</b>
              {shape ? <ChordDiagram shape={shape} name={c.name} /> : <em>No cabe en esta región</em>}
              <span>{c.notes.join(" ")}</span>
            </button>
          );
        })}
      </div>
      <ChordUses
        chord={chord}
        use={uses[chord.index]}
        sonority={sonority}
        scale={origin.scale.notes.map((n) => (n + root) % 12)}
        onPlay={sound}
      />
      <div className="controls">
        <button
          className="primary"
          disabled={!route.length}
          onClick={() =>
            setPractice(
              shapesMaterial(
                sonority.label + " de " + origin.notes[0] + " " + origin.scale.name.toLowerCase(),
                root,
                route.map((shape, i) => ({ shape, chord: chords[i % chords.length] })),
              ),
            )
          }
        >
          Practicar la escala armonizada
        </button>
        <button
          disabled={!visible[chord.index].length}
          onClick={() =>
            setPractice(
              shapesMaterial(
                chord.name + " · todas las inversiones",
                chord.root,
                visible[chord.index].slice(0, 12).map((shape) => ({ shape, chord })),
              ),
            )
          }
        >
          Practicar {chord.name} en todas sus formas
        </button>
      </div>
      <h3>
        {chord.name} por el mástil <small>{chord.notes.join(" · ")}</small>
      </h3>
      {!groups.size && (
        <p role="status">
          Ninguna forma de {chord.name} cabe entre los trastes {min} y {max} con esta disposición. Prueba otro
          grupo de cuerdas o amplía la región.
        </p>
      )}
      {[...groups]
        .sort((a, b) => a[0] - b[0])
        .map(([bass, list]) => (
          <section className="chord-group" key={bass}>
            <h4>
              Con la {bassName(chord.labels[bass])} en el bajo{" "}
              <small>{inversionNames[bass] && bass ? bass + "ª inversión" : "Posición fundamental"}</small>
            </h4>
            <p>{bassUse(chord.labels[bass])}</p>
            <div className="chord-row small">
              {list.map((s) => (
                <button key={s.id} onClick={() => sound(s.positions.map((p) => p.midi))}>
                  <ChordDiagram shape={s} name={chord.name} />
                  <span>Cuerdas {stringSet(s)}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      {practice && (
        <section aria-label="Práctica de los acordes">
          <h3>{practice.title}</h3>
          <Instrument key={practice.id} material={practice} compact focus="practice" panelKey="library" />
          {(onSave || onJam) && (
            <div className="controls">
              {onSave && <button onClick={() => onSave(practice)}>Guardar</button>}
              {onJam && <button onClick={() => onJam(practice)}>Practicar en FretJam</button>}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

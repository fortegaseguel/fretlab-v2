import { useMemo, useState } from "react";
import { chordShapes, stringSet } from "../chord-library";
import { spellIn } from "../harmonic-map";
import {
  arpeggio,
  enclose,
  inPosition,
  lineMaterial,
  positionScales,
  scaleTetrads,
  type PositionScale,
} from "../position";
import { usePreference } from "../preferences";
import { tuning, type Material } from "../session";
import { pc } from "../theory";
import { ChordDiagram } from "./ChordDiagram";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

const views = [
  ["chords", "Siete tétradas"],
  ["arpeggio", "Arpegio en posición"],
] as const;
const voicings: { id: string; label: string; drops: number[]; shell: boolean }[] = [
  { id: "drop2", label: "Drop 2", drops: [2], shell: false },
  { id: "drop3", label: "Drop 3", drops: [3], shell: false },
  { id: "shell", label: "Shell 1–7–3", drops: [2], shell: true },
  { id: "shell-close", label: "Shell 1–3–7", drops: [], shell: true },
];
const romans = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** The seven chords of a scale without leaving one place of the neck, and the whole arpeggio of each. */
export function PositionTool({
  root,
  min,
  max,
  onMaterial,
}: {
  root: number;
  min: number;
  max: number;
  onMaterial: (m: Material) => void;
}) {
  const sound = useChordSound();
  const [view, setView] = usePreference<(typeof views)[number][0]>("position.view", "chords"),
    [scaleId, setScale] = usePreference<PositionScale>("position.scale", "major"),
    [voicingId, setVoicing] = usePreference<string>("position.voicing", "drop2"),
    [strings, setStrings] = usePreference("position.strings", "4–3–2–1"),
    [degree, setDegree] = useState(0),
    [enclosed, setEnclosed] = usePreference("position.enclose", false);
  const scale = positionScales.find((s) => s.id === scaleId) ?? positionScales[0];
  const voicing = voicings.find((v) => v.id === voicingId) ?? voicings[0];
  const tetrads = useMemo(() => scaleTetrads(root, scale.notes, voicing.shell), [root, scale, voicing]);
  const sets = useMemo(
    () => [...new Set(chordShapes(tetrads[0], voicing.drops, 0, 17, 5).map(stringSet))].sort(),
    [tetrads, voicing],
  );
  const set = sets.includes(strings) ? strings : sets[0];
  const route = useMemo(
    () => inPosition(tetrads, set, voicing.drops, min, max),
    [tetrads, set, voicing, min, max],
  );
  const full = scaleTetrads(root, scale.notes)[degree];
  const notes = arpeggio(full, tuning, min, max);
  const scalePcs = scale.notes.map((n) => pc(root + n));
  const line = enclosed ? enclose(notes, scalePcs, tuning, min, max) : notes;
  const current = route[degree];
  const wide = max - min > 6;
  const shown = view === "chords" ? (current?.chord ?? full) : full;
  const names = new Map(
    shown.intervals.map((n, i) => [
      pc(shown.root + n),
      spellIn(pc(shown.root + n), root) + " · " + shown.labels[i],
    ]),
  );
  return (
    <div className="caged-tool position-tool">
      <h2>Tétradas y arpegios en una posición</h2>
      <div className="reference-tabs" role="group" aria-label="Qué trabajar">
        {views.map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls">
        <label>
          Escala
          <select value={scale.id} onChange={(e) => setScale(e.target.value as PositionScale)}>
            {positionScales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {view === "chords" && (
          <>
            <label>
              Disposición
              <select value={voicing.id} onChange={(e) => setVoicing(e.target.value)}>
                {voicings.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Cuerdas
              <select value={set} onChange={(e) => setStrings(e.target.value)}>
                {sets.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        {view === "arpeggio" && (
          <label className="check">
            <input type="checkbox" checked={enclosed} onChange={(e) => setEnclosed(e.target.checked)} />{" "}
            Rodear cada nota
          </label>
        )}
      </div>
      {view === "arpeggio" && (
        <div className="reference-tabs degree-tabs" role="group" aria-label="Acorde">
          {tetrads.map((t, i) => (
            <button key={i} aria-pressed={degree === i} onClick={() => setDegree(i)}>
              <small>{romans[i]}</small> {scaleTetrads(root, scale.notes)[i].name}
            </button>
          ))}
        </div>
      )}
      <p>
        {view === "chords"
          ? voicing.shell
            ? "Solo la fundamental, la tercera y la séptima: lo que dice qué acorde es. Sin la quinta, la mano tiene más sitio y los siete acordes caben en la misma zona."
            : "Los siete acordes de la escala sin mover la mano de sitio. Pasa de uno al siguiente y mira qué notas se quedan: casi siempre se mueven todas un solo paso, porque cada acorde está una tercera por encima de una nota de la escala."
          : enclosed
            ? "Antes de cada nota del acorde, la nota de la escala que está encima y la que está medio tono debajo. El arpegio deja de ser un ejercicio y empieza a sonar a frase."
            : "Todas las notas del acorde entre los trastes " +
              min +
              " y " +
              max +
              ", de la más grave a la más aguda. Un dedo por traste: el índice en el primero. Sube y baja sin mirar el mástil."}
        {wide && " Para una posición, deja la región en cuatro o cinco trastes."}
      </p>
      {view === "chords" && (
        <div className="chord-row strip">
          {route.map((st, i) => (
            <button
              key={i}
              aria-pressed={degree === i}
              onClick={() => {
                setDegree(i);
                sound(st.shape.positions.map((p) => p.midi));
              }}
            >
              <strong>
                <small>{romans[i]}</small> {st.chord.name}
              </strong>
              <ChordDiagram shape={st.shape} name={st.chord.name} />
              {i > 0 && (
                <small>
                  {st.held ? st.held + (st.held === 1 ? " se queda" : " se quedan") : "Todas se mueven"}
                  {st.moves.length > 0 &&
                    " · " +
                      st.moves
                        .map(
                          (m) =>
                            (m.semitones > 0 ? "↑" : "↓") +
                            (Math.abs(m.semitones) === 1
                              ? "½"
                              : Math.abs(m.semitones) === 2
                                ? "1"
                                : Math.abs(m.semitones)),
                        )
                        .join(" ")}
                </small>
              )}
            </button>
          ))}
        </div>
      )}
      <Fretboard
        start={min}
        end={max}
        tuning={tuning}
        root={shown.root}
        notes={
          new Set(view === "arpeggio" && enclosed ? scalePcs : shown.intervals.map((n) => pc(shown.root + n)))
        }
        names={names}
        chosenPositions={
          view === "chords"
            ? (current?.shape.positions ?? []).map((p) => ({ string: 6 - p.string, fret: p.fret }))
            : notes.map((n) => ({ string: n.string, fret: n.fret }))
        }
        active={[]}
        onNote={(midi) => sound([midi])}
      />
      <div className="controls">
        {view === "arpeggio" ? (
          <>
            <button
              onClick={() =>
                sound(
                  [...line, ...line.slice(0, -1).reverse()].map((n) => n.midi),
                  "line",
                )
              }
            >
              Oír el arpegio
            </button>
            <button
              className="primary"
              disabled={!notes.length}
              onClick={() =>
                onMaterial(
                  lineMaterial(
                    full.name + " en posición · trastes " + min + "–" + max + (enclosed ? " · rodeado" : ""),
                    root,
                    [{ chord: full, notes: [...line, ...line.slice(0, -1).reverse()] }],
                    tuning,
                  ),
                )
              }
            >
              Practicar con la banda
            </button>
          </>
        ) : (
          <>
            <button onClick={() => sound(route.map((st) => st.shape.positions.map((p) => p.midi)))}>
              Oír los siete
            </button>
            <button
              className="primary"
              disabled={!route.length}
              onClick={() =>
                onMaterial(
                  lineMaterial(
                    "Siete tétradas de " + spellIn(root, root) + " " + scale.label.toLowerCase(),
                    root,
                    route.map((st) => {
                      const full = scaleTetrads(root, scale.notes)[st.chord.degree];
                      return { chord: full, notes: arpeggio(full, tuning, min, max).slice(0, 8) };
                    }),
                    tuning,
                  ),
                )
              }
            >
              Arpegiar los siete con la banda
            </button>
          </>
        )}
      </div>
    </div>
  );
}

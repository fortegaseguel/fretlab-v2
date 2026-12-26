import { useState } from "react";
import {
  degreesOf,
  dominantKind,
  explainLink,
  fifthChain,
  pathToTonic,
  plagal,
  rootFrets,
  secondaryDominant,
  thirdRelatives,
  type Degree,
} from "../pedagogy/degrees";
import { roleHints } from "../chord-functions";
import { formulas, spellIn } from "../harmonic-map";
import { tuning } from "../session";
import { pc } from "../theory";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

const keyNames = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const thirdChain = [0, 2, 4, 6, 1, 3, 5];
const toneNames = ["1", "3", "5", "7"];
const voice = (root: number, notes: number[]) => {
  const bass = 48 + pc(root);
  return [bass - (bass > 52 ? 12 : 0), ...notes.slice(1).map((n) => 60 + pc(n - 60))].sort((a, b) => a - b);
};

/**
 * The degrees of a key as relations: by fifths (IV–I–V–II–VI–III–VII), by thirds, the way home, the
 * secondary dominant of each one and its notes on the neck. It keeps apart the interval between roots,
 * the function of the chord and whether it is a real dominant or only a fifth above.
 */
export function DegreeMap({
  tonic,
  onTonic,
  initial = 4,
}: {
  tonic: number;
  onTonic?: (n: number) => void;
  initial?: number;
}) {
  const [view, setView] = useState<"fifths" | "thirds">("fifths");
  const [selected, setSelected] = useState(initial);
  const sound = useChordSound();
  const all = degreesOf(tonic);
  const d = all[selected];
  const path = pathToTonic(selected);
  const secondary = secondaryDominant(selected, tonic);
  const relatives = thirdRelatives(selected, tonic);
  const nextHome = path.length > 1 ? all[path[1]] : undefined;
  const link = nextHome && explainLink(d, nextHome);
  const order = view === "fifths" ? fifthChain : thirdChain;
  const frets = rootFrets(d.root);
  const chip = (x: Degree) => (
    <button
      key={x.index}
      className={"degree-chip family-" + x.family + (x.index === selected ? " selected" : "")}
      aria-pressed={x.index === selected}
      onClick={() => setSelected(x.index)}
      title={x.familyName}
    >
      <strong>{x.numeral}</strong>
      <span>{x.chord}</span>
    </button>
  );
  return (
    <section className="degree-map" aria-label="Relaciones entre grados">
      <div className="degree-map-bar">
        <label>
          Tonalidad{" "}
          <select value={tonic} onChange={(e) => onTonic?.(Number(e.target.value))} disabled={!onTonic}>
            {keyNames.map((n, i) => (
              <option key={n} value={i}>
                {n} mayor
              </option>
            ))}
          </select>
        </label>
        <div className="reference-tabs" role="group" aria-label="Relación">
          <button aria-pressed={view === "fifths"} onClick={() => setView("fifths")}>
            Por quintas
          </button>
          <button aria-pressed={view === "thirds"} onClick={() => setView("thirds")}>
            Por terceras
          </button>
        </div>
      </div>
      <div
        className="degree-chain"
        role="group"
        aria-label={view === "fifths" ? "Cadena de quintas" : "Cadena de terceras"}
      >
        {order.map((i, k) => (
          <span key={i} className="degree-link-wrap">
            {k > 0 && (
              <span className="degree-link" aria-hidden="true">
                {view === "fifths" ? "5J →" : "3 →"}
              </span>
            )}
            {chip(all[i])}
          </span>
        ))}
      </div>
      <p className="muted degree-legend">
        {view === "fifths" ? (
          <>
            Hacia la derecha, cada fundamental sube una quinta justa. Hacia la izquierda baja, que es lo que
            suena a llegar. Entre el VII y el IV la quinta es <em>disminuida</em> (
            {spellIn(all[6].root, tonic)}–{spellIn(all[3].root, tonic)}): es la excepción de la escala. Y el I
            baja una quinta hasta el IV.
          </>
        ) : (
          <>
            Cada acorde está una tercera por encima del anterior y comparte dos notas con él. Por eso los
            vecinos pueden sustituirse: el vi y el iii por el I, el ii por el IV, el vii por el V.
          </>
        )}
      </p>
      <div className="degree-detail">
        <div>
          <h3>
            {d.numeral} · {d.chord}
          </h3>
          <p>
            <span className={"pill family-" + d.family}>{d.familyName}</span> {roleHints[d.family]}.
          </p>
          <dl className="lesson-facts">
            <dt>Notas</dt>
            <dd>{d.notes.map((n, i) => spellIn(n, tonic) + " (" + toneNames[i] + ")").join(" · ")}</dd>
            <dt>Escala</dt>
            <dd>
              {spellIn(d.root, tonic)} {d.mode.toLowerCase()}: las notas de {keyNames[tonic]} mayor desde el{" "}
              {d.numeral}.
            </dd>
            <dt>Camino a casa</dt>
            <dd>
              {path.map((p) => all[p].numeral).join(" → ")}
              {plagal(selected) && " · o directo al I, una quinta arriba: la cadencia plagal"}
              {link && (
                <span className="muted">
                  {" "}
                  Primer paso: {link.interval}. {link.role}
                </span>
              )}
            </dd>
            <dt>Sustitutos por terceras</dt>
            <dd>
              {relatives
                .map(
                  (r) =>
                    r.degree.numeral + " (" + r.degree.chord + ", " + r.shared.length + " notas comunes)",
                )
                .join(" · ")}
            </dd>
            {secondary && (
              <>
                <dt>Su dominante</dt>
                <dd>
                  {secondary.name} es el {secondary.numeral}: trae{" "}
                  {secondary.outside.join(" y ") || "ninguna nota de fuera"}.{" "}
                  {dominantKind(secondary, d.root) === "real" &&
                    "Tiene sensible y séptima: resuelve en " + d.chord + "."}
                  {secondary.replaces && (
                    <span className="muted">
                      {" "}
                      Ocupa el sitio del {secondary.replaces.numeral}, con la misma fundamental.
                    </span>
                  )}
                </dd>
              </>
            )}
            <dt>Fundamental en el mástil</dt>
            <dd>
              6.ª cuerda, traste {frets.sixth} · 5.ª cuerda, traste {frets.fifth}
            </dd>
          </dl>
          <div className="controls">
            <button
              onClick={() =>
                sound(
                  voice(
                    d.root,
                    formulas[d.quality].map((n) => d.root + n),
                  ),
                )
              }
            >
              <span aria-hidden="true">▶</span> {d.chord}
            </button>
            {path.length > 1 && (
              <button
                onClick={() =>
                  sound(
                    path.map((p) =>
                      voice(
                        all[p].root,
                        formulas[all[p].quality].map((n) => all[p].root + n),
                      ),
                    ),
                  )
                }
              >
                <span aria-hidden="true">▶</span> Camino a casa
              </button>
            )}
            {secondary && (
              <button
                onClick={() =>
                  sound([
                    voice(
                      secondary.root,
                      formulas["7"].map((n) => secondary.root + n),
                    ),
                    voice(
                      d.root,
                      formulas[d.quality].map((n) => d.root + n),
                    ),
                  ])
                }
              >
                <span aria-hidden="true">▶</span> {secondary.name} → {d.chord}
              </button>
            )}
          </div>
        </div>
        <Fretboard
          start={0}
          end={12}
          tuning={tuning}
          root={d.root}
          notes={new Set(d.notes)}
          names={new Map(d.notes.map((n, i) => [n, spellIn(n, tonic) + " · " + toneNames[i]]))}
          target={d.notes[1]}
          active={[]}
          onNote={(midi) => sound([midi])}
        />
      </div>
    </section>
  );
}

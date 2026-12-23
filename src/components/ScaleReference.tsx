import { scaleChords, sonorities } from "../chord-library";
import { scaleOrigin } from "../scale-lore";
import { tuning } from "../session";
import { noteName } from "../music";
import { usePreference } from "../preferences";
import { BluesScales } from "./BluesScales";
import { Fretboard } from "./Fretboard";
import { KeySelect } from "./KeySelect";
import { useChordSound } from "./useChordSound";
import { TryLesson } from "./TryLesson";
import { scaleLessons } from "../lesson-finder";

/** Where a scale comes from, what gives it its colour and which chords it contains. */
export function ScaleReference({
  root,
  onRoot,
  onKey = onRoot,
  scale,
  onScale,
  onChords,
}: {
  root: number;
  onRoot: (n: number) => void;
  /** Choosing the key on purpose, not by visiting a sibling mode. */
  onKey?: (n: number) => void;
  scale: string;
  onScale: (id: string) => void;
  onChords?: () => void;
}) {
  const sound = useChordSound();
  const [kind, setKind] = usePreference<"seven" | "blues">("scales.kind", "seven");
  const kinds = (
    <div className="reference-tabs" role="group" aria-label="Tipo de escala">
      <button aria-pressed={kind === "seven"} onClick={() => setKind("seven")}>
        Escalas de siete notas
      </button>
      <button aria-pressed={kind === "blues"} onClick={() => setKind("blues")}>
        Pentatónicas y blues
      </button>
    </div>
  );
  if (kind === "blues")
    return (
      <div className="reference-body">
        {kinds}
        <div className="controls">
          <label>
            Tónica
            <select value={root} onChange={(e) => onKey(+e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  {noteName(i)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <BluesScales root={root} />
      </div>
    );
  const o = scaleOrigin(root, scale);
  const chords = scaleChords(root, o.scale.notes, sonorities[1]);
  const colorAt = o.formula.indexOf(o.color);
  return (
    <div className="reference-body">
      {kinds}
      <div className="controls">
        <KeySelect root={root} onRoot={onKey} scale={scale} onScale={onScale} />
        <button
          onClick={() =>
            sound(
              [...o.scale.notes, 12].map((n) => 48 + root + n),
              "line",
            )
          }
        >
          Oír la escala
        </button>
      </div>
      <TryLesson lessons={scaleLessons(o.scale.name)} />
      <p className="origin-sentence">{o.sentence}</p>
      <p>{o.shortcut}</p>
      <div className="origin-rows">
        <div>
          <small>
            {o.notes[0]} {o.scale.name.toLowerCase()}
          </small>
          <ol>
            {o.notes.map((n, i) => (
              <li key={i} data-color={i === colorAt || undefined} data-tonic={i === 0 || undefined}>
                <button onClick={() => sound([48 + root + o.scale.notes[i]])}>
                  <strong>{n}</strong>
                  <small>{o.formula[i]}</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
        {!o.own && (
          <div>
            <small>
              Su escala madre: {o.tonicName} {o.family}
            </small>
            <ol>
              {o.mother.map((n, i) => (
                <li key={i} data-tonic={i === o.position || undefined}>
                  <span>
                    <strong>{n}</strong>
                    <small>{i === o.position ? "aquí" : i + 1}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <dl className="origin-facts">
        <div>
          <dt>Lo que le da color</dt>
          <dd>{colorAt >= 0 ? o.notes[colorAt] + ", grado " + o.color : o.color}</dd>
        </div>
        <div>
          <dt>Acorde que la acompaña</dt>
          <dd>
            {o.chord
              .split(", ")
              .map((c) => o.notes[0] + c)
              .join(", ")}
          </dd>
        </div>
        <div>
          <dt>Cuándo usarla</dt>
          <dd>{o.use}</dd>
        </div>
      </dl>
      <h3>Los siete modos de {o.mother[0] + " " + o.family}</h3>
      <p>Las mismas notas, siete centros. Elige uno para ver en qué cambia.</p>
      <div className="sibling-modes">
        {o.siblings.map((s) => (
          <button
            key={s.id}
            aria-pressed={s.id === scale}
            onClick={() => {
              onRoot(s.root);
              onScale(s.id);
            }}
          >
            <small>{s.degree}</small>
            <strong>
              {s.rootName} {s.name.toLowerCase()}
            </strong>
          </button>
        ))}
      </div>
      <h3>Sus acordes</h3>
      <div className="sibling-modes">
        {chords.map((c) => (
          <button
            key={c.index}
            title={c.notes.join(" · ")}
            onClick={() => sound(c.intervals.map((n) => 48 + c.root + n))}
          >
            <small>{c.degree}</small>
            <strong>{c.name}</strong>
          </button>
        ))}
      </div>
      {onChords && (
        <p>
          <button className="link" onClick={onChords}>
            Ver cómo se tocan en el mástil
          </button>
        </p>
      )}
      <h3>En el mástil</h3>
      <Fretboard
        start={0}
        end={12}
        tuning={tuning}
        root={root}
        notes={new Set(o.scale.notes.map((n) => (n + root) % 12))}
        names={new Map(o.scale.notes.map((n, i) => [(n + root) % 12, o.notes[i]]))}
        target={colorAt >= 0 ? (o.scale.notes[colorAt] + root) % 12 : undefined}
        active={[]}
        onNote={(n) => sound([n])}
      />
    </div>
  );
}

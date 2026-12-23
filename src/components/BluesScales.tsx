import { bluesScaleById, bluesScales } from "../blues-scales";
import { scalePosition } from "../harmony-maps";
import { usePreference } from "../preferences";
import { tuning } from "../session";
import { pc, spell } from "../theory";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";
import { TryLesson } from "./TryLesson";
import { scaleLessons } from "../lesson-finder";

/** Pentatonics and blues scales: their notes, their blue note and one position on the neck. */
export function BluesScales({ root }: { root: number }) {
  const sound = useChordSound();
  const [id, setId] = usePreference("scales.blues", bluesScales[0].id),
    [anchor, setAnchor] = usePreference<0 | 1>("scales.blues-anchor", 0);
  const scale = bluesScaleById(id);
  const names = scale.notes.map((n, i) => spell(root, n, scale.degrees[i]));
  const place = scalePosition(root, scale.notes, tuning, anchor);
  return (
    <div className="blues-scales">
      <div className="reference-tabs" role="group" aria-label="Escala">
        {bluesScales.map((s) => (
          <button key={s.id} aria-pressed={s.id === scale.id} onClick={() => setId(s.id)}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="origin-sentence">{scale.origin}</p>
      <TryLesson lessons={scaleLessons(scale.name)} />
      <div className="origin-rows">
        <div>
          <small>
            {names[0]} {scale.name.toLowerCase()}
          </small>
          <ol>
            {names.map((n, i) => (
              <li key={i} data-color={i === scale.blue || undefined} data-tonic={i === 0 || undefined}>
                <button onClick={() => sound([48 + root + scale.notes[i]])}>
                  <strong>{n}</strong>
                  <small>{scale.degrees[i]}</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <dl className="origin-facts">
        {scale.blue !== undefined && (
          <div>
            <dt>La blue note</dt>
            <dd>
              {names[scale.blue]}, grado {scale.degrees[scale.blue]}
            </dd>
          </div>
        )}
        <div>
          <dt>Acordes</dt>
          <dd>{scale.chords}</dd>
        </div>
        <div>
          <dt>Cuándo usarla</dt>
          <dd>{scale.use}</dd>
        </div>
      </dl>
      <div className="controls">
        <div className="reference-tabs" role="group" aria-label="Posición">
          <button aria-pressed={anchor === 0} onClick={() => setAnchor(0)}>
            Fundamental en la 6.ª
          </button>
          <button aria-pressed={anchor === 1} onClick={() => setAnchor(1)}>
            Fundamental en la 5.ª
          </button>
        </div>
        <button
          onClick={() =>
            sound(
              [...scale.notes, 12].map((n) => 48 + root + n),
              "line",
            )
          }
        >
          Oír la escala
        </button>
        <button
          onClick={() =>
            sound(
              [...place.positions, ...place.positions.slice(0, -1).reverse()].map((p) => p.midi),
              "line",
            )
          }
        >
          Oír la posición
        </button>
      </div>
      <Fretboard
        start={place.min}
        end={place.max}
        tuning={tuning}
        root={pc(root)}
        notes={new Set(scale.notes.map((n) => pc(root + n)))}
        names={new Map(scale.notes.map((n, i) => [pc(root + n), names[i] + " · " + scale.degrees[i]]))}
        target={scale.blue !== undefined ? pc(root + scale.notes[scale.blue]) : undefined}
        chosenPositions={place.positions.map((p) => ({ string: p.string, fret: p.fret }))}
        active={[]}
        onNote={(midi) => sound([midi])}
      />
    </div>
  );
}

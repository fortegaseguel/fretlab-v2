import { useState } from "react";
import { Fretboard } from "./Fretboard";
import { noteName } from "../music";
import { Region } from "./Region";
import { makeMaterial, type Material, tuning } from "../session";
const shapes: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0],
  A: [-1, 0, 2, 2, 2, 0],
  G: [3, 2, 0, 0, 0, 3],
  E: [0, 2, 2, 1, 0, 0],
  D: [-1, -1, 0, 2, 3, 2],
};
const roots: Record<string, number> = { C: 0, A: 9, G: 7, E: 4, D: 2 };
export function Caged({ root, onMaterial }: { root: number; onMaterial: (m: Material) => void }) {
  const [shape, setShape] = useState("E"),
    [octave, setOctave] = useState(false),
    [error, setError] = useState("");
  const shift = ((root - roots[shape] + 12) % 12) + (octave ? 12 : 0);
  const positions = shapes[shape].flatMap((f, string) =>
    f < 0 ? [] : [{ string, fret: f + shift, midi: tuning[string] + f + shift }],
  );
  const start = Math.max(0, shift - 1),
    end = Math.min(24, shift + 5);
  const valid = positions.every((p) => p.fret <= 24);
  function send() {
    if (!valid) return;
    try {
      const notes = positions.map((p) => p.midi);
      const m = makeMaterial(
        noteName(root) + " · CAGED " + shape,
        [notes],
        80,
        root,
        start,
        end,
        "playground",
        1920,
      );
      m.score.events = m.score.events.map((e, i) => ({
        ...e,
        string: positions[i].string,
        fret: positions[i].fret,
      }));
      onMaterial(m);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  return (
    <div className="caged-tool">
      <h2>Sistema CAGED</h2>
      <p>
        Cinco formas transportables para una misma tríada mayor. La raíz permanece, cambia la región y la
        disposición.
      </p>
      <div className="controls">
        {Object.keys(shapes).map((s) => (
          <button className={shape === s ? "selected" : ""} key={s} onClick={() => setShape(s)}>
            {s}
          </button>
        ))}
        <label>
          <input type="checkbox" checked={octave} onChange={(e) => setOctave(e.target.checked)} /> Octava
          superior
        </label>
      </div>
      <p>
        {noteName(root)} mayor · forma {shape} · desplazamiento {shift}
      </p>
      {valid ? (
        <Fretboard
          start={start}
          end={end}
          tuning={tuning}
          notes={new Set(positions.map((p) => p.midi % 12))}
          root={root}
          names={new Map()}
          positions={positions}
          chosenPositions={positions}
          active={[]}
          onNote={() => {}}
        />
      ) : (
        <p>La forma supera el traste 24.</p>
      )}
      <button disabled={!valid} onClick={send}>
        Preparar forma CAGED
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}

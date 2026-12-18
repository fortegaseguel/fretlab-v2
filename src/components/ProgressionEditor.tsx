import { chordName, type HarmonySpan } from "../harmonic-map";
import { editableQualities, hasEdits, type ChordEdit } from "../progression-edit";
import { noteName } from "../music";
import { pc } from "../theory";
const roman = ["I", "♭II", "II", "♭III", "III", "IV", "♯IV", "V", "♭VI", "VI", "♭VII", "VII"];
export function ProgressionEditor({
  original,
  edits,
  keyRoot,
  designed,
  onChange,
}: {
  original: [number, HarmonySpan["quality"]][];
  edits: ChordEdit[];
  keyRoot: number;
  designed: boolean;
  onChange: (edits: ChordEdit[]) => void;
}) {
  const current = original.map(([o, q], i) => edits[i] ?? [o, q]) as [number, HarmonySpan["quality"]][];
  function set(i: number, value: [number, HarmonySpan["quality"]]) {
    const next = original.map((_, j) => edits[j] ?? null);
    const [o, q] = original[i];
    next[i] = value[0] === o && value[1] === q ? null : value;
    onChange(next);
  }
  return (
    <details className="region-settings progression-editor">
      <summary>Modificar progresión{hasEdits(edits) ? " · modificada" : ""}</summary>
      <p className="hint">
        {designed
          ? "Rearmonizar: la frase diseñada se conserva y cambian los acordes. Observa cómo cambian las funciones de las notas y las resoluciones."
          : "Regenerar: el recurso se reconstruye sobre los acordes elegidos."}{" "}
        La progresión original se conserva.
      </p>
      <div className="progression-editor-grid">
        {current.map(([o, q], i) => {
          const changed = !!edits[i];
          const span: HarmonySpan = {
            root: pc(keyRoot + o),
            quality: q,
            start: 0,
            end: 1,
            origin: changed ? "modified" : "pedagogical",
          };
          return (
            <div key={i} className={"progression-slot" + (changed ? " changed" : "")}>
              <small>Compás {i + 1}</small>
              <strong>{chordName(span, keyRoot)}</strong>
              <label>
                Grado{" "}
                <select value={o} onChange={(e) => set(i, [+e.target.value, q])}>
                  {roman.map((r, n) => (
                    <option key={n} value={n}>
                      {r} · {noteName(pc(keyRoot + n))}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Calidad{" "}
                <select value={q} onChange={(e) => set(i, [o, e.target.value as HarmonySpan["quality"]])}>
                  {editableQualities.map((x) => (
                    <option key={x} value={x}>
                      {chordName({ ...span, quality: x, root: 0 }).replace(/^C/, "") || "mayor"}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>
      {hasEdits(edits) && <button onClick={() => onChange([])}>Restaurar progresión original</button>}
    </details>
  );
}

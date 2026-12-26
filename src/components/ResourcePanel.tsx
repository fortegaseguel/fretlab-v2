import { useState } from "react";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { fitHints, resourcesFor } from "../pedagogy/scale-context";
import { pc } from "../theory";

/**
 * The vertical dimension of the example: over each chord, the melodic resources that fit, ranked from
 * the diatonic ones to the borrowed colours and the deliberate tensions. One chord at a time.
 */
export function ResourcePanel({
  harmony,
  tonic,
  minor,
}: {
  harmony: HarmonySpan[];
  tonic: number;
  minor?: boolean;
}) {
  // One entry per change of chord, in the order they sound.
  const chords = harmony.filter(
    (h, i) => i === 0 || h.root !== harmony[i - 1].root || h.quality !== harmony[i - 1].quality,
  );
  const unique = chords.filter(
    (h, i) => chords.findIndex((x) => x.root === h.root && x.quality === h.quality) === i,
  );
  const [index, setIndex] = useState(0);
  if (!unique.length) return null;
  const at = Math.min(index, unique.length - 1);
  const chord = unique[at];
  const position = chords.findIndex((x) => x.root === chord.root && x.quality === chord.quality);
  const next = chords[position + 1];
  const list = resourcesFor(chord, { tonic: pc(tonic), minor }, { next });
  return (
    <details className="resource-panel region-settings">
      <summary>Recursos melódicos sobre cada acorde</summary>
      <div className="reference-tabs" role="group" aria-label="Acorde">
        {unique.map((h, i) => (
          <button key={i} aria-pressed={i === at} onClick={() => setIndex(i)}>
            {chordName(h, tonic)}
          </button>
        ))}
      </div>
      <p className="muted">
        Ordenados por cómo encajan en {chordName(chord, tonic)}
        {next ? " antes de " + chordName(next, tonic) : ""}. No valen todos igual: primero lo que suena
        dentro, después los colores prestados y al final las tensiones que piden resolver.
      </p>
      <ul className="resource-list">
        {list.map((r) => (
          <li key={r.name} className={"resource fit-" + r.fit.replace(/\s/g, "-")}>
            <div className="resource-head">
              <strong>{r.name}</strong>
              <span className="pill" title={fitHints[r.fit]}>
                {r.fit}
              </span>
            </div>
            <p className="muted">{r.shortcut}</p>
            <p>
              {r.tensions.length > 0 && <>Tensiones: {r.tensions.join(", ")}. </>}
              {r.outsideKey.length > 0 && <>Fuera de la tonalidad: {r.outsideKey.join(", ")}. </>}
              {r.avoid.length > 0 && <>Nota a evitar si la sostienes: {r.avoid.join(", ")}. </>}
              {r.connects.length > 0 && <>Conecta por semitono: {r.connects.join(" · ")}. </>}
              {r.voicing.length > 0 && <>El acorde admite {r.voicing.join(" y ")}. </>}
            </p>
            {(r.use || r.origin) && (
              <p className="muted">
                {r.origin} {r.use}
              </p>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

import { useState } from "react";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { formation, chordOrigins, chordExplanation, spell } from "../theory";
import { noteName } from "../music";
export function TheoryDesk({
  harmony,
  root,
  current,
  onAudition,
}: {
  harmony: HarmonySpan[];
  root: number;
  current?: HarmonySpan;
  onAudition?: (n: number) => void;
}) {
  const unique = [...new Map(harmony.map((h) => [h.root + ":" + h.quality, h])).values()];
  const [selected, setSelected] = useState("follow");
  const h =
    (selected === "follow" ? current : unique.find((h) => h.root + ":" + h.quality === selected)) ??
    unique[0];
  if (!h) return null;
  const origins = chordOrigins(h, root),
    notes = formation(h);
  return (
    <details className="theory-desk">
      <summary>Referencia armónica · {chordName(h, root)}</summary>
      <label>
        Acorde{" "}
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="follow">Seguir reproducción</option>
          {unique.map((c) => (
            <option key={c.root + ":" + c.quality} value={c.root + ":" + c.quality}>
              {chordName(c, root)}
            </option>
          ))}
        </select>
      </label>
      <p>{chordExplanation(h)}</p>
      <div className="degree-cards">
        {notes.map((n) => (
          <button
            key={n.degree}
            onClick={() => onAudition?.(48 + h.root + n.semitones)}
            disabled={!onAudition}
          >
            <small>{n.degree}</small>
            <strong>{n.note}</strong>
            <small>{n.semitones} st</small>
          </button>
        ))}
      </div>
      <p className="pilot-note">
        {h.partial
          ? "Lectura parcial: no todas las notas están escritas."
          : h.origin === "inferred"
            ? "Hipótesis inferida."
            : h.origin === "written"
              ? "Símbolo de la fuente."
              : h.origin === "modified"
                ? "Armonía modificada por ti; la original se conserva."
                : "Armonía didáctica."}
      </p>
      <h4>Escalas madres compatibles</h4>
      {origins.length ? (
        origins.map((o, i) => (
          <div key={i} className="origin-row">
            <strong>
              {noteName(o.mother)} {o.family} · {o.degree}
            </strong>
            <span>
              {noteName(h.root)} {o.mode}
              {o.local ? " · centro del ejemplo" : ""}
            </span>
            <div className="scale-notes">
              {o.notes.map((n, j) => (
                <button key={j} disabled={!onAudition} onClick={() => onAudition?.(48 + h.root + n)}>
                  {spell(h.root, n, String(j + 1))}
                </button>
              ))}
            </div>
          </div>
        ))
      ) : (
        <p>
          Sin coincidencia en estas tres familias. La colección puede requerir otra escala o una construcción
          cromática.
        </p>
      )}
      <p className="pilot-note">
        Compatibilidad de alturas no prueba procedencia histórica ni función única. Contrasta el acorde
        anterior y posterior.
      </p>
    </details>
  );
}

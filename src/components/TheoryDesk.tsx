import { useMemo, useState } from "react";
import { chordName, spellIn, type HarmonySpan } from "../harmonic-map";
import { phraseHarmony } from "../phrase-harmony";
import { spell, pc } from "../theory";
import { PPQ, type MusicalEvent, type ScoreMeasure } from "./model";
import { measureIndex } from "./score-measures";

export function TheoryDesk({
  startOpen = false,
  harmony,
  events,
  measures,
  root,
  current,
  onAudition,
}: {
  startOpen?: boolean;
  harmony: HarmonySpan[];
  events: MusicalEvent[];
  measures: ScoreMeasure[];
  root: number;
  current?: HarmonySpan;
  onAudition: (n: number) => void;
}) {
  const [selected, setSelected] = useState("follow");
  const [open, setOpen] = useState(startOpen);
  const h = selected === "follow" ? current : harmony[Number(selected)];
  const data = useMemo(
    () => (h && open ? phraseHarmony(events, h, root) : undefined),
    [events, h, root, open],
  );
  if (!harmony.length) return null;
  const label = (c: HarmonySpan) => {
    const i = measureIndex(measures, c.start);
    const j = measureIndex(measures, c.end - 1);
    const offset = c.start - (measures[i]?.start ?? 0);
    return (
      (i === j ? "Compás " + (i + 1) : "Compases " + (i + 1) + "–" + (j + 1)) +
      (offset ? " · pulso " + (1 + offset / PPQ).toLocaleString("es-CL", { maximumFractionDigits: 2 }) : "") +
      " · " +
      chordName(c, root)
    );
  };
  const scaleNote = (c: HarmonySpan, interval: number, index: number) =>
    spell(c.root, interval, String(index + 1), spellIn(c.root, root));
  const name = (n: { midi: number; interval: number }) => {
    const mode = data?.candidates.find((o) => o.notes.includes(n.interval));
    return mode && h ? scaleNote(h, n.interval, mode.notes.indexOf(n.interval)) : spellIn(n.midi, root);
  };
  return (
    <details className="theory-desk" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Notas de la frase{h && " · " + label(h)}</summary>
      {open && (
        <>
          <label>
            Pasaje{" "}
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="follow">Seguir reproducción</option>
              {harmony.map((c, i) => (
                <option key={i} value={i}>
                  {label(c)}
                </option>
              ))}
            </select>
          </label>
          {!h || !data ? (
            <p>Elige un pasaje con acorde para analizarlo.</p>
          ) : (
            <>
              {(h.partial || h.origin === "inferred") && (
                <p>
                  Lectura provisional.{" "}
                  {h.partial ? "El acorde está incompleto." : "El acorde se estimó a partir de las notas."}
                </p>
              )}
              {!data.played.length ? (
                <p>No hay notas de guitarra con altura definida en este pasaje.</p>
              ) : (
                <>
                  <p>Pulsa una nota para escucharla. El grado se mide desde {spellIn(h.root, root)}.</p>
                  <div className="degree-cards">
                    {data.played.map((n) => (
                      <button key={n.interval} onClick={() => onAudition(n.midi)}>
                        <strong>{n.tone?.note ?? name(n)}</strong>
                        <small>{n.tone ? "Acorde · " + n.tone.degree : "Fuera del acorde"}</small>
                      </button>
                    ))}
                  </div>
                  {data.target ? (
                    <p>
                      Prueba esta resolución. Toca{" "}
                      <button onClick={() => onAudition(data.colors[0].midi)}>{name(data.colors[0])}</button>{" "}
                      y {data.target.distance > 0 ? "sube" : "baja"}{" "}
                      {Math.abs(data.target.distance) === 1
                        ? "un semitono"
                        : Math.abs(data.target.distance) + " semitonos"}{" "}
                      hasta <button onClick={() => onAudition(data.target!.midi)}>{data.target.note}</button>,
                      grado {data.target.degree} de {chordName(h, root)}. ¿Cómo cambia la tensión?
                    </p>
                  ) : (
                    <p>
                      {data.played.length === 1
                        ? "Esta nota pertenece a "
                        : "Todas las notas de este pasaje pertenecen a "}
                      {chordName(h, root)}. Canta {data.played.length === 1 ? "la nota" : "la más aguda"} y
                      toca el acorde sin perderla de oído.
                    </p>
                  )}
                  {data.colors.length > 0 && data.candidates.length > 0 && (
                    <p>
                      {data.matches.length === 1
                        ? "Entre las escalas comparadas, solo " +
                          spellIn(h.root, root) +
                          " " +
                          data.matches[0].mode.toLowerCase() +
                          " contiene el acorde y toda la frase."
                        : data.matches.length > 1
                          ? data.matches.length + " escalas contienen el acorde y la frase."
                          : "Ninguna de las escalas comparadas cubre toda la frase. Escucha si las notas que quedan fuera funcionan como pasos cromáticos."}
                      {data.contrast && (
                        <>
                          {" "}
                          Compara el grado {data.contrast.degree + 1}. Es la única diferencia entre{" "}
                          {data.contrast.modes.map((mode, i) => {
                            const degree = data.contrast!.degree;
                            const n = mode.notes[degree];
                            return (
                              <span key={mode.mode}>
                                {i ? " y " : ""}
                                {spellIn(h.root, root)} {mode.mode.toLowerCase()}{" "}
                                <button onClick={() => onAudition(48 + h.root + n)}>
                                  {scaleNote(h, n, degree)}
                                </button>
                              </span>
                            );
                          })}
                          .
                        </>
                      )}
                    </p>
                  )}
                </>
              )}
              <details>
                <summary>Comparar escalas madres ({data.candidates.length})</summary>
                <p>
                  La escala madre aporta las siete notas. Al usar {spellIn(h.root, root)} como centro,
                  obtienes el modo que aparece a la izquierda. Se comparan las familias mayor, menor armónica
                  y menor melódica. Una coincidencia no determina la tonalidad.
                </p>
                {!data.candidates.length && <p>Ninguna contiene la fórmula completa del acorde.</p>}
                {data.candidates.map((o) => (
                  <div key={o.family + o.mode} className="origin-row">
                    <strong>
                      {spellIn(h.root, root)} {o.mode.toLowerCase()} · {o.degree} de{" "}
                      {scaleNote(h, pc(o.mother - h.root), o.notes.indexOf(pc(o.mother - h.root)))}{" "}
                      {o.family.toLowerCase()}
                    </strong>
                    {data.played.length > 0 && (
                      <span>
                        {o.outside.length
                          ? (o.outside.length === 1 ? "Queda fuera " : "Quedan fuera ") +
                            o.outside.map(name).join(", ")
                          : "Contiene toda la frase"}
                      </span>
                    )}
                    <div className="scale-notes">
                      {o.notes.map((n, j) => (
                        <button key={n} onClick={() => onAudition(48 + h.root + n)}>
                          {scaleNote(h, n, j)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </details>
            </>
          )}
        </>
      )}
    </details>
  );
}

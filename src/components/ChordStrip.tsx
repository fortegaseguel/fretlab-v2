import { chordName, type HarmonySpan } from "../harmonic-map";
import type { ScoreMeasure } from "./model";
export function ChordStrip({
  measures,
  harmony,
  tonic,
  tick,
  onSeek,
}: {
  measures: ScoreMeasure[];
  harmony: HarmonySpan[];
  tonic?: number;
  tick: number;
  onSeek: (n: number) => void;
}) {
  return (
    <div className="measure-strip" aria-label="Acordes por compás">
      {measures.map((m) => {
        const chords = harmony.filter((h) => h.start < m.end && h.end > m.start);
        const active = tick >= m.start && tick < m.end;
        return (
          <div key={m.number} className={"measure-tile " + (active ? "current-chord" : "")}>
            <button onClick={() => onSeek(m.start)} aria-current={active ? "step" : undefined}>
              <small>Compás {m.number}</small>
            </button>
            <div className="measure-chords">
              {chords.length ? (
                chords.map((h, i) => (
                  <button
                    key={i}
                    className={tick >= h.start && tick < h.end ? "selected" : ""}
                    onClick={() => onSeek(Math.max(m.start, h.start))}
                    title={
                      h.partial
                        ? "Acorde sugerido por fundamental y tercera; quinta no escrita"
                        : h.origin === "inferred"
                          ? "Inferido de notas simultáneas"
                          : h.origin === "pedagogical"
                            ? "Contexto pedagógico"
                            : h.origin === "modified"
                              ? "Modificado por ti"
                              : "Escrito"
                    }
                  >
                    {chordName(h, tonic)}
                    {h.partial ? "*" : ""}
                    <small>
                      {h.origin === "inferred"
                        ? "inf."
                        : h.origin === "pedagogical"
                          ? "ped."
                          : h.origin === "modified"
                            ? "mod."
                            : "orig."}
                    </small>
                  </button>
                ))
              ) : (
                <span>—</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

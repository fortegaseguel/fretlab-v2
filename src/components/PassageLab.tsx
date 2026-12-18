import type { MusicalEvent, ScoreMeasure } from "./model";
import { spellIn, chordName, type HarmonySpan } from "../harmonic-map";

// For each change, follow the top written pitch at the exit and entry,
// including pickups and rests. Transposition and texture are already realized.
export function crossings(events: MusicalEvent[], measures: ScoreMeasure[]) {
  const melody = new Map<number, number>();
  for (const e of events)
    if (e.track === "lead" && e.pitch !== undefined)
      melody.set(e.startTick, Math.max(e.pitch, melody.get(e.startTick) ?? -1));
  const line = [...melody].sort(([l], [r]) => l - r);
  return measures.slice(1).map((m, i) => {
    const left = line.filter(([t]) => t >= measures[i].start && t < m.start).at(-1);
    const right = line.find(([t]) => t >= m.start && t < m.end);
    return left && right ? { from: left[1], to: right[1], distance: right[1] - left[1] } : null;
  });
}

export function PassageLab({
  events,
  measures,
  harmony,
  root,
  respond,
  practice,
}: {
  events: MusicalEvent[];
  measures: ScoreMeasure[];
  harmony: HarmonySpan[];
  root: number;
  respond: boolean;
  practice: (start: number, end: number, reply: boolean, loop: boolean) => void;
}) {
  return (
    <details className="passage-lab">
      <summary>Practicar enlaces y responder con la guitarra</summary>
      <p>
        Escucha cómo se mueve la voz superior entre el último ataque de un compás y el primero del siguiente.
        Elige un enlace para repetir ambos compases.
      </p>
      <div className="passage-links">
        {crossings(events, measures).map((pair, i) => {
          if (!pair) return null;
          const { from, to, distance } = pair;
          const names = harmony
            .filter((h) => h.start < measures[i + 1].end && h.end > measures[i].start)
            .map((h) => chordName(h, root))
            .join(" → ");
          return (
            <button key={i} onClick={() => practice(i + 1, i + 2, false, true)}>
              <small>
                Compases {i + 1}–{i + 2} · {names}
              </small>
              <strong>
                {spellIn(from, root)} → {spellIn(to, root)}
              </strong>
              <span>
                {!distance
                  ? "Nota común"
                  : (distance > 0 ? "Sube " : "Baja ") +
                    Math.abs(distance) +
                    (Math.abs(distance) === 1 ? " semitono" : " semitonos")}
              </span>
            </button>
          );
        })}
      </div>
      <p>
        Escucha los dos primeros compases e inventa tu respuesta en el tercero y el cuarto. La base sigue
        sonando y la partitura queda como referencia.
      </p>
      <div className="controls">
        <button aria-pressed={respond} onClick={() => practice(1, 4, true, true)}>
          Responder en 3 y 4
        </button>
        <button onClick={() => practice(1, 4, false, false)}>Escuchar los cuatro compases</button>
      </div>
    </details>
  );
}

import type { MusicalEvent, ScoreMeasure } from "./model";
import { roleLabels, type NoteRole, type Role } from "../note-roles";
// Function of each melodic note in the current measure; works with the fretboard hidden.
const order: Role[] = ["root", "guide", "chord", "tension", "passing", "chromatic"];
export function NoteRoleStrip({
  events,
  roles,
  measure,
  tick,
  onSeek,
}: {
  events: MusicalEvent[];
  roles: Map<string, NoteRole>;
  measure?: ScoreMeasure;
  tick: number;
  root: number;
  onSeek: (n: number) => void;
}) {
  if (!measure) return null;
  const notes = events
    .filter(
      (e) =>
        e.track === "lead" &&
        e.pitch !== undefined &&
        roles.has(e.id) &&
        e.startTick >= measure.start &&
        e.startTick < measure.end,
    )
    .sort((a, b) => a.startTick - b.startTick || b.pitch! - a.pitch!);
  return (
    <div className="note-roles" aria-label={"Funciones de las notas · compás " + measure.number}>
      <div className="note-role-chips">
        {notes.length ? (
          notes.map((e) => {
            const r = roles.get(e.id)!;
            const sounding = tick >= e.startTick && tick < e.startTick + e.durationTicks;
            return (
              <button
                key={e.id}
                className={
                  "note-role role-" +
                  r.role +
                  (r.target ? " role-target" : "") +
                  (sounding ? " sounding" : "")
                }
                title={r.label + (r.degree ? " · " + r.degree : "")}
                onClick={() => onSeek(e.startTick)}
              >
                <strong>{r.name}</strong>
                <small>{r.degree || "·"}</small>
              </button>
            );
          })
        ) : (
          <span className="hint">Sin notas en este compás.</span>
        )}
      </div>
      <div className="note-role-legend">
        {order.map((r) => (
          <span key={r} className={"role-" + r}>
            <i />
            {roleLabels[r]}
          </span>
        ))}
        <span className="role-target">
          <i />
          Objetivo
        </span>
      </div>
    </div>
  );
}

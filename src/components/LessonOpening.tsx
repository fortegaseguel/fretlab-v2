import type { Opening } from "../narrative";

/** Three sentences before any theory: where you start, what is new and why it is worth it. */
export function LessonOpening({ opening, write }: { opening: Opening; write: (text: string) => string }) {
  return (
    <dl className="lesson-opening">
      <div>
        <dt>Ya tienes</dt>
        <dd>{write(opening.have)}</dd>
      </div>
      <div>
        <dt>Sumas</dt>
        <dd>{write(opening.add)}</dd>
      </div>
      <div>
        <dt>Qué cambia al oírlo</dt>
        <dd>{write(opening.change)}</dd>
      </div>
    </dl>
  );
}

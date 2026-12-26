import { blocks, chapterOfLesson, chaptersOf } from "../pedagogy/sequence";
import { routeLessons, routes } from "../pedagogy/routes";
import { blockTally } from "../pedagogy/progress";
import type { RouteId } from "../pedagogy/model";

/**
 * The whole course at a glance: the blocks from left to right and the eight routes across them. Each cell
 * says how many lessons of a route live in a block, so the routes read as threads through the course,
 * not as separate courses. The current block is marked; progress fills each block.
 */
export function CourseMap({
  log,
  here,
  onBlock,
  onRoute,
}: {
  log: string[];
  /** Lesson being studied, to mark its block. */
  here?: string;
  onBlock?: (block: number) => void;
  onRoute?: (route: RouteId) => void;
}) {
  const current = here ? chapterOfLesson(here)?.block : undefined;
  return (
    <div className="course-map" role="table" aria-label="Mapa del curso: bloques y rutas">
      <div className="course-map-row course-map-head" role="row">
        <span role="columnheader" className="course-map-corner">
          Rutas
        </span>
        {blocks.map((b) => {
          const t = blockTally(log, b.n);
          return (
            <button
              key={b.n}
              role="columnheader"
              className={"course-map-block" + (b.n === current ? " here" : "")}
              aria-current={b.n === current ? "step" : undefined}
              title={b.question}
              onClick={() => onBlock?.(b.n)}
            >
              <strong>{b.n === 0 ? "0" : b.n}</strong>
              <span>{b.title}</span>
              <span className="progress" aria-label={t.completed + " de " + t.total + " completadas"}>
                <span
                  className="progress-fill"
                  style={{ width: Math.round((t.completed / Math.max(1, t.total)) * 100) + "%" }}
                />
              </span>
            </button>
          );
        })}
      </div>
      {routes.map((r) => {
        const ids = routeLessons(r.id);
        return (
          <div className="course-map-row" role="row" key={r.id}>
            <button role="rowheader" className="course-map-route" onClick={() => onRoute?.(r.id)}>
              {r.title}
            </button>
            {blocks.map((b) => {
              const n = ids.filter((id) => chapterOfLesson(id)?.block === b.n).length;
              return (
                <span
                  role="cell"
                  key={b.n}
                  className={"course-map-cell" + (b.n === current ? " here" : "")}
                  aria-label={n + " lecciones de " + r.title + " en " + b.title}
                >
                  {n > 0 && (
                    <span
                      className="course-map-dot"
                      style={{
                        width: 6 + Math.min(n, 12) * 1.5 + "px",
                        height: 6 + Math.min(n, 12) * 1.5 + "px",
                      }}
                      aria-hidden="true"
                    />
                  )}
                </span>
              );
            })}
          </div>
        );
      })}
      <p className="course-map-note muted">
        {chaptersOf(1).length + blocks.slice(2).reduce((n, b) => n + chaptersOf(b.n).length, 0)} capítulos en
        siete bloques. Cada punto es un grupo de lecciones de esa ruta en ese bloque: cuanto más grande, más
        lecciones.
      </p>
    </div>
  );
}

import { useMemo, useState } from "react";
import { blocks, chapterNumber, chaptersOf, courseChapters, entries, placeName } from "../pedagogy/sequence";
import { routeById, routeLessons, routes } from "../pedagogy/routes";
import { chapterTally, stateLabels, stateOf, tally } from "../pedagogy/progress";
import { titleOf } from "../pedagogy/titles";
import { lessons } from "../pedagogy/lessons";
import type { RouteId } from "../pedagogy/model";
import { CourseMap } from "./CourseMap";

export type ResumePoint = { lesson?: string; chapter: string; title: string; intro?: number; unit?: number };

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function ProgressBar({ value, total, label }: { value: number; total: number; label: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <span className="progress" role="img" aria-label={label + ": " + value + " de " + total}>
      <span className="progress-fill" style={{ width: pct + "%" }} />
    </span>
  );
}

function LessonRow({
  id,
  log,
  onOpen,
  note,
}: {
  id: string;
  log: string[];
  onOpen: () => void;
  note?: string;
}) {
  const state = stateOf(log, id);
  return (
    <li>
      <button className="lesson-row" onClick={onOpen}>
        <span className={"lesson-state state-" + (state ?? "new")} aria-hidden="true" />
        <span className="lesson-row-text">
          <strong>{titleOf(id)}</strong>
          {note && <span>{note}</span>}
        </span>
        <span className="muted lesson-row-state">{state ? stateLabels[state] : "Sin empezar"}</span>
      </button>
    </li>
  );
}

const views = [
  ["path", "Recorrido"],
  ["routes", "Rutas"],
  ["map", "Mapa"],
] as const;

export function CourseHome({
  log,
  resume,
  onOpen,
  onResume,
  onPlayground,
}: {
  log: string[];
  resume: ResumePoint | null;
  onOpen: (lesson: string) => void;
  onResume: () => void;
  onPlayground: () => void;
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<(typeof views)[number][0]>("path");
  const [route, setRoute] = useState<RouteId>("mastil");
  const [opened, setOpened] = useState<string | null>(null);
  const q = normalize(query.trim());
  const found = useMemo(
    () =>
      q
        ? courseChapters
            .flatMap((c) => c.lessons.map((id) => ({ id, c })))
            .filter(
              ({ id, c }) =>
                normalize(titleOf(id) + " " + c.title + " " + (lessons[id].context ?? "")).includes(q) ||
                lessons[id].routes.some((r) => normalize(routeById(r).title).includes(q)),
            )
            .slice(0, 40)
        : [],
    [q],
  );
  const first = courseChapters[0].lessons[0];
  const resumeId = resume?.lesson && lessons[resume.lesson] ? resume.lesson : undefined;
  const all = tally(
    log,
    courseChapters.flatMap((c) => c.lessons),
  );
  // The first lesson of a chapter that is not completed yet: where to continue in it.
  const entryOf = (chapter: string) => {
    const c = courseChapters.find((x) => x.id === chapter)!;
    return c.lessons.find((id) => stateOf(log, id) !== "completed") ?? c.lessons[0];
  };
  return (
    <div className="course-home">
      <header className="page-head">
        <p className="eyebrow">Método de estudio</p>
        <h1>Aprender</h1>
        <p className="lede">
          Un recorrido que empieza en una nota y una casa, y crece por relaciones: cada lección abre una
          posibilidad nueva con lo que ya sabes. Empieza por el Capítulo 0 o entra donde quieras.
        </p>
      </header>
      <div className="course-grid">
        <div className="course-main">
          <section className="resume-card" aria-labelledby="resume-title">
            <div>
              <p className="eyebrow">{resumeId ? "Continuar" : "Empieza aquí"}</p>
              <h2 id="resume-title">{titleOf(resumeId ?? first)}</h2>
              <p className="muted">
                {placeName(resumeId ?? first)} · {all.completed} de {all.total} lecciones completadas
              </p>
              <ProgressBar value={all.completed} total={all.total} label="Lecciones completadas" />
            </div>
            <button className="primary cta" onClick={() => (resumeId ? onResume() : onOpen(first))}>
              {resumeId ? "Continuar" : "Comenzar"} <span aria-hidden="true">→</span>
            </button>
          </section>
          <div className="search-field">
            <label className="sr-only" htmlFor="course-search">
              Buscar en el curso
            </label>
            <span aria-hidden="true" className="search-icon">
              ⌕
            </span>
            <input
              id="course-search"
              type="search"
              placeholder="Buscar I–V–I, tríadas, quintas, modos, blues…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {q ? (
            <section className="level-card" aria-label="Resultados">
              {found.length === 0 ? (
                <p className="empty" role="status">
                  Nada coincide con «{query}». Prueba con otro término o con el Playground.
                </p>
              ) : (
                <ul className="lesson-list">
                  {found.map(({ id, c }) => (
                    <LessonRow
                      key={id}
                      id={id}
                      log={log}
                      note={chapterNumber(c.id) + " · " + c.title}
                      onOpen={() => onOpen(id)}
                    />
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <>
              <div className="chip-row" role="group" aria-label="Cómo ver el curso">
                {views.map(([id, label]) => (
                  <button key={id} className="chip" aria-pressed={view === id} onClick={() => setView(id)}>
                    {label}
                  </button>
                ))}
              </div>
              {view === "map" && (
                <section className="level-card" aria-label="Mapa del curso">
                  <CourseMap
                    log={log}
                    here={resumeId}
                    onBlock={(n) => {
                      setView("path");
                      setOpened(chaptersOf(n)[0].id);
                      requestAnimationFrame(() =>
                        document.getElementById("block-" + n)?.scrollIntoView({ block: "start" }),
                      );
                    }}
                    onRoute={(r) => {
                      setRoute(r);
                      setView("routes");
                    }}
                  />
                </section>
              )}
              {view === "routes" && (
                <section className="level-card" aria-labelledby="route-title">
                  <div className="chip-row" role="group" aria-label="Rutas">
                    {routes.map((r) => (
                      <button
                        key={r.id}
                        className="chip"
                        aria-pressed={route === r.id}
                        onClick={() => setRoute(r.id)}
                      >
                        {r.title}
                      </button>
                    ))}
                  </div>
                  <header className="level-head">
                    <div>
                      <p className="eyebrow">Ruta · {routeById(route).dimension}</p>
                      <h2 id="route-title">{routeById(route).title}</h2>
                      <p className="muted">
                        <strong>{routeById(route).question}</strong> {routeById(route).description}
                      </p>
                    </div>
                    <span className="pill">{routeLessons(route).length} lecciones</span>
                  </header>
                  <p className="muted">
                    Esta ruta no es un curso aparte: recorre lecciones del recorrido principal. Cada una dice
                    en qué bloque vive.
                  </p>
                  <ol className="lesson-list">
                    {routeLessons(route).map((id) => (
                      <LessonRow key={id} id={id} log={log} note={placeName(id)} onOpen={() => onOpen(id)} />
                    ))}
                  </ol>
                </section>
              )}
              {view === "path" &&
                blocks.map((b) => {
                  const own = chaptersOf(b.n);
                  return (
                    <section
                      key={b.n}
                      id={"block-" + b.n}
                      className="level-card"
                      aria-labelledby={"block-title-" + b.n}
                    >
                      <header className="level-head">
                        <div>
                          <p className="eyebrow">{b.n === 0 ? "Introducción" : "Bloque " + b.n}</p>
                          <h2 id={"block-title-" + b.n}>{b.title}</h2>
                          <p className="block-question">{b.question}</p>
                          <p className="muted">{b.summary}</p>
                        </div>
                        <span className="pill">
                          {own.length} {own.length === 1 ? "capítulo" : "capítulos"}
                        </span>
                      </header>
                      <ul className="chapter-list">
                        {own.map((c) => {
                          const t = chapterTally(log, c.id);
                          const state =
                            t.explored === 0 ? "Nuevo" : t.completed >= t.total ? "Completado" : "En curso";
                          const open = opened === c.id;
                          return (
                            <li key={c.id}>
                              <div className="chapter-row-wrap">
                                <button className="chapter-row" onClick={() => onOpen(entryOf(c.id))}>
                                  <span className="chapter-num" aria-hidden="true">
                                    {chapterNumber(c.id)}
                                  </span>
                                  <span className="chapter-text">
                                    <strong>{c.title}</strong>
                                    <span>{c.question}</span>
                                    <ProgressBar value={t.completed} total={t.total} label="Completadas" />
                                  </span>
                                  <span className={"pill state-" + (t.explored ? "active" : "new")}>
                                    {state} · {t.completed}/{t.total}
                                  </span>
                                  <span className="chevron" aria-hidden="true">
                                    ›
                                  </span>
                                </button>
                                <button
                                  className="link chapter-lessons-toggle"
                                  aria-expanded={open}
                                  onClick={() => setOpened(open ? null : c.id)}
                                >
                                  {open ? "Ocultar lecciones" : "Ver lecciones"}
                                </button>
                              </div>
                              {open && (
                                <ol className="lesson-list">
                                  {c.lessons.map((id) => (
                                    <LessonRow key={id} id={id} log={log} onOpen={() => onOpen(id)} />
                                  ))}
                                  {c.revisits?.map((r) => (
                                    <LessonRow
                                      key={"r-" + r.lesson}
                                      id={r.lesson}
                                      log={log}
                                      note={"Vuelve: " + r.purpose}
                                      onOpen={() => onOpen(r.lesson)}
                                    />
                                  ))}
                                </ol>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
            </>
          )}
        </div>
        <aside className="course-rail" aria-label="Accesos directos">
          <section className="rail-card">
            <p className="eyebrow">Elegir un destino</p>
            <h2>Entra donde quieras</h2>
            <p className="muted">
              No hay examen ni lecciones bloqueadas. Cada lección te dice qué conviene haber visto antes.
            </p>
            <ul className="goal-list">
              {entries.map((g) => (
                <li key={g.label}>
                  <button onClick={() => onOpen(g.lesson)}>
                    <span>{g.label}</span>
                    <span aria-hidden="true">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="rail-card">
            <h2>Más allá de la lección</h2>
            <p className="muted">
              Abre el Playground para experimentar con tu propia progresión, región y recursos.
            </p>
            <button onClick={onPlayground}>Abrir Playground</button>
          </section>
          <section className="rail-card progress-legend">
            <h2>Cómo se cuenta el progreso</h2>
            <ul>
              <li>
                <span className="lesson-state state-explored" aria-hidden="true" /> <strong>Explorada</strong>
                : la abriste.
              </li>
              <li>
                <span className="lesson-state state-practised" aria-hidden="true" />{" "}
                <strong>Practicada</strong>: trabajaste en Experimentar o Aplicar.
              </li>
              <li>
                <span className="lesson-state state-completed" aria-hidden="true" />{" "}
                <strong>Completada</strong>: llegaste al final.
              </li>
              <li>
                <span className="lesson-state state-assessed" aria-hidden="true" />{" "}
                <strong>Comprobada</strong>: acertaste la comprobación de oído, en las lecciones que la
                tienen.
              </li>
            </ul>
            <p className="rail-note">Visitar una lección no es dominarla: el progreso lo distingue.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

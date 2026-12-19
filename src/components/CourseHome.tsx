import { useMemo, useState } from "react";
import {
  unitTitlesFor,
  chapterLabels,
  chapterNumber,
  chapterProgress,
  chapterSummaries,
  curriculum,
  goals,
  levelSummaries,
  splitLevelTitle,
} from "../course";
import { statusLabels } from "../curriculum";

export type ResumePoint = { chapter: string; title: string; intro?: number; unit?: number };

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

export function CourseHome({
  done,
  resume,
  onOpen,
  onResume,
  onPlayground,
}: {
  done: string[];
  resume: ResumePoint | null;
  onOpen: (chapter: string) => void;
  onResume: () => void;
  onPlayground: () => void;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<string>("all");
  const q = normalize(query.trim());
  const levels = useMemo(
    () =>
      curriculum
        .filter((l) => level === "all" || l.id === level)
        .map((l) => {
          const chapters = l.chapters.filter(
            (c) =>
              !q ||
              normalize(chapterLabels[c] + " " + (chapterSummaries[c] ?? "")).includes(q) ||
              unitTitlesFor(c).some((title) => normalize(title).includes(q)) ||
              l.topics.some((t) => t.chapter === c && normalize(t.title).includes(q)),
          );
          const topics = l.topics.filter((t) => !q || normalize(t.title).includes(q));
          return { ...l, visibleChapters: chapters, visibleTopics: topics };
        })
        .filter((l) => !q || l.visibleChapters.length || l.visibleTopics.length),
    [q, level],
  );
  const first = curriculum[0].chapters[0];
  const resumeChapter = resume?.chapter ?? first;
  const resumeProgress = chapterProgress(resumeChapter, done);
  return (
    <div className="course-home">
      <header className="page-head">
        <p className="eyebrow">Método de estudio</p>
        <h1>Aprender</h1>
        <p className="lede">
          Una pregunta recorre los siete niveles: qué notas tienes sobre este acorde y cuál puedes añadir.
          Empieza con una sola, o entra en el punto que ya conoces.
        </p>
      </header>
      <div className="course-grid">
        <div className="course-main">
          <section className="resume-card" aria-labelledby="resume-title">
            <div>
              <p className="eyebrow">{resume ? "Continuar" : "Empieza aquí"}</p>
              <h2 id="resume-title">{resume ? resume.title : chapterLabels[first]}</h2>
              <p className="muted">
                {chapterLabels[resumeChapter]} · {resumeProgress.completed} de {resumeProgress.total} pasos
                practicados
              </p>
              <ProgressBar
                value={resumeProgress.completed}
                total={resumeProgress.total}
                label="Progreso del capítulo"
              />
            </div>
            <button className="primary cta" onClick={() => (resume ? onResume() : onOpen(resumeChapter))}>
              {resume ? "Continuar" : "Comenzar"} <span aria-hidden="true">→</span>
            </button>
          </section>
          <div className="search-field">
            <label className="sr-only" htmlFor="course-search">
              Buscar en el temario
            </label>
            <span aria-hidden="true" className="search-icon">
              ⌕
            </span>
            <input
              id="course-search"
              type="search"
              placeholder="Buscar intervalos, tríadas, pentatónicas, ii–V–I…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chip-row" role="group" aria-label="Filtrar por nivel">
            <button className="chip" aria-pressed={level === "all"} onClick={() => setLevel("all")}>
              Todos
            </button>
            {curriculum.map((l) => (
              <button
                key={l.id}
                className="chip"
                aria-pressed={level === l.id}
                onClick={() => setLevel(level === l.id ? "all" : l.id)}
                title={splitLevelTitle(l.title).name}
              >
                {splitLevelTitle(l.title).number}
              </button>
            ))}
          </div>
          {levels.length === 0 && (
            <p className="empty" role="status">
              Nada coincide con «{query}». Prueba con otro término o con el Playground.
            </p>
          )}
          {levels.map((l) => {
            const { number, name } = splitLevelTitle(l.title);
            const available = l.topics.filter((t) => t.status === "ok").length;
            return (
              <section key={l.id} className="level-card" aria-labelledby={"level-" + l.id}>
                <header className="level-head">
                  <div>
                    <p className="eyebrow">{number}</p>
                    <h2 id={"level-" + l.id}>{name}</h2>
                    <p className="muted">{levelSummaries[l.id]}</p>
                  </div>
                  <span className="pill">
                    {l.chapters.length} {l.chapters.length === 1 ? "capítulo" : "capítulos"}
                  </span>
                </header>
                <ul className="chapter-list">
                  {l.visibleChapters.map((c) => {
                    const p = chapterProgress(c, done);
                    const state =
                      p.completed === 0 ? "Nuevo" : p.completed >= p.total ? "Practicado" : "En curso";
                    return (
                      <li key={c}>
                        <button className="chapter-row" onClick={() => onOpen(c)}>
                          <span className="chapter-num" aria-hidden="true">
                            {chapterNumber(c)}
                          </span>
                          <span className="chapter-text">
                            <strong>{chapterLabels[c]}</strong>
                            <span>{chapterSummaries[c]}</span>
                            <ProgressBar value={p.completed} total={p.total} label="Progreso" />
                          </span>
                          <span className={"pill state-" + (p.completed ? "active" : "new")}>
                            {state} · {p.completed}/{p.total}
                          </span>
                          <span className="chevron" aria-hidden="true">
                            ›
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  {l.playground && (
                    <li>
                      <button className="chapter-row" onClick={onPlayground}>
                        <span className="chapter-num" aria-hidden="true">
                          ◇
                        </span>
                        <span className="chapter-text">
                          <strong>Explorar en Playground</strong>
                          <span>
                            Este nivel aún no tiene capítulo guiado; sus herramientas viven en el Playground.
                          </span>
                        </span>
                        <span className="pill">Laboratorio</span>
                        <span className="chevron" aria-hidden="true">
                          ›
                        </span>
                      </button>
                    </li>
                  )}
                </ul>
                <details className="topics" open={!!q && l.visibleTopics.length > 0}>
                  <summary>
                    Qué cubre este nivel · {available} de {l.topics.length} temas con lección
                  </summary>
                  <ul>
                    {l.visibleTopics.map((t) => (
                      <li key={t.title}>
                        {t.chapter ? (
                          <button className="link" onClick={() => onOpen(t.chapter!)}>
                            {t.title}
                          </button>
                        ) : (
                          <span>{t.title}</span>
                        )}
                        <span className={"pill status-" + t.status}>{statusLabels[t.status]}</span>
                        {t.where && <small className="muted">{t.where}</small>}
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            );
          })}
        </div>
        <aside className="course-rail" aria-label="Accesos directos">
          <section className="rail-card">
            <p className="eyebrow">Elegir un destino</p>
            <h2>Entra donde quieras</h2>
            <p className="muted">No hay examen ni ruta obligatoria.</p>
            <ul className="goal-list">
              {goals.map((g) => (
                <li key={g.label}>
                  <button onClick={() => onOpen(g.chapter)}>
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
          <p className="rail-note">
            El progreso refleja práctica declarada, no una evaluación de tu ejecución.
          </p>
        </aside>
      </div>
    </div>
  );
}

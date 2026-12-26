import { useState } from "react";
import { lessons } from "../pedagogy/lessons";
import { recommendedBefore, chapterOfLesson, placeName } from "../pedagogy/sequence";
import { principleFor, reinforcedIn, type Principle } from "../pedagogy/grammar";
import { routeById, routeLessons } from "../pedagogy/routes";
import { has, stateLabels, states } from "../pedagogy/progress";
import { titleOf } from "../pedagogy/titles";
import { useChordSound } from "./useChordSound";

/** One heuristic of the grammar, shown where it matters: a chip that opens to its explanation and limits. */
export function PrincipleNote({
  principle,
  write,
  onOpen,
  delta = 0,
}: {
  principle: Principle;
  write: (s: string) => string;
  onOpen: (lesson: string) => void;
  /** Semitones from {C} to the lesson's key, so the sound matches it. */
  delta?: number;
}) {
  const [open, setOpen] = useState(false);
  const sound = useChordSound();
  const again = reinforcedIn(principle.id).slice(0, 4);
  return (
    <div className={"principle-note" + (open ? " open" : "")}>
      <button className="principle-chip" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">✦</span> {principle.phrase}
      </button>
      {open && (
        <div className="principle-body">
          <p>{write(principle.explain)}</p>
          <p className="muted">
            <strong>Cuándo te sirve.</strong> {principle.context}
          </p>
          <p>
            <button
              onClick={() =>
                sound(
                  principle.line
                    ? principle.sound.map((n) => n[0] + delta)
                    : principle.sound.map((c) => c.map((n) => n + delta)),
                  principle.line ? "line" : "strum",
                )
              }
            >
              <span aria-hidden="true">▶</span> Escuchar
            </button>{" "}
            <span className="muted">{write(principle.heard)}</span>
          </p>
          <p className="principle-limits">
            <strong>Hasta dónde vale.</strong> {write(principle.limits)}
          </p>
          <p className="muted principle-where">
            Se presenta en{" "}
            <button className="link" onClick={() => onOpen(principle.introducedIn)}>
              {titleOf(principle.introducedIn)}
            </button>
            {again.length > 0 && (
              <>
                {" "}
                y vuelve en{" "}
                {again.map((id, i) => (
                  <span key={id}>
                    {i > 0 && ", "}
                    <button className="link" onClick={() => onOpen(id)}>
                      {titleOf(id)}
                    </button>
                  </span>
                ))}
                .
              </>
            )}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Why this lesson is here: the problem it solves, what it reuses, the new capability, how it is played
 * and what it connects with. Folded by default; the summary is the problem, so it costs one line.
 */
export function LessonCard({
  id,
  problem,
  reuses,
  adds,
  apply,
  write,
  log,
  onOpen,
  delta,
}: {
  id: string;
  problem?: string;
  reuses?: string;
  adds?: string;
  apply?: string;
  write: (s: string) => string;
  log: string[];
  onOpen: (lesson: string) => void;
  delta?: number;
}) {
  const lesson = lessons[id];
  if (!lesson) return null;
  const before = recommendedBefore(id);
  const missing = before.filter((b) => !log.some((e) => e.startsWith(b + "@")));
  const principle = principleFor(id, lesson.principles);
  const chapter = chapterOfLesson(id);
  const related = lesson.routes.map((r) => {
    const list = routeLessons(r);
    return { route: routeById(r), next: list[list.indexOf(id) + 1] };
  });
  return (
    <>
      {missing.length > 0 && (
        <p className="lesson-advice" role="note">
          Te ayudará haber visto antes{" "}
          {missing.map((b, i) => (
            <span key={b}>
              {i > 0 && (i === missing.length - 1 ? " y " : ", ")}
              <button className="link" onClick={() => onOpen(b)}>
                {titleOf(b)}
              </button>
            </span>
          ))}
          . Es una sugerencia: puedes seguir aquí.
        </p>
      )}
      <details className="lesson-why">
        <summary>
          <span className="eyebrow">Por qué esta lección</span>{" "}
          <span>{problem ? write(problem) : chapter?.question}</span>
        </summary>
        {lesson.context && <p className="lesson-context">{lesson.context}</p>}
        <dl className="lesson-facts">
          {chapter && (
            <>
              <dt>Pregunta del capítulo</dt>
              <dd>{chapter.question}</dd>
            </>
          )}
          {reuses && (
            <>
              <dt>Reutiliza</dt>
              <dd>
                {write(reuses)}
                {before.length > 0 && (
                  <span className="muted">
                    {" "}
                    Viene de{" "}
                    {before.map((b, i) => (
                      <span key={b}>
                        {i > 0 && ", "}
                        <button className="link" onClick={() => onOpen(b)}>
                          {titleOf(b)}
                        </button>
                      </span>
                    ))}
                    .
                  </span>
                )}
              </dd>
            </>
          )}
          {adds && (
            <>
              <dt>Nueva posibilidad</dt>
              <dd>{write(adds)}</dd>
            </>
          )}
          {apply && (
            <>
              <dt>En el instrumento</dt>
              <dd>{write(apply)}</dd>
            </>
          )}
          {related.length > 0 && (
            <>
              <dt>Se relaciona con</dt>
              <dd>
                {related.map(({ route, next }) => (
                  <span key={route.id} className="lesson-route">
                    <span className="pill">{route.title}</span>
                    {next && (
                      <>
                        {" "}
                        sigue con{" "}
                        <button className="link" onClick={() => onOpen(next)}>
                          {titleOf(next)}
                        </button>
                        <span className="muted"> · {placeName(next)}</span>
                      </>
                    )}
                  </span>
                ))}
              </dd>
            </>
          )}
          <dt>Tu progreso</dt>
          <dd className="lesson-states">
            {states.map((s) => (
              <span key={s} className={"pill" + (has(log, id, s) ? " state-active" : "")}>
                {has(log, id, s) ? "✓ " : ""}
                {stateLabels[s]}
              </span>
            ))}
          </dd>
        </dl>
      </details>
      {principle && <PrincipleNote principle={principle} write={write} onOpen={onOpen} delta={delta} />}
    </>
  );
}

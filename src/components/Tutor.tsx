import { useEffect, useState, type ReactNode } from "react";
import type { Suggestion } from "../tutor";

/**
 * Right column of a lesson: a tutor that explains what is on screen, reacts to each change,
 * says what to do now and proposes explorations that the lesson can apply directly.
 */
export function Tutor({
  eyebrow,
  title,
  seeing,
  change,
  onDismissChange,
  doNow,
  question,
  explanation,
  revealFirst,
  suggestions,
  onSuggest,
  tried,
  examples,
  footer,
}: {
  eyebrow: string;
  title: string;
  seeing: string[];
  change: string | null;
  onDismissChange: () => void;
  doNow: ReactNode;
  question?: string;
  explanation?: ReactNode;
  /** In discovery stages the question comes first and the explanation waits until asked for. */
  revealFirst?: boolean;
  suggestions: Suggestion[];
  onSuggest: (s: Suggestion) => void;
  tried: string[];
  examples?: ReactNode;
  footer?: ReactNode;
}) {
  const [revealed, setRevealed] = useState(!revealFirst);
  useEffect(() => setRevealed(!revealFirst), [revealFirst, title]);
  return (
    <div className="guided-narrator tutor" aria-label="Tutor de la lección">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <div className="tutor-live" aria-live="polite">
        {change && (
          <section className="tutor-change">
            <div className="tutor-change-head">
              <h3>Qué cambió</h3>
              <button
                className="ghost icon"
                aria-label="Cerrar explicación del cambio"
                onClick={onDismissChange}
              >
                ×
              </button>
            </div>
            <p>{change}</p>
          </section>
        )}
      </div>
      <section className="first">
        <h3>Qué estás viendo</h3>
        {seeing.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
      <section>
        <h3>Ahora tú</h3>
        {doNow}
      </section>
      {(question || explanation) && (
        <section>
          <h3>Para descubrir</h3>
          {question && <p className="tutor-question">{question}</p>}
          {explanation &&
            (revealed ? (
              <div className="tutor-explanation">{explanation}</div>
            ) : (
              <button className="link" onClick={() => setRevealed(true)}>
                Escuché y pensé: ver la explicación
              </button>
            ))}
        </section>
      )}
      {suggestions.length > 0 && (
        <section>
          <h3>Prueba esto</h3>
          <ul className="tutor-suggestions">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button onClick={() => onSuggest(s)}>
                  <strong>
                    {s.label} <span aria-hidden="true">→</span>
                  </strong>
                  <span>{s.why}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {examples}
      {tried.length > 0 && (
        <section>
          <h3>Ya exploraste</h3>
          <ul className="tutor-tried">
            {[...new Set(tried)].map((t) => (
              <li key={t}>
                <span aria-hidden="true">✓</span> {t}
              </li>
            ))}
          </ul>
        </section>
      )}
      {footer}
    </div>
  );
}

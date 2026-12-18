import type { Passage, Take } from "../advanced-guides";

/**
 * Guided reading of a complete study: choose a passage, read why it works and
 * compare it with a plainer version and with another use of the same idea.
 */
export function StudyGuide({
  passages,
  active,
  take,
  fold,
  write,
  onPassage,
  onTake,
}: {
  passages: Passage[];
  /** Index of the open passage, or -1 for the whole study. */
  active: number;
  take: Take;
  /** Fold the long texts, for narrow screens. */
  fold: boolean;
  /** Writes note names in the current key. */
  write: (text: string) => string;
  onPassage: (index: number) => void;
  onTake: (take: Take) => void;
}) {
  const p = passages[active];
  const takes: [Take, string, string][] = p
    ? [
        ["simple", "1 · Sin la idea", p.simple.label],
        ["study", "2 · En el estudio", "Compases " + p.from + "–" + p.to],
        ["other", "3 · Otra aplicación", p.other.label],
      ]
    : [];
  const text = p && (
    <>
      <p>{write(p.idea)}</p>
      <p>
        <strong>Compara.</strong> {write(p.listen)}
      </p>
      <p>
        <strong>Prueba.</strong> {write(p.yours)}
      </p>
    </>
  );
  return (
    <div className="study-guide" role="group" aria-label="Lectura guiada del estudio">
      <div className="example-list" role="group" aria-label="Pasajes">
        <button className={p ? "" : "selected"} aria-pressed={!p} onClick={() => onPassage(-1)}>
          Estudio entero
        </button>
        {passages.map((x, i) => (
          <button
            key={x.title}
            className={i === active ? "selected" : ""}
            aria-pressed={i === active}
            onClick={() => onPassage(i)}
          >
            {write(x.title)}{" "}
            <small>
              c. {x.from}–{x.to}
            </small>
          </button>
        ))}
      </div>
      {p && (
        <div className="study-takes" role="group" aria-label="Versiones del pasaje">
          {takes.map(([id, name, label]) => (
            <button
              key={id}
              className={take === id ? "selected" : ""}
              aria-pressed={take === id}
              onClick={() => onTake(id)}
            >
              <strong>{name}</strong>
              <span>{write(label)}</span>
            </button>
          ))}
        </div>
      )}
      {p &&
        (fold ? (
          <details className="study-text" key={p.title}>
            <summary>Por qué funciona</summary>
            {text}
          </details>
        ) : (
          <div className="study-text">{text}</div>
        ))}
    </div>
  );
}

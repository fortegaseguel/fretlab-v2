import { useState } from "react";
import { openLesson, type FoundLesson } from "../lesson-finder";

/**
 * «Probar en una lección»: the lessons where what you are looking at is put to work, easiest first.
 * One touch opens the list; another opens the lesson.
 */
export function TryLesson({
  lessons,
  except,
  label = "Probar en una lección",
}: {
  lessons: FoundLesson[];
  /** The lesson already open, left out of the list. */
  except?: { chapter: string; unit: number };
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const list = lessons.filter((l) => !(except && l.chapter === except.chapter && l.unit === except.unit));
  if (!list.length) return null;
  return (
    <div className="try-lesson">
      <button className="try-lesson-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">▶</span> {label}
      </button>
      {open && (
        <ul>
          {list.map((l) => (
            <li key={l.chapter + l.unit}>
              <button onClick={() => openLesson(l.chapter, l.title, l.unit)}>
                <strong>{l.title}</strong>
                <span>
                  {l.level ? l.level + " · " : ""}
                  {l.chapterLabel}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

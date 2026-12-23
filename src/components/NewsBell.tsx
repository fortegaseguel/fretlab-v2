import { useEffect, useRef, useState } from "react";
import { introStepsFor, unitTitlesFor } from "../course";
import { news, weekLabel, type NewsItem, type NewsLink } from "../news";
import { usePreference } from "../preferences";
import { openReference, requestTool } from "../reference";

/** Event that opens the bell from elsewhere. */
export const OPEN_NEWS = "fretlab:open-news";
export const openNews = () => window.dispatchEvent(new Event(OPEN_NEWS));
/** A piece of news is known by its week and its title. */
const idOf = (week: string, n: NewsItem) => week + " · " + n.title;
/** Only the last weeks count as notifications; older ones stay in the list, already read. */
const RECENT = 4;

/**
 * The bell of the top bar: the beta's news as notifications. Each one takes you to what it
 * tells about. What you have read is kept with your account, so it follows you between devices.
 */
export function NewsBell({
  onChapter,
  onLesson,
  onSpace,
}: {
  onChapter: (chapter: string) => void;
  /** Opens the course on the lesson saved as the place to resume. */
  onLesson: () => void;
  onSpace: (space: string) => void;
}) {
  const [read, setRead] = usePreference<string[]>("news.read", [], Array.isArray);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const recent = news.slice(0, RECENT).flatMap((w) => w.items.map((n) => idOf(w.week, n)));
  const unread = recent.filter((id) => !read.includes(id)).length;
  // The news strip of the front page opens the bell when touched.
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_NEWS, show);
    return () => window.removeEventListener(OPEN_NEWS, show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  if (!news.length) return null;
  const go = (week: string, n: NewsItem) => {
    if (!read.includes(idOf(week, n))) setRead([...read, idOf(week, n)]);
    setOpen(false);
    if (n.link) follow(n.link);
  };
  const follow = (link: NewsLink) => {
    for (const [key, value] of Object.entries(link.prefs ?? {}))
      try {
        localStorage.setItem("fretlab.pref." + key, JSON.stringify(value));
      } catch {}
    if (link.lesson) {
      const [chapter, title] = link.lesson;
      // Open on that very lesson: the course resumes where this says.
      localStorage.removeItem("fretlab.atlas.chapter");
      localStorage.setItem(
        "fretlab.pref.guided.resume",
        JSON.stringify({
          chapter,
          title,
          intro: introStepsFor(chapter).length,
          unit: Math.max(0, unitTitlesFor(chapter).indexOf(title)),
        }),
      );
      localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("lesson"));
      onLesson();
      // On a phone the chapter's route comes first: go straight to the lesson itself.
      if (window.matchMedia("(max-width: 760px)").matches)
        window.setTimeout(
          () => document.querySelector(".lesson-card")?.scrollIntoView({ block: "start" }),
          700,
        );
    } else if (link.chapter) onChapter(link.chapter);
    else if (link.tool) {
      requestTool(link.tool);
      onSpace("playground");
    } else if (link.space) onSpace(link.space);
    else if (link.reference) openReference(link.reference);
  };
  return (
    <div className="news-bell" ref={box}>
      <button
        className="news-bell-button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? "Novedades: " + unread + " sin leer" : "Novedades"}
        title="Novedades"
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && <span className="news-count">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="news-popover" role="dialog" aria-label="Novedades de la beta">
          <header>
            <strong>Novedades</strong>
            {unread > 0 && (
              <button className="link" onClick={() => setRead([...new Set([...read, ...recent])])}>
                Marcar todo como leído
              </button>
            )}
          </header>
          <div className="news-scroll">
            {news.map((w, wi) => (
              <section key={w.week}>
                <h3>{weekLabel(w.week)}</h3>
                <ul>
                  {w.items.map((n) => {
                    const fresh = wi < RECENT && !read.includes(idOf(w.week, n));
                    return (
                      <li key={n.title}>
                        <button
                          className={"news-item" + (fresh ? " fresh" : "")}
                          onClick={() => go(w.week, n)}
                        >
                          {fresh && <span className="news-dot" aria-label="Sin leer" />}
                          <span>
                            <strong>{n.title}</strong>
                            <span className="news-text">{n.text}</span>
                          </span>
                          {n.link && (
                            <span className="news-go" aria-hidden="true">
                              →
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

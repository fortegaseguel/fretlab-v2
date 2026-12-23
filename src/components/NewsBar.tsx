import { latestWeek, weekLabel } from "../news";
import { openNews } from "./NewsBell";

/**
 * The beta's news running across the front page, like a news ticker. Touching it opens the bell
 * of the top bar, where each piece of news has its way there.
 */
export function NewsBar() {
  if (!latestWeek) return null;
  const line = latestWeek.items.map((n) => n.title);
  // Twice in a row, so the strip loops without a gap.
  const run = [...line, ...line];
  return (
    <button
      className="news-bar"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        openNews();
      }}
      aria-label={"Novedades de la beta, " + weekLabel(latestWeek.week) + ". Abrir las novedades"}
    >
      <span className="news-tag">
        <span className="news-tag-beta">Beta · </span>Novedades
      </span>
      <div className="news-track" aria-hidden="true">
        <div className="news-run" style={{ animationDuration: line.length * 6 + "s" }}>
          {run.map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>
      <span className="news-hint" aria-hidden="true">
        Ver 🔔
      </span>
    </button>
  );
}

import { latestWeek, weekLabel } from "../news";

/**
 * The beta's news running across the front page, like a news ticker. It only tells: to open a
 * piece of news, the bell in the top bar has them all, each one with its way there.
 */
export function NewsBar() {
  if (!latestWeek) return null;
  const line = latestWeek.items.map((n) => n.title);
  // Twice in a row, so the strip loops without a gap.
  const run = [...line, ...line];
  return (
    <section className="news-bar" aria-label={"Novedades de la beta, " + weekLabel(latestWeek.week)}>
      <span className="news-tag">Beta · Novedades</span>
      <div className="news-track" aria-hidden="true">
        <div className="news-run" style={{ animationDuration: line.length * 6 + "s" }}>
          {run.map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>
      <p className="sr-only">{line.join(". ")}.</p>
      <span className="news-hint">
        Ábrelas en <span aria-hidden="true">🔔</span>
        <span className="sr-only">la campana de arriba</span>
      </span>
    </section>
  );
}

import { useEffect, useState } from "react";
import { visits, type VisitReport } from "../account";

const spans = [
  ["today", "Hoy"],
  ["week", "7 días"],
  ["month", "30 días"],
  ["total", "Desde el inicio"],
] as const;
const shortDay = (day: string) => {
  const [, m, d] = day.split("-").map(Number);
  return d + "/" + m;
};

/**
 * How many come to FretLab, for whoever manages it: visits (a browser opening the app, once per
 * sitting), devices and people with an account. Your own visits do not count.
 */
export function Visits() {
  const [report, setReport] = useState<VisitReport | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    visits().then(setReport, () => setFailed(true));
  }, []);
  if (failed) return <p className="muted">No puedo leer las visitas ahora.</p>;
  if (!report) return <p className="muted">Contando visitas…</p>;
  const top = Math.max(1, ...report.days.map((d) => d.visits));
  return (
    <section className="visits" aria-labelledby="visits-title">
      <h3 id="visits-title">Visitas</h3>
      <dl className="visit-spans">
        {spans.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              <strong>{report[key].visits}</strong>
              <span>
                {report[key].visitors} {report[key].visitors === 1 ? "dispositivo" : "dispositivos"} ·{" "}
                {report[key].members} con cuenta
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="visit-days" role="img" aria-label="Visitas de los últimos treinta días">
        {report.days.map((d) => (
          <span
            key={d.day}
            title={`${shortDay(d.day)}: ${d.visits} visitas, ${d.visitors} dispositivos, ${d.members} con cuenta`}
            style={{ height: Math.max(2, (d.visits / top) * 100) + "%" }}
            className={d.visits ? "" : "empty"}
          />
        ))}
      </div>
      <p className="muted visit-note">
        Últimos 30 días. Una visita es abrir FretLab en un navegador; las tuyas no cuentan.
      </p>
    </section>
  );
}

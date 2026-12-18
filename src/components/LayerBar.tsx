import { useMemo, type ReactNode } from "react";
import { pc } from "../theory";
import { groundOf, grounds, inventory, layers, zones, type Ornament, type Setup } from "../layers";
import { spellIn } from "../harmonic-map";

const ornaments: [Ornament, string][] = [
  ["none", "Sin adornos"],
  ["chord", "De la tríada"],
  ["scale", "De la escala"],
];
/**
 * Takes the place of the region bar in the lessons by layers: how many notes of each chord, over
 * which progression and in which zone. Everything below follows these four controls.
 */
export function LayerBar({
  setup,
  onChange,
  thread = false,
  children,
}: {
  setup: Setup;
  onChange: (change: Partial<Setup>) => void;
  /** Show the choice of one note per chord and its ornaments. */
  thread?: boolean;
  children?: ReactNode;
}) {
  const tonic = pc(groundOf(setup.ground).root + setup.delta);
  const list = useMemo(() => inventory(setup), [setup.ground, setup.delta]);
  const chosen = setup.thread ?? [null, null, null, null];
  return (
    <section className="region-bar layer-bar" aria-label="Capa, progresión y zona">
      <div className="region-bar-row">
        <div className="layer-switch" role="group" aria-label="Capa: notas de cada acorde">
          {layers.map((l) => (
            <button
              key={l.size}
              type="button"
              aria-pressed={setup.size === l.size}
              data-inside={setup.size > l.size || undefined}
              title={"Notas disponibles: " + l.short}
              onClick={() => onChange({ size: l.size })}
            >
              {l.name}
            </button>
          ))}
        </div>
        <label>
          Progresión
          <select value={setup.ground} onChange={(e) => onChange({ ground: e.target.value })}>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tonalidad
          <select
            value={tonic}
            onChange={(e) => onChange({ delta: pc(+e.target.value - groundOf(setup.ground).root) })}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {spellIn(i, i)}
              </option>
            ))}
          </select>
        </label>
        <div className="region-bar-presets" role="group" aria-label="Zona del mástil">
          <span>Zona</span>
          {zones(tonic).map((z, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={setup.zone === i}
              aria-label={"Zona " + (i + 1) + ", trastes " + z.start + " a " + z.end}
              title={
                "Trastes " + z.start + "–" + z.end + " · alrededor de la forma de " + z.form + " (CAGED)"
              }
              onClick={() => onChange({ zone: i })}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <ul className="layer-notes" aria-label="Notas disponibles en cada acorde">
        {list
          .filter((c) => !c.repeated || thread)
          .map((c) => (
            <li key={c.bar}>
              <strong>{c.name}</strong>
              {c.notes.map((n, i) => (
                <span
                  key={n.degree}
                  className={["role-root", "role-guide", "role-chord"][i]}
                  data-out={i >= setup.size || undefined}
                  data-new={i === setup.size - 1 || undefined}
                >
                  {n.note}
                  <small>{n.degree}</small>
                </span>
              ))}
              {thread && (
                <select
                  aria-label={"Nota del hilo en el compás " + (c.bar + 1) + ", " + c.name}
                  value={chosen[c.bar] ?? ""}
                  onChange={(e) =>
                    onChange({
                      thread: chosen.map((x, i) =>
                        i === c.bar ? (e.target.value === "" ? null : +e.target.value) : x,
                      ),
                    })
                  }
                >
                  <option value="">La más cercana</option>
                  {c.notes.slice(0, setup.size).map((n, i) => (
                    <option key={n.degree} value={i}>
                      {n.note} · {n.degree}
                    </option>
                  ))}
                </select>
              )}
            </li>
          ))}
      </ul>
      {thread && (
        <div className="region-bar-row">
          <div className="region-bar-presets" role="group" aria-label="Adornos hacia cada llegada">
            <span>Adornos</span>
            {ornaments.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={setup.ornament === id}
                onClick={() => onChange({ ornament: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {children}
    </section>
  );
}

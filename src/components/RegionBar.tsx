import type { ReactNode } from "react";
import { spellIn } from "../harmonic-map";
import { usePreference } from "../preferences";
import { Region, presets } from "./Region";

const frets = Array.from({ length: 25 }, (_, f) => (
  <option key={f} value={f}>
    {f}
  </option>
));
const stringSummary = (strings: number[]) =>
  strings.length === 6 ? "" : strings.length ? "cuerdas " + strings.join(", ") : "sin cuerdas";

/**
 * Key and frets in one row above the neck. The drawing opens at full width, so that every fret
 * is wide enough to point at it.
 */
export function RegionBar({
  min,
  max,
  onChange,
  strings,
  onStrings,
  root,
  onRoot,
  tool,
  children,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  strings?: number[];
  onStrings?: (strings: number[]) => void;
  /** Sounding tonic. Omit it where the tool has its own selector. */
  root?: number;
  onRoot?: (root: number) => void;
  /** One more control in the same row. */
  tool?: ReactNode;
  children?: ReactNode;
}) {
  const [open, setOpen] = usePreference("region.open", false);
  return (
    <section className="region-bar" aria-label="Tonalidad y región del mástil">
      <div className="region-bar-row">
        {root !== undefined && onRoot && (
          <label>
            Tonalidad
            <select value={root} onChange={(e) => onRoot(+e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>
                  {spellIn(i, i)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="region-bar-range" role="group" aria-label="Trastes">
          <label>
            Del traste
            <select value={min} onChange={(e) => onChange(+e.target.value, Math.max(+e.target.value, max))}>
              {frets}
            </select>
          </label>
          <label>
            al
            <select
              aria-label="Último traste"
              value={max}
              onChange={(e) => onChange(Math.min(+e.target.value, min), +e.target.value)}
            >
              {frets}
            </select>
          </label>
        </div>
        <div className="region-bar-presets" role="group" aria-label="Posiciones rápidas">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              title={p.title}
              aria-pressed={min === p.range[0] && max === p.range[1]}
              onClick={() => onChange(...p.range)}
            >
              {p.label}
            </button>
          ))}
        </div>
        {tool}
        <button type="button" className="region-bar-draw" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Cerrar el mapa" : "Marcar en el mapa"}
          {strings && strings.length < 6 ? " · " + stringSummary(strings) : ""}
        </button>
      </div>
      {open && <Region min={min} max={max} onChange={onChange} strings={strings} onStrings={onStrings} />}
      {children}
    </section>
  );
}

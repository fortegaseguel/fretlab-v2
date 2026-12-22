import type { ReactNode } from "react";
import { spellIn } from "../harmonic-map";
import { usePreference } from "../preferences";
import { Region } from "./Region";

const stringSummary = (strings: number[]) =>
  strings.length === 6 ? "" : strings.length ? "cuerdas " + strings.join(", ") : "sin cuerdas";

/**
 * Key and frets in one row above the neck: a thin copy of the whole neck whose window is dragged by
 * its edges to resize it and by its middle to move it. Strings open in the full map.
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
        <div className="region-bar-range">
          <Region min={min} max={max} onChange={onChange} slim />
          <span className="region-bar-readout" aria-hidden="true">
            {min === max ? "Traste " + min : "Trastes " + min + "–" + max}
          </span>
        </div>
        {tool}
        {onStrings && (
          <button
            type="button"
            className="region-bar-draw"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Cerrar cuerdas" : "Cuerdas"}
            {strings && strings.length < 6 ? " · " + stringSummary(strings) : ""}
          </button>
        )}
      </div>
      {open && onStrings && (
        <Region min={min} max={max} onChange={onChange} strings={strings} onStrings={onStrings} />
      )}
      {children}
    </section>
  );
}

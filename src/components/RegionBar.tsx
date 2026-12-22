import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { spellIn } from "../harmonic-map";
import { usePreference } from "../preferences";
import { Region } from "./Region";

const stringSummary = (strings: number[]) =>
  strings.length === 6 ? "" : strings.length ? "cuerdas " + strings.join(", ") : "sin cuerdas";

/** The dock under the nearest neck: searched from the bar outwards, so each view takes its own. */
function useNeckDock() {
  const here = useRef<HTMLElement>(null);
  const [dock, setDock] = useState<Element | null>(null);
  useLayoutEffect(() => {
    const find = () => {
      for (let el = here.current?.parentElement; el; el = el.parentElement) {
        const found = el.querySelector(".neck-dock");
        if (found) return found;
        if (el.tagName === "MAIN" || el.tagName === "DIALOG") break;
      }
      return null;
    };
    setDock(find());
    // Necks come and go when a tool or a lesson changes: look again, at most once per tick.
    let timer = 0;
    const watch = new MutationObserver(() => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        setDock(find());
      }, 30);
    });
    const scope = here.current?.closest("main, dialog") ?? document.body;
    watch.observe(scope, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);
  // A dock that left the page is no dock: fall back to the row until the new neck is found.
  return [here, dock?.isConnected ? dock : null] as const;
}

/**
 * Key and frets: a thin copy of the whole neck whose window is dragged by its edges to resize it and
 * by its middle to move it. It sits right under the neck it shapes; the key, the tool and the strings
 * stay in one row above. Strings open in the full map.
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
  const [here, dock] = useNeckDock();
  const range = (
    <div className="region-bar-range">
      <Region min={min} max={max} onChange={onChange} slim />
      <span className="region-bar-readout" aria-hidden="true">
        {min === max ? "Traste " + min : "Trastes " + min + "–" + max}
      </span>
    </div>
  );
  const hasRoot = root !== undefined && onRoot;
  const empty = dock && !hasRoot && !tool && !onStrings && !children;
  return (
    <section
      ref={here}
      className={"region-bar" + (dock ? " docked" : "") + (empty ? " empty" : "")}
      aria-label="Tonalidad y región del mástil"
    >
      {dock && createPortal(<div className="region-dock">{range}</div>, dock)}
      <div className="region-bar-row">
        {hasRoot && (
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
        {!dock && range}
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

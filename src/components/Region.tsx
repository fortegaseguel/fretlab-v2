import { inlays } from "./inlays";
import { useRef, useState, type KeyboardEvent } from "react";

/**
 * Neck scope: a miniature of the whole neck on which the student draws the
 * working window and switches strings on and off, with the same string rail the
 * full fretboard uses. Strings are numbered as on the guitar: 1 is the high E.
 * Dragging anywhere draws a window; its edges resize it and the bar on top moves it.
 * The exact frets can always be chosen by number.
 */
const stringNames = ["e", "B", "G", "D", "A", "E"];

export const presets: { label: string; title: string; range: [number, number] }[] = [
  { label: "Abierta", title: "Posición abierta, trastes 0–4", range: [0, 4] },
  { label: "III", title: "Posición III, trastes 3–7", range: [3, 7] },
  { label: "V", title: "Posición V, trastes 5–9", range: [5, 9] },
  { label: "VII", title: "Posición VII, trastes 7–11", range: [7, 11] },
  { label: "XII", title: "Posición XII, trastes 12–16", range: [12, 16] },
  { label: "0–12", title: "Primera octava del mástil", range: [0, 12] },
  { label: "Todo", title: "Todo el mástil", range: [0, 24] },
];

/** A tap without dragging brings the nearest edge to that fret. */
export function tapRegion(n: number, min: number, max: number): [number, number] {
  if (n <= min) return [n, max];
  if (n >= max) return [min, n];
  return n - min <= max - n ? [n, max] : [min, n];
}
export function Region({
  min: chosenMin,
  max: chosenMax,
  onChange,
  strings,
  onStrings,
  limit = 24,
  slim = false,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  strings?: number[];
  onStrings?: (strings: number[]) => void;
  limit?: number;
  /** One thin strip without strings or help: the region control of every screen. */
  slim?: boolean;
}) {
  const drag = useRef<{
    mode: "left" | "right" | "move" | "new";
    start: number;
    min: number;
    max: number;
    moved: boolean;
  } | null>(null);
  // The lesson is fingered again on release, not at every fret crossed while dragging.
  const [draft, setDraft] = useState<[number, number] | null>(null);
  const [min, max] = draft ?? [chosenMin, chosenMax];
  const index = (x: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    return Math.max(0, Math.min(limit, Math.floor(((x - rect.left) / rect.width) * (limit + 1))));
  };
  const enabled = (n: number) => !strings || strings.includes(n);
  const toggle = (n: number) => {
    if (!strings || !onStrings) return;
    onStrings(strings.includes(n) ? strings.filter((x) => x !== n) : [...strings, n].sort((a, b) => a - b));
  };
  const keys = (edge: "left" | "right" | "move") => (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const to = e.key === "Home" ? 0 : limit;
      if (edge === "left") onChange(Math.min(to, max), max);
      else if (edge === "right") onChange(min, Math.max(to, min));
      else onChange(e.key === "Home" ? 0 : limit - (max - min), e.key === "Home" ? max - min : limit);
      return;
    }
    if (!step) return;
    e.preventDefault();
    if (edge === "left") onChange(Math.max(0, Math.min(max, min + step)), max);
    else if (edge === "right") onChange(min, Math.min(limit, Math.max(min, max + step)));
    else {
      const a = Math.max(0, Math.min(limit - (max - min), min + step));
      onChange(a, a + max - min);
    }
  };
  return (
    <div className={slim ? "neck-scope slim" : "neck-scope"}>
      <div className="neck-scope-body">
        {!slim && strings && onStrings && (
          <div className="neck-scope-strings" role="group" aria-label="Cuerdas que suenan">
            {stringNames.map((name, i) => (
              <button
                key={i}
                type="button"
                className="string-switch"
                aria-pressed={enabled(i + 1)}
                aria-label={"Cuerda " + (i + 1) + " · " + name.toUpperCase()}
                title={(enabled(i + 1) ? "Silenciar" : "Activar") + " la cuerda " + (i + 1)}
                onClick={() => toggle(i + 1)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div className="neck-scope-track">
          <div
            className="neck-scope-map"
            style={{ gridTemplateColumns: `repeat(${limit + 1}, minmax(0, 1fr))` }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const n = index(e.clientX, e.currentTarget);
              const handle = (e.target as HTMLElement).dataset.handle;
              const mode =
                handle === "left" || handle === "right" || handle === "move" ? handle : ("new" as const);
              drag.current = { mode, start: n, min, max, moved: false };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const n = index(e.clientX, e.currentTarget);
              if (n === d.start && !d.moved) return;
              d.moved = true;
              if (d.mode === "left") setDraft([Math.min(n, d.max), d.max]);
              else if (d.mode === "right") setDraft([d.min, Math.max(n, d.min)]);
              else if (d.mode === "new") setDraft([Math.min(d.start, n), Math.max(d.start, n)]);
              else {
                const w = d.max - d.min;
                const a = Math.max(0, Math.min(limit - w, d.min + n - d.start));
                setDraft([a, a + w]);
              }
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              if (!d) return;
              const next = d.moved ? draft : d.mode === "new" ? tapRegion(d.start, d.min, d.max) : null;
              setDraft(null);
              if (next && (next[0] !== chosenMin || next[1] !== chosenMax)) onChange(...next);
            }}
            onPointerCancel={() => {
              drag.current = null;
              setDraft(null);
            }}
          >
            {!slim &&
              stringNames.map((_, s) => (
                <i
                  key={"s" + s}
                  className="neck-scope-string"
                  data-off={!enabled(s + 1) || undefined}
                  style={{ top: ((s + 0.5) / 6) * 100 + "%", height: 1 + s * 0.35 + "px" }}
                />
              ))}
            {Array.from({ length: limit + 1 }, (_, f) => (
              <span
                key={f}
                className="neck-scope-fret"
                data-in={(f >= min && f <= max) || undefined}
                data-nut={f === 0 || undefined}
              >
                {inlays.includes(f) && <b className="inlay" />}
                {(f === 12 || f === 24) && (
                  <>
                    <b className="inlay up" />
                    <b className="inlay down" />
                  </>
                )}
              </span>
            ))}
            <div
              className="neck-scope-window"
              style={{
                left: (min / (limit + 1)) * 100 + "%",
                width: ((max - min + 1) / (limit + 1)) * 100 + "%",
              }}
            >
              <span
                data-handle="left"
                role="slider"
                tabIndex={0}
                aria-label="Primer traste de la región"
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={min}
                onKeyDown={keys("left")}
              />
              <span
                className="neck-scope-grip"
                data-handle="move"
                role="slider"
                tabIndex={0}
                aria-label="Mover la región"
                aria-valuemin={0}
                aria-valuemax={limit - (max - min)}
                aria-valuenow={min}
                aria-valuetext={"Trastes " + min + " a " + max}
                onKeyDown={keys("move")}
              />
              <span
                data-handle="right"
                role="slider"
                tabIndex={0}
                aria-label="Último traste de la región"
                aria-valuemin={min}
                aria-valuemax={limit}
                aria-valuenow={max}
                onKeyDown={keys("right")}
              />
            </div>
          </div>
          <div
            className="neck-scope-numbers"
            style={{ gridTemplateColumns: `repeat(${limit + 1}, minmax(0, 1fr))` }}
            aria-hidden="true"
          >
            {Array.from({ length: limit + 1 }, (_, f) => (
              <small key={f} data-in={(f >= min && f <= max) || undefined}>
                {f % 2 === 1 || f === 0 || f === 12 || f === 24 ? f : ""}
              </small>
            ))}
          </div>
        </div>
      </div>
      {!slim && strings && onStrings && strings.length < 6 && (
        <div className="neck-scope-presets">
          <button type="button" className="neck-scope-all" onClick={() => onStrings([1, 2, 3, 4, 5, 6])}>
            Todas las cuerdas
          </button>
        </div>
      )}
      {!slim && (
        <small className="neck-scope-hint">
          Arrastra sobre el mástil para marcar los trastes, toca un traste para acercar el borde más próximo o
          mueve la región con la barra superior.{strings ? " La letra de una cuerda la silencia." : ""}
        </small>
      )}
    </div>
  );
}

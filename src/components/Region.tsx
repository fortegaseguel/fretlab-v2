import { useRef, type KeyboardEvent } from "react";

/**
 * Neck scope: a miniature of the whole neck on which the student draws the
 * working window and switches strings on and off, with the same string rail the
 * full fretboard uses. Strings are numbered as on the guitar: 1 is the high E.
 */
const stringNames = ["e", "B", "G", "D", "A", "E"];
const inlays = [3, 5, 7, 9, 15, 17, 19, 21];
const presets: { label: string; title: string; range: [number, number] }[] = [
  { label: "Abierta", title: "Posición abierta, trastes 0–4", range: [0, 4] },
  { label: "III", title: "Posición III, trastes 3–7", range: [3, 7] },
  { label: "V", title: "Posición V, trastes 5–9", range: [5, 9] },
  { label: "VII", title: "Posición VII, trastes 7–11", range: [7, 11] },
  { label: "XII", title: "Posición XII, trastes 12–16", range: [12, 16] },
  { label: "0–12", title: "Primera octava del mástil", range: [0, 12] },
  { label: "Todo", title: "Todo el mástil", range: [0, 24] },
];

export function Region({
  min,
  max,
  onChange,
  strings,
  onStrings,
  limit = 24,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  strings?: number[];
  onStrings?: (strings: number[]) => void;
  limit?: number;
}) {
  const drag = useRef<{
    mode: "left" | "right" | "move" | "new";
    start: number;
    min: number;
    max: number;
  } | null>(null);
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
  const count = strings?.length ?? 6;
  return (
    <div className="neck-scope">
      <div className="neck-scope-head">
        <strong>
          Trastes {min}–{max}
        </strong>
        <span>
          {max - min + 1} trastes{strings ? " · " + count + (count === 1 ? " cuerda" : " cuerdas") : ""}
        </span>
      </div>
      <div className="neck-scope-body">
        {strings && onStrings && (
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
                handle === "left"
                  ? "left"
                  : handle === "right"
                    ? "right"
                    : n >= min && n <= max
                      ? "move"
                      : "new";
              drag.current = { mode, start: n, min, max };
              e.currentTarget.setPointerCapture(e.pointerId);
              if (mode === "new") onChange(n, n);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const n = index(e.clientX, e.currentTarget);
              if (d.mode === "left") onChange(Math.min(n, d.max), d.max);
              else if (d.mode === "right") onChange(d.min, Math.max(n, d.min));
              else if (d.mode === "new") onChange(Math.min(d.start, n), Math.max(d.start, n));
              else {
                const w = d.max - d.min;
                const a = Math.max(0, Math.min(limit - w, d.min + n - d.start));
                onChange(a, a + w);
              }
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            {stringNames.map((_, s) => (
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
      <div className="neck-scope-presets" role="group" aria-label="Posiciones rápidas">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            title={p.title}
            aria-pressed={min === p.range[0] && max === p.range[1]}
            onClick={() => onChange(p.range[0], Math.min(limit, p.range[1]))}
          >
            {p.label}
          </button>
        ))}
        {strings && onStrings && strings.length < 6 && (
          <button type="button" className="neck-scope-all" onClick={() => onStrings([1, 2, 3, 4, 5, 6])}>
            Todas las cuerdas
          </button>
        )}
      </div>
      <small className="neck-scope-hint">
        Arrastra la ventana para moverla, sus bordes para ampliarla o una zona libre para dibujar otra. Toca
        la letra de una cuerda para silenciarla.
      </small>
    </div>
  );
}

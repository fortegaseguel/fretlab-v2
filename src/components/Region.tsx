import { useRef } from "react";
export function Region({
  min,
  max,
  onChange,
  limit = 24,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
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
  return (
    <div className="region-control">
      <div className="region-head">
        <strong>Región instrumental</strong>
        <span>
          {min}–{max} · {max - min + 1} posiciones
        </span>
      </div>
      <div
        className="region-map"
        aria-label="Selección gráfica de trastes"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const n = index(e.clientX, e.currentTarget);
          const target = e.target as HTMLElement;
          const mode =
            target.dataset.handle === "left"
              ? "left"
              : target.dataset.handle === "right"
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
        {Array.from({ length: limit + 1 }, (_, f) => (
          <span key={f} className={f >= min && f <= max ? "region-cell included" : "region-cell"}>
            <small>{f}</small>
            {[3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(f) && <i>{f === 12 || f === 24 ? "••" : "•"}</i>}
          </span>
        ))}
        <div
          className="region-selection"
          style={{
            left: (min / (limit + 1)) * 100 + "%",
            width: ((max - min + 1) / (limit + 1)) * 100 + "%",
          }}
        >
          <span data-handle="left" />
          <span data-handle="right" />
        </div>
      </div>
      <div className="region-actions">
        <button
          onClick={() => {
            const a = Math.max(0, min - 1);
            onChange(a, a + max - min);
          }}
          disabled={min === 0}
        >
          ←
        </button>
        <label>
          Desde{" "}
          <input
            type="number"
            min={0}
            max={max}
            value={min}
            onChange={(e) => onChange(Math.max(0, Math.min(max, +e.target.value)), max)}
          />
        </label>
        <label>
          Hasta{" "}
          <input
            type="number"
            min={min}
            max={limit}
            value={max}
            onChange={(e) => onChange(min, Math.min(limit, Math.max(min, +e.target.value)))}
          />
        </label>
        <button onClick={() => onChange(min + 1, max + 1)} disabled={max === limit}>
          →
        </button>
        <button onClick={() => onChange(0, limit)}>Completo</button>
        <button onClick={() => onChange(Math.min(min, limit - 4), Math.min(min, limit - 4) + 4)}>
          5 trastes
        </button>
      </div>
      <small>
        Arrastra el centro para mover la región, los bordes para ampliarla, o una zona libre para dibujar
        otra.
      </small>
    </div>
  );
}

import { isNarrow, scale } from "../zoom";
import { useState, useEffect, useRef, type ReactNode } from "react";
export function Workbench({
  left,
  center,
  right,
  className = "",
  leftLabel = "controles",
  rightLabel = "guía",
  storageKey = "fretlab.columns",
  defaultSizes = [240, 280],
  maxRatio = 0.23,
  foldOnNarrow = false,
}: {
  left: ReactNode;
  center: ReactNode;
  /** Omit it to give its width to the centre. */
  right?: ReactNode;
  className?: string;
  leftLabel?: string;
  rightLabel?: string;
  storageKey?: string;
  defaultSizes?: number[];
  maxRatio?: number;
  /** Start with the left column closed where it would push the centre down. */
  foldOnNarrow?: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const [sizes, setSizes] = useState<number[]>(() => {
      try {
        const x = JSON.parse(localStorage.getItem(storageKey) || "null");
        return Array.isArray(x) && x.length === 2 ? x : defaultSizes;
      } catch {
        return defaultSizes;
      }
    }),
    [showLeft, setLeft] = useState(() => !foldOnNarrow || !isNarrow(999)),
    [showRight, setRight] = useState(true);
  function resize(i: number, delta: number) {
    setSizes((old) => {
      const next = [...old];
      next[i] = Math.max(180, Math.min(460, old[i] + delta));
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }
  function handle(i: number) {
    return (
      <button
        className="column-handle"
        aria-label={"Redimensionar " + (i === 0 ? leftLabel : rightLabel)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            resize(i, (e.movementX / scale()) * (i === 0 ? 1 : -1));
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            resize(i, (e.key === "ArrowRight" ? 10 : -10) * (i === 0 ? 1 : -1));
          }
        }}
      />
    );
  }
  const sideWidth = (i: number) => Math.min(sizes[i], Math.floor(width * maxRatio));
  const compact = width < 980;
  const medium = width >= 980 && width < 1250;
  const hasRight = right !== undefined && right !== null;
  const dockRight = hasRight && showRight && !compact && !medium;
  const dockLeft = showLeft && !compact;
  return (
    <div className={"workspace-frame " + className} ref={viewport}>
      <div className="workspace-toolbar" role="toolbar" aria-label="Paneles">
        <span className="toolbar-label">Paneles</span>
        <button aria-pressed={showLeft} onClick={() => setLeft(!showLeft)}>
          {leftLabel[0].toUpperCase() + leftLabel.slice(1)}
        </button>
        {hasRight && (
          <button aria-pressed={showRight} onClick={() => setRight(!showRight)}>
            {rightLabel[0].toUpperCase() + rightLabel.slice(1)}
          </button>
        )}
        <button
          aria-label="Restaurar distribución de paneles"
          onClick={() => {
            setSizes(defaultSizes);
            setLeft(true);
            setRight(true);
            localStorage.removeItem(storageKey);
          }}
        >
          Restaurar
        </button>
      </div>
      <div
        className={"workbench " + (compact ? "layout-compact" : medium ? "layout-medium" : "layout-wide")}
        style={{
          gridTemplateColumns: [
            ...(dockLeft ? [sideWidth(0) + "px", "6px"] : []),
            "minmax(0,1fr)",
            ...(dockRight ? ["6px", sideWidth(1) + "px"] : []),
          ].join(" "),
        }}
      >
        {showLeft && (
          <>
            <div className="workbench-side workbench-left">{left}</div>
            {dockLeft && handle(0)}
          </>
        )}
        <div className="workbench-center">{center}</div>
        {hasRight && showRight && (
          <>
            {dockRight && handle(1)}
            <div className="workbench-side workbench-right">{right}</div>
          </>
        )}
      </div>
    </div>
  );
}

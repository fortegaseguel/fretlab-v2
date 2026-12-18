import { useState, useEffect, useRef, type ReactNode } from "react";
export function Workbench({ left, center, right }: { left: ReactNode; center: ReactNode; right: ReactNode }) {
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
        const x = JSON.parse(localStorage.getItem("fretlab.columns") || "null");
        return Array.isArray(x) && x.length === 2 ? x : [240, 280];
      } catch {
        return [240, 280];
      }
    }),
    [showLeft, setLeft] = useState(true),
    [showRight, setRight] = useState(true);
  function resize(i: number, delta: number) {
    setSizes((old) => {
      const next = [...old];
      next[i] = Math.max(180, Math.min(420, old[i] + delta));
      localStorage.setItem("fretlab.columns", JSON.stringify(next));
      return next;
    });
  }
  function handle(i: number) {
    return (
      <button
        className="column-handle"
        aria-label={"Redimensionar " + (i === 0 ? "controles" : "guía")}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(i, e.movementX * (i === 0 ? 1 : -1));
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
  const sideWidth = (i: number) => Math.min(sizes[i], Math.floor(width * 0.23));
  const compact = width < 980;
  const medium = width >= 980 && width < 1250;
  const dockRight = showRight && !compact && !medium;
  const dockLeft = showLeft && !compact;
  return (
    <div className="workspace-frame" ref={viewport}>
      <div className="workspace-toolbar">
        <button onClick={() => setLeft(!showLeft)}>{showLeft ? "Ocultar" : "Mostrar"} controles</button>
        <button onClick={() => setRight(!showRight)}>{showRight ? "Ocultar" : "Mostrar"} guía</button>
        <button
          onClick={() => {
            setSizes([240, 280]);
            setLeft(true);
            setRight(true);
            localStorage.removeItem("fretlab.columns");
          }}
        >
          Restaurar layout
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
        {showRight && (
          <>
            {dockRight && handle(1)}
            <div className="workbench-side workbench-right">{right}</div>
          </>
        )}
      </div>
    </div>
  );
}

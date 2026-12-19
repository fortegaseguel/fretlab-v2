import { isNarrow, rectOf, scale, view } from "../zoom";
import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * A transport that floats over the page so the player stays in reach while the
 * student scrolls to the neck, the tablature or the tutor. It follows FretLab
 * V1's floating transport: draggable by pointer or arrow keys, three sizes,
 * position remembered, and hidden while its lesson panel is hidden. It can also
 * be docked back into the page.
 */
export type TransportMode = "docked" | "minimized" | "compact" | "expanded";
type Point = { x: number; y: number };
type Preference = { mode: TransportMode; point?: Point };
const storageKey = "fretlab.floating-transport";
const margin = 8;

function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (["docked", "minimized", "compact", "expanded"].includes(saved?.mode)) {
      const p = saved.point;
      return {
        mode: saved.mode,
        point: Number.isFinite(p?.x) && Number.isFinite(p?.y) ? p : undefined,
      };
    }
  } catch {
    // Storage can be unavailable in private contexts.
  }
  return { mode: "compact" };
}

/* Only one transport floats at a time: the first visible one in document order. */
const owners = new Set<HTMLElement>();
const listeners = new Set<() => void>();
let owner: HTMLElement | null = null;
function elect() {
  const visible = [...owners].filter((n) => !n.closest("[hidden], details:not([open])") && n.isConnected);
  visible.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const next = visible[0] ?? null;
  if (next !== owner) {
    owner = next;
    listeners.forEach((l) => l());
  }
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function FloatingTransport({
  label,
  playing,
  onToggle,
  children,
}: {
  label: string;
  playing: boolean;
  onToggle: () => void;
  children: (mode: TransportMode) => ReactNode;
}) {
  const [preference, setPreference] = useState(readPreference);
  const anchor = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const restore = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; offset: Point } | null>(null);
  const focusAfterChange = useRef(false);
  const current = useSyncExternalStore(subscribe, () => owner);
  const floating = !!anchor.current && current === anchor.current && preference.mode !== "docked";

  function save(next: Preference) {
    setPreference(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Current-session changes still apply.
    }
  }
  function changeMode(mode: TransportMode) {
    focusAfterChange.current = true;
    save({ ...preference, mode });
  }

  useLayoutEffect(() => {
    const node = anchor.current;
    if (!node) return;
    owners.add(node);
    const observer = new MutationObserver(elect);
    for (let parent = node.parentElement; parent; parent = parent.parentElement)
      observer.observe(parent, { attributes: true, attributeFilter: ["hidden", "open"] });
    elect();
    return () => {
      observer.disconnect();
      owners.delete(node);
      elect();
    };
  }, []);

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node || !floating) return;
    function position() {
      if (!node) return;
      const w = node.offsetWidth,
        h = node.offsetHeight;
      // On a phone it rests above the main navigation.
      const bottom = isNarrow(760) ? 72 : 16;
      const top = preference.point?.y ?? view().height - h - bottom;
      const left = preference.point?.x ?? (view().width - w) / 2;
      node.style.left = Math.max(margin, Math.min(left, view().width - w - margin)) + "px";
      node.style.top = Math.max(margin, Math.min(top, view().height - h - margin)) + "px";
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(node);
    window.addEventListener("resize", position);
    if (focusAfterChange.current) {
      focusAfterChange.current = false;
      (preference.mode === "minimized" ? restore.current : handle.current)?.focus({ preventScroll: true });
    }
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
    };
  }, [preference, floating]);

  const move = (point: Point, persist: boolean) => {
    const rect = frame.current && rectOf(frame.current);
    if (!rect) return;
    const next = {
      ...preference,
      point: {
        x: Math.max(margin, Math.min(point.x, view().width - rect.width - margin)),
        y: Math.max(margin, Math.min(point.y, view().height - rect.height - margin)),
      },
    };
    persist ? save(next) : setPreference(next);
  };

  const sizeButtons = (
    <>
      <button
        type="button"
        className="ft-icon"
        aria-label={preference.mode === "expanded" ? "Contraer reproductor" : "Expandir reproductor"}
        aria-expanded={preference.mode === "expanded"}
        title={preference.mode === "expanded" ? "Contraer" : "Ampliar · sonido, mezcla y práctica"}
        onClick={() => changeMode(preference.mode === "expanded" ? "compact" : "expanded")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {preference.mode === "expanded" ? (
            <path d="M4 14h6v6M20 10h-6V4" />
          ) : (
            <path d="M14 4h6v6M10 20H4v-6" />
          )}
        </svg>
      </button>
      <button
        type="button"
        className="ft-icon"
        aria-label="Acoplar el reproductor en la página"
        title="Acoplar en la página"
        onClick={() => changeMode("docked")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M4 15h16" />
        </svg>
      </button>
      <button
        type="button"
        className="ft-icon"
        aria-label="Minimizar reproductor"
        title="Minimizar"
        onClick={() => changeMode("minimized")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 12h12" />
        </svg>
      </button>
    </>
  );

  return (
    <>
      <span className="floating-transport-anchor" aria-hidden="true" ref={anchor} />
      {!floating ? (
        <div className="docked-transport">
          {children("docked")}
          {current === anchor.current && (
            <button type="button" className="ft-undock" onClick={() => changeMode("compact")}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <path d="M9 15l6-6M10 9h5v5" />
              </svg>
              Hacer flotante
            </button>
          )}
        </div>
      ) : (
        <div className="floating-transport-placeholder" role="note">
          El reproductor está flotando.{" "}
          <button type="button" onClick={() => changeMode("docked")}>
            Acoplarlo aquí
          </button>
        </div>
      )}
      {floating &&
        createPortal(
          <section ref={frame} className="floating-transport" aria-label={label} data-mode={preference.mode}>
            {preference.mode === "minimized" ? (
              <div className="ft-minimized">
                <button
                  type="button"
                  className="ft-play"
                  aria-label={playing ? "Pausar" : "Reproducir"}
                  onClick={onToggle}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {playing ? <path d="M8 5v14M16 5v14" /> : <path d="M7 4.5v15l12-7.5z" />}
                  </svg>
                </button>
                <button
                  ref={restore}
                  type="button"
                  className="ft-icon"
                  aria-label="Restaurar reproductor"
                  title="Restaurar"
                  onClick={() => changeMode("compact")}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14 4h6v6M10 20H4v-6" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="ft-body">
                <button
                  ref={handle}
                  type="button"
                  className="ft-handle"
                  aria-label="Mover reproductor"
                  title="Arrastra o usa las flechas"
                  onPointerDown={(e) => {
                    if (e.button !== 0 || drag.current) return;
                    const rect = frame.current && rectOf(frame.current);
                    if (!rect) return;
                    drag.current = {
                      id: e.pointerId,
                      offset: { x: e.clientX / scale() - rect.left, y: e.clientY / scale() - rect.top },
                    };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    const g = drag.current;
                    if (!g || g.id !== e.pointerId) return;
                    move({ x: e.clientX / scale() - g.offset.x, y: e.clientY / scale() - g.offset.y }, false);
                  }}
                  onLostPointerCapture={(e) => {
                    if (drag.current?.id !== e.pointerId) return;
                    drag.current = null;
                    const rect = frame.current && rectOf(frame.current);
                    if (rect) move({ x: rect.left, y: rect.top }, true);
                  }}
                  onKeyDown={(e) => {
                    const offsets: Record<string, Point> = {
                      ArrowLeft: { x: -16, y: 0 },
                      ArrowRight: { x: 16, y: 0 },
                      ArrowUp: { x: 0, y: -16 },
                      ArrowDown: { x: 0, y: 16 },
                    };
                    const o = offsets[e.key];
                    const rect = frame.current && rectOf(frame.current);
                    if (!o || !rect) return;
                    e.preventDefault();
                    move({ x: rect.left + o.x, y: rect.top + o.y }, true);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {[6, 12, 18].flatMap((y) =>
                      [9, 15].map((x) => <circle key={x + ":" + y} cx={x} cy={y} r="1.4" />),
                    )}
                  </svg>
                </button>
                <div className="ft-content">{children(preference.mode)}</div>
                <div className="ft-window">{sizeButtons}</div>
              </div>
            )}
          </section>,
          document.body,
        )}
    </>
  );
}

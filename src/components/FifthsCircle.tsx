import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { circleDegrees } from "../harmony-maps";
import { chordName, spellIn, type HarmonySpan } from "../harmonic-map";
import { circleMove, circlePoints, circleSteps, numeral } from "../circle-path";
import { pc } from "../theory";

const R = 64,
  RING = 88,
  C = 100;
const at = (i: number, r = R) => {
  const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
/** Where a pitch class sits on the circle of absolute notes, C at the top. */
const absIndex = (n: number) => (pc(n) * 7) % 12;
/** Curved arrow from one point of the circle to another, bending toward the centre. */
function arc(from: number, to: number) {
  const [x1, y1] = at(from, R - 15),
    [x2, y2] = at(to, R - 15);
  const mx = (x1 + x2) / 2,
    my = (y1 + y2) / 2;
  const qx = mx + (C - mx) * 0.45,
    qy = my + (C - my) * 0.45;
  return `M${x1},${y1} Q${qx},${qy} ${x2},${y2}`;
}

/**
 * The progression on the circle of fifths, in degrees of the key. The inner ring is the degrees,
 * fixed with home at the top; the outer ring is the notes, and turns to put the tonic on top.
 * The chord that sounds now is lit and the arrow shows where it goes. It can be walked chord by
 * chord, turned to another key, and, with onPoint, walked freely by touching the degrees.
 */
export function FifthsCircle({
  harmony,
  tonic,
  current,
  onChord,
  onTonic,
  onPoint,
  compact = false,
  className = "",
}: {
  harmony: HarmonySpan[];
  tonic: number;
  /** Index in harmony of the chord that sounds now. */
  current?: number;
  onChord?: (index: number) => void;
  /** Turning the ring changes the key. */
  onTonic?: (tonic: number) => void;
  /** Touching any degree, for walking freely. Receives semitones above the tonic. */
  onPoint?: (degree: number) => void;
  compact?: boolean;
  className?: string;
}) {
  const points = circlePoints(harmony, tonic);
  const steps = circleSteps(harmony, tonic);
  const now = current !== undefined ? harmony[current] : undefined;
  const nextIndex =
    current !== undefined
      ? harmony.findIndex((h, i) => i > current && pc(h.root) !== pc(harmony[current].root))
      : -1;
  const next = nextIndex >= 0 ? harmony[nextIndex] : undefined;
  const move = now && next ? circleMove(now, next, tonic) : undefined;
  const nowIndex = now ? points.find((p) => p.chord === chordName(now, tonic))?.index : undefined;

  // The ring keeps turning the short way: its angle accumulates instead of jumping back.
  const [angle, setAngle] = useState(-absIndex(tonic) * 30);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ pointer: number; angle: number } | null>(null);
  useEffect(() => {
    setAngle((a) => {
      const target = -absIndex(tonic) * 30;
      const delta = ((((target - a) % 360) + 540) % 360) - 180;
      return a + delta;
    });
  }, [tonic]);
  const pointerAngle = (e: ReactPointerEvent<SVGElement>) => {
    const box = (
      e.currentTarget.ownerSVGElement ?? (e.currentTarget as unknown as SVGSVGElement)
    ).getBoundingClientRect();
    return (
      (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI
    );
  };
  const turn = (by: number) => onTonic?.(pc(tonic + by * 7));
  const shown = drag ?? angle;

  // Walking: the chord before and after the current one, skipping repeats of the same root.
  const changes = harmony
    .map((h, i) => i)
    .filter((i) => i === 0 || pc(harmony[i].root) !== pc(harmony[i - 1].root));
  const here = current === undefined ? -1 : changes.filter((i) => i <= current).length - 1;
  const walk = (by: number) => {
    if (!onChord || !changes.length) return;
    const to = here < 0 ? (by > 0 ? 0 : changes.length - 1) : (here + by + changes.length) % changes.length;
    onChord(changes[to]);
  };

  return (
    <figure className={"fifths-circle" + (compact ? " compact" : "") + (className ? " " + className : "")}>
      <svg
        viewBox="0 0 200 200"
        role="img"
        tabIndex={0}
        aria-label={
          "La progresión en el círculo de quintas" +
          (onChord ? ". Flechas izquierda y derecha para recorrerla" : "") +
          (onTonic ? "; arriba y abajo para girar la tonalidad" : "")
        }
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") walk(1);
          else if (e.key === "ArrowLeft") walk(-1);
          else if (e.key === "ArrowUp" && onTonic) turn(1);
          else if (e.key === "ArrowDown" && onTonic) turn(-1);
          else return;
          e.preventDefault();
        }}
      >
        <defs>
          <marker
            id="fifths-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0,0 L10,5 L0,10 z" />
          </marker>
        </defs>
        {/* The notes: a ring that turns, by dragging or by the buttons. */}
        <g
          className={"note-ring" + (drag !== null ? " dragging" : "") + (onTonic ? " turnable" : "")}
          style={{ transform: `rotate(${shown}deg)`, transformOrigin: `${C}px ${C}px` }}
          onPointerDown={
            onTonic
              ? (e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start.current = { pointer: pointerAngle(e), angle };
                  setDrag(angle);
                }
              : undefined
          }
          onPointerMove={
            onTonic
              ? (e) => {
                  if (!start.current) return;
                  setDrag(start.current.angle + pointerAngle(e) - start.current.pointer);
                }
              : undefined
          }
          onPointerUp={
            onTonic
              ? () => {
                  if (!start.current || drag === null) return;
                  const turned = Math.round((drag - start.current.angle) / 30);
                  start.current = null;
                  setDrag(null);
                  // Turning the ring clockwise brings the note on the left to the top: a fifth down.
                  if (turned) turn(-turned);
                }
              : undefined
          }
        >
          <circle className="ring-band" cx={C} cy={C} r={RING} />
          {Array.from({ length: 12 }, (_, k) => {
            const note = (k * 7) % 12;
            const [x, y] = at(k, RING);
            return (
              <text
                key={k}
                x={x}
                y={y + 3}
                className={"ring-note" + (note === pc(tonic) ? " tonic" : "")}
                style={{ transform: `rotate(${-shown}deg)`, transformOrigin: `${x}px ${y}px` }}
              >
                {spellIn(note, tonic)}
              </text>
            );
          })}
        </g>
        <circle className="ring" cx={C} cy={C} r={R} />
        {steps.map((s, i) => (
          <path
            key={i}
            d={arc(s.from, s.to)}
            className={
              "step" +
              (s.steps === -1 ? " home" : "") +
              (move && s.from === move.from && s.to === move.to ? " now" : "")
            }
            markerEnd="url(#fifths-arrow)"
          />
        ))}
        {circleDegrees.map((d, i) => {
          const [x, y] = at(i);
          const p = points.find((q) => q.index === i);
          const index = p ? harmony.findIndex((h) => pc(h.root - tonic) === d.n) : -1;
          const click = onPoint ? () => onPoint(d.n) : p && onChord ? () => onChord(index) : undefined;
          return (
            <g
              key={d.n}
              className={
                "point" +
                (p ? " on" : "") +
                (click ? " live" : "") +
                (i === nowIndex ? " now" : "") +
                (i === 0 ? " tonic" : i <= 6 ? " bright" : " dark")
              }
              onClick={click}
            >
              <circle cx={x} cy={y} r={p ? 14 : 10} />
              <text x={x} y={y + 3.5}>
                {p ? p.label : d.name}
              </text>
            </g>
          );
        })}
      </svg>
      {!compact && (
        <figcaption>
          {now ? (
            <>
              <strong>
                {chordName(now, tonic)} · {numeral(now, tonic)}
              </strong>
              {next && (
                <span>
                  {" "}
                  → {chordName(next, tonic)}. {move!.move}.
                </span>
              )}
            </>
          ) : (
            <span>A la izquierda, hacia casa; a la derecha, hacia fuera.</span>
          )}
          {(onChord || onTonic) && (
            <span className="circle-controls">
              {onChord && changes.length > 1 && (
                <>
                  <button onClick={() => walk(-1)} aria-label="Acorde anterior">
                    ◀
                  </button>
                  <button onClick={() => walk(1)} aria-label="Acorde siguiente">
                    ▶
                  </button>
                </>
              )}
              {onTonic && (
                <>
                  <button onClick={() => turn(-1)} title="Girar: una quinta abajo">
                    ↺ {spellIn(pc(tonic + 5), pc(tonic + 5))}
                  </button>
                  <button onClick={() => turn(1)} title="Girar: una quinta arriba">
                    {spellIn(pc(tonic + 7), pc(tonic + 7))} ↻
                  </button>
                </>
              )}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

import type { Shape } from "../chord-library";
const W = 112,
  LEFT = 25,
  TOP = 20,
  GAP = 15.5,
  ROW = 19,
  SCALE = 1.25;
/** Chord box with the degree written on each note. The bass string is on the left. */
export function ChordDiagram({ shape, name }: { shape: Shape; name?: string }) {
  const open = shape.min === 0 || shape.max <= 4;
  const first = open ? 1 : Math.max(1, shape.min);
  const rows = Math.max(4, shape.max - first + 1);
  const x = (string: number) => LEFT + (6 - string) * GAP;
  const height = TOP + rows * ROW + 6;
  const used = new Set(shape.strings);
  return (
    <svg
      className="chord-diagram"
      viewBox={`0 0 ${W} ${height}`}
      width={W * SCALE}
      height={height * SCALE}
      role="img"
      aria-label={
        (name ? name + ": " : "") +
        shape.positions
          .map((p) => `cuerda ${p.string} ${p.fret ? "traste " + p.fret : "al aire"}, grado ${p.label}`)
          .join("; ")
      }
    >
      {[1, 2, 3, 4, 5, 6].map((s) => (
        <line
          key={s}
          x1={x(s)}
          x2={x(s)}
          y1={TOP}
          y2={TOP + rows * ROW}
          data-off={!used.has(s) || undefined}
        />
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <line
          key={i}
          x1={x(6)}
          x2={x(1)}
          y1={TOP + i * ROW}
          y2={TOP + i * ROW}
          className={open && i === 0 ? "nut" : undefined}
        />
      ))}
      {!open && (
        <text className="diagram-fret" x={x(6) - 11} y={TOP + ROW * 0.5 + 4} textAnchor="end">
          {first}
        </text>
      )}
      {shape.positions.map((p) => {
        const y = p.fret ? TOP + (p.fret - first + 0.5) * ROW : TOP - 9;
        return (
          <g key={p.string} data-tone={p.label === "1" ? "root" : undefined}>
            <circle cx={x(p.string)} cy={y} r={7.5} />
            <text x={x(p.string)} y={y + 3.2} textAnchor="middle">
              {p.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

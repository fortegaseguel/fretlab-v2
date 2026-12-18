import type { ScoreMeasure } from "./model";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PPQ, type MusicalEvent } from "./model";

export function NotationDisclosure({ children }: { children: ReactNode }) {
  const key = "fretlab-notation-expanded";
  const heightKey = "fretlab-notation-height";
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(key) === "true";
    } catch {
      return false;
    }
  });
  const [height, setHeight] = useState(() => {
    try {
      const raw = Number(localStorage.getItem(heightKey));
      return raw >= 100 && raw <= 500 ? raw : 200;
    } catch {
      return 200;
    }
  });
  return (
    <details
      open={open}
      onToggle={(event) => {
        const expanded = event.currentTarget.open;
        setOpen(expanded);
        try {
          localStorage.setItem(key, String(expanded));
        } catch {
          /* In-memory preference remains available. */
        }
      }}
    >
      <summary>Partitura</summary>
      {open && (
        <>
          <label>
            Altura de la partitura
            <input
              type="range"
              min="100"
              max="500"
              step="20"
              value={height}
              onChange={(event) => {
                const value = Number(event.target.value);
                setHeight(value);
                try {
                  localStorage.setItem(heightKey, String(value));
                } catch {
                  /* The current adjustment still applies. */
                }
              }}
            />
          </label>
          <div className="notation-scroll" style={{ height }}>
            {children}
          </div>
        </>
      )}
    </details>
  );
}

const durations = [
  [1920, "w", false],
  [1440, "h", true],
  [960, "h", false],
  [720, "q", true],
  [480, "q", false],
  [360, "8", true],
  [240, "8", false],
  [180, "16", true],
  [120, "16", false],
  [60, "32", false],
] as const;
const pitchNames = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];

function measure(events: MusicalEvent[], bar: number, barTicks = 4 * PPQ, start = bar * barTicks) {
  const end = start + barTicks;
  const lead = events.filter(
    (e) => e.track === "lead" && e.startTick < end && e.startTick + e.durationTicks > start,
  );
  const notes: {
    duration: string;
    dotted: boolean;
    pitches?: number[];
    tick?: number;
    endTick?: number;
  }[] = [];
  const rest = (ticks: number) => {
    for (const [length, duration, dotted] of durations) {
      while (ticks >= length) {
        notes.push({ duration, dotted });
        ticks -= length;
      }
    }
    return ticks === 0;
  };
  let cursor = start;
  for (const event of lead) {
    const previous = notes.at(-1);
    if (
      event.pitch !== undefined &&
      previous?.pitches &&
      event.startTick < cursor &&
      event.startTick + event.durationTicks === cursor &&
      event.startTick ===
        cursor -
          (durations.find(
            ([, duration, dotted]) => duration === previous.duration && dotted === previous.dotted,
          )?.[0] ?? 0)
    ) {
      if (!previous.pitches.includes(event.pitch)) previous.pitches.push(event.pitch);
      continue;
    }
    const figure = durations.find(([ticks]) => ticks === event.durationTicks);
    if (
      !figure ||
      event.pitch === undefined ||
      event.startTick < cursor ||
      event.startTick + event.durationTicks > end ||
      !rest(event.startTick - cursor)
    )
      return null;
    notes.push({
      duration: figure[1],
      dotted: figure[2],
      pitches: [event.pitch],
      tick: event.startTick,
      endTick: event.startTick + event.durationTicks,
    });
    cursor = event.startTick + event.durationTicks;
  }
  return rest(end - cursor) ? notes : null;
}

type MeasureNotes = NonNullable<ReturnType<typeof measure>>;
/** One or two notation voices: a lone line, or upper (melody) over lower (accompaniment). */
function measureParts(events: MusicalEvent[], bar: number, barTicks: number, start?: number) {
  const lower = events.filter((e) => e.part === "lower");
  if (!lower.length) {
    const single = measure(events, bar, barTicks, start);
    return single ? { upper: single } : null;
  }
  const from = start ?? bar * barTicks;
  const inBar = lower.some((e) => e.startTick < from + barTicks && e.startTick + e.durationTicks > from);
  const upper = measure(
    events.filter((e) => e.part !== "lower"),
    bar,
    barTicks,
    start,
  );
  const below = inBar ? measure(lower, bar, barTicks, start) : null;
  if (!upper || (inBar && !below)) return null;
  return below ? { upper, lower: below } : { upper };
}
type Parts = { upper: MeasureNotes; lower?: MeasureNotes } | null;

function StaffMeasure({
  notes,
  bar,
  clef,
  concertPitch = false,
  cursorTick,
  onSeek,
  beatsPerBar = 4,
}: {
  notes: Parts;
  bar: number;
  clef: "treble" | "bass";
  concertPitch?: boolean;
  cursorTick?: number;
  onSeek?: (tick: number) => void;
  beatsPerBar?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element || !notes) return;
    let disposed = false;
    void import("vexflow")
      .then(({ Renderer, Stave, StaveNote, Dot, Accidental, Voice, Formatter }) => {
        if (disposed) return;
        element.replaceChildren();
        const renderer = new Renderer(element, Renderer.Backends.SVG);
        renderer.resize(concertPitch ? 476 : 460, concertPitch ? 148 : 112);
        const context = renderer.getContext();
        context.setFillStyle("currentColor").setStrokeStyle("currentColor");
        const stave = new Stave(5, concertPitch ? 10 : 2, 450)
          .addClef(clef)
          .addTimeSignature(`${beatsPerBar}/4`);
        stave.setContext(context).draw();
        const build = (part: MeasureNotes, stemDirection?: number) =>
          part.map(({ duration, dotted, pitches }) => {
            const note = new StaveNote({
              keys: pitches
                ?.slice()
                .sort((a, b) => a - b)
                .map(
                  (pitch) => `${pitchNames[pitch % 12]}/${Math.floor(pitch / 12) - (concertPitch ? 1 : 0)}`,
                ) ?? [stemDirection === -1 ? "d/4" : "b/4"],
              duration,
              clef,
              type: pitches ? "n" : "r",
              dots: dotted ? 1 : 0,
              ...(stemDirection ? { stemDirection } : {}),
            });
            if (dotted) Dot.buildAndAttach([note]);
            return note;
          });
        const two = !!notes.lower;
        const upperNotes = build(notes.upper, two ? 1 : undefined);
        const lowerNotes = notes.lower ? build(notes.lower, -1) : [];
        const voices = [upperNotes, ...(two ? [lowerNotes] : [])].map((tickables) =>
          new Voice({ numBeats: beatsPerBar, beatValue: 4 }).addTickables(tickables),
        );
        Accidental.applyAccidentals(voices, "C");
        new Formatter().joinVoices(voices).formatToStave(voices, stave);
        voices.forEach((v) => v.draw(context, stave));
        const tickables = [...upperNotes, ...lowerNotes];
        const onsets = [...notes.upper, ...(notes.lower ?? [])];
        {
          const svg = element.querySelector("svg");
          if (svg) {
            const ink = svg.getBBox();
            const top = Math.min(0, Math.floor(ink.y - 6));
            const bottom = Math.max(concertPitch ? 148 : 112, Math.ceil(ink.y + ink.height + 6));
            svg.setAttribute("viewBox", `0 ${top} ${concertPitch ? 476 : 460} ${bottom - top}`);
            svg.style.width = "100%";
            svg.style.height = "auto";
            svg.style.display = "block";
          }
        }
        tickables.forEach((tickable, index) => {
          const onset = onsets[index];
          if (onset.tick === undefined || onset.endTick === undefined) return;
          const element = tickable.getSVGElement();
          element?.setAttribute("data-onset", String(onset.tick));
          element?.setAttribute("data-release", String(onset.endTick));
        });
        setError(false);
      })
      .catch(() => {
        if (!disposed) {
          element.replaceChildren();
          setError(true);
        }
      });
    return () => {
      disposed = true;
      element.replaceChildren();
    };
  }, [notes, clef, concertPitch, beatsPerBar]);
  useEffect(() => {
    host.current?.querySelectorAll("[data-onset]").forEach((element) => {
      const sounding =
        cursorTick !== undefined &&
        Number(element.getAttribute("data-onset")) <= cursorTick &&
        cursorTick < Number(element.getAttribute("data-release"));
      element.toggleAttribute("data-sounding", sounding);
    });
  }, [cursorTick]);

  return (
    <>
      {!notes ? (
        <p role="status">
          Este compás requiere figuras o ligaduras que la partitura todavía no representa. La tablatura
          conserva los pulsos exactos.
        </p>
      ) : (
        <div
          className="engraved-tab"
          ref={host}
          role="img"
          onClick={(event) => {
            if (!(event.target instanceof Element)) return;
            const onset = event.target.closest("[data-onset]")?.getAttribute("data-onset");
            if (onset !== null && onset !== undefined) onSeek?.(Number(onset));
          }}
          aria-label={`Pentagrama${concertPitch ? "" : " para guitarra"}, compás ${bar + 1}`}
        />
      )}
      {error ? (
        <p role="status">No se pudo dibujar la partitura. Puedes seguir con la tablatura interactiva.</p>
      ) : null}
    </>
  );
}

export function Notation({
  events,
  activeBar,
  cursorTick,
  onSeek,
  clef = "treble",
  beatsPerBar = 4,
  measures,
}: {
  events: MusicalEvent[];
  activeBar: number;
  cursorTick?: number;
  onSeek: (tick: number) => void;
  clef?: "treble" | "bass";
  beatsPerBar?: number;
  measures?: ScoreMeasure[];
}) {
  const barTicks = beatsPerBar * PPQ;
  const bars = useMemo(() => {
    const lead = events.filter((e) => e.track === "lead");
    return lead.length
      ? [
          Math.floor(lead[0].startTick / barTicks),
          Math.ceil(Math.max(...lead.map((e) => e.startTick + e.durationTicks)) / barTicks) - 1,
        ]
      : [0, 0];
  }, [events, barTicks]);
  const bounds = measures ? [0, measures.length - 1] : bars;
  const bar = Math.min(bounds[1], Math.max(bounds[0], activeBar));
  const item = measures?.[bar];
  const measureKey = JSON.stringify(
    measureParts(events, bar, item ? item.end - item.start : barTicks, item?.start),
  );
  const notes = useMemo(() => JSON.parse(measureKey) as Parts, [measureKey]);

  return (
    <div className="study-notation">
      <div className="notation-navigation">
        <button
          aria-label="Compás anterior"
          disabled={bar <= bounds[0]}
          onClick={() => onSeek(measures?.[bar - 1]?.start ?? (bar - 1) * barTicks)}
        >
          ←
        </button>
        <span>
          Compás {bar - bounds[0] + 1} de {bounds[1] - bounds[0] + 1}
        </span>
        <button
          aria-label="Compás siguiente"
          disabled={bar >= bounds[1]}
          onClick={() => onSeek(measures?.[bar + 1]?.start ?? (bar + 1) * barTicks)}
        >
          →
        </button>
      </div>
      <StaffMeasure
        notes={notes}
        bar={bar}
        clef={clef}
        cursorTick={cursorTick}
        onSeek={onSeek}
        beatsPerBar={item?.numerator ?? beatsPerBar}
      />
    </div>
  );
}

export function NotationSystems({
  events,
  labels,
  layout,
  activeBar,
  cursorBar,
  cursorTick,
  follow,
  onMeasure,
  clef = "treble",
}: {
  events: MusicalEvent[];
  labels: string[];
  layout: readonly ScoreMeasure[];
  activeBar: number;
  cursorBar?: number;
  cursorTick?: number;
  follow: boolean;
  onMeasure: (bar: number, extend: boolean) => void;
  clef?: "treble" | "bass";
}) {
  const host = useRef<HTMLDivElement>(null);
  const measures = useMemo(
    () => layout.map(({ start, end }, bar) => measureParts(events, bar, end - start, start)),
    [events, layout],
  );
  useEffect(() => {
    if (!follow || cursorBar === undefined) return;
    const scroll = host.current;
    const node = scroll?.querySelector(`[data-notation-bar="${cursorBar}"]`);
    if (!scroll || !node) return;
    const bounds = scroll.getBoundingClientRect();
    const item = node.getBoundingClientRect();
    if (item.top < bounds.top) scroll.scrollTop -= bounds.top - item.top;
    if (item.bottom > bounds.bottom) scroll.scrollTop += item.bottom - bounds.bottom;
    if (item.left < bounds.left) scroll.scrollLeft -= bounds.left - item.left;
    if (item.right > bounds.right) scroll.scrollLeft += item.right - bounds.right;
  }, [cursorBar, follow]);
  return (
    <div ref={host} className="jam-notation-systems" aria-label="Partitura por compases">
      {labels.map((label, bar) => (
        <div
          key={bar}
          data-notation-bar={bar}
          data-active={cursorBar === bar}
          className="jam-notation-measure"
        >
          <button
            type="button"
            aria-current={activeBar === bar ? "step" : undefined}
            onClick={(event) => onMeasure(bar, event.shiftKey)}
          >
            <span>{bar + 1}</span> {label}
          </button>
          <StaffMeasure
            notes={measures[bar]}
            bar={bar}
            clef={clef}
            concertPitch
            beatsPerBar={layout[bar].numerator}
            cursorTick={cursorBar === bar ? cursorTick : undefined}
          />
        </div>
      ))}
    </div>
  );
}

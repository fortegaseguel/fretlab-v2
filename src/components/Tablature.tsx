import { bendTones } from "./notation-figures";
import { memo, useEffect, useMemo, useRef, type CSSProperties } from "react";
import { measureIndex } from "./score-measures";
import type { MusicalEvent, ScoreMeasure } from "./model";
import { PPQ } from "./model";
import { note } from "./pitch";

interface Props {
  offsetTick?: number;
  durationTicks?: number;
  beatsPerBar?: number;
  passingSlots?: readonly { start: number; end: number }[];
  follow?: boolean;
  /** Number of the first bar, when the events are one line of a longer piece. */
  firstBar?: number;
  /** Give each note the width of its duration, so the playhead crosses it on time. */
  proportional?: boolean;
  measureLabels?: string[];
  measures?: ScoreMeasure[];
  cursorTick?: number;
  selectedBar?: number;
  loopBars?: readonly [number, number];
  onMeasure?: (bar: number, extend: boolean) => void;
  events: MusicalEvent[];
  active: Set<string>;
  expected?: Set<string>;
  tuning: number[];
  onSeek: (tick: number) => void;
  onAudition: (pitch: number) => void;
}
interface Column {
  start: number;
  duration: number;
  events: MusicalEvent[];
}
const noPassingSlots: readonly { start: number; end: number }[] = [];
const beats = (ticks: number) => Number((ticks / PPQ).toFixed(3));
const figures = new Map([
  [4 * PPQ, ["𝅝", "𝄻"]],
  [2 * PPQ, ["𝅗𝅥", "𝄼"]],
  [PPQ, ["♩", "𝄽"]],
  [PPQ / 2, ["♪", "𝄾"]],
  [PPQ / 4, ["𝅘𝅥𝅯", "𝄿"]],
]);
function durationFigure(ticks: number, rest: boolean) {
  const index = rest ? 1 : 0;
  const exact = figures.get(ticks);
  const dotted = figures.get((ticks * 2) / 3);
  return exact?.[index] ?? (dotted ? dotted[index] + "·" : beats(ticks) + "♩");
}

function groupBars(
  events: MusicalEvent[],
  offset: number,
  barTicks: number,
  passingSlots: Props["passingSlots"],
  durationTicks?: number,
  measures?: ScoreMeasure[],
) {
  const bars = new Map<number, Column[]>(measures?.map((_, index) => [index + 1, []]));
  const columns = new Map<number, Column>();
  for (const event of events) {
    if (event.track !== "lead" || event.string === undefined || event.fret === undefined) continue;
    const current = columns.get(event.startTick);
    if (current) {
      current.events.push(event);
      current.duration = Math.max(current.duration, event.durationTicks);
    } else {
      columns.set(event.startTick, {
        start: event.startTick,
        duration: event.durationTicks,
        events: [event],
      });
    }
  }
  const add = (column: Column) => {
    const bar =
      (measures ? measureIndex(measures, column.start) : Math.floor((column.start - offset) / barTicks)) + 1;
    const items = bars.get(bar) ?? [];
    items.push(column);
    bars.set(bar, items);
  };
  let cursor = offset;
  const restUntil = (tick: number) => {
    while (cursor < tick) {
      const end = Math.min(
        tick,
        passingSlots?.find(({ start }) => start > cursor)?.start ?? Infinity,
        measures
          ? (measures[measureIndex(measures, cursor)]?.end ?? Infinity)
          : offset + (Math.floor((cursor - offset) / barTicks) + 1) * barTicks,
      );
      add({ start: cursor, duration: end - cursor, events: [] });
      cursor = end;
    }
  };
  for (const column of [...columns.values()].sort((a, b) => a.start - b.start)) {
    restUntil(column.start);
    add(column);
    cursor = Math.max(cursor, column.start + column.duration);
  }
  if (durationTicks !== undefined) restUntil(offset + durationTicks);
  return bars;
}

/** Usual tablature signs. The full name stays in the tooltip. */
const tabSymbols: Record<string, string> = {
  "hammer-on": "H",
  "pull-off": "P",
  "slide-up": "sl. ↗",
  "slide-down": "sl. ↘",
  "slide-out": "sl. ↘",
  bend: "B ↑",
  "bend-release": "B ↑↓",
  vibrato: "∿∿",
  "palm-mute": "P.M.",
  dead: "×",
  ghost: "( )",
  staccato: "•",
  tie: "⁀",
};
export const Tablature = memo(function Tablature({
  events,
  active,
  expected,
  tuning,
  onSeek,
  onAudition,
  offsetTick = 0,
  durationTicks,
  beatsPerBar = 4,
  passingSlots = noPassingSlots,
  follow = true,
  firstBar = 1,
  proportional = false,
  measureLabels,
  measures,
  cursorTick,
  selectedBar,
  loopBars,
  onMeasure,
}: Props) {
  const barTicks = beatsPerBar * PPQ;
  const strings = tuning.map((_, i) => tuning.length - 1 - i);
  const bars = useMemo(
    () => groupBars(events, offsetTick, barTicks, passingSlots, durationTicks, measures),
    [events, offsetTick, barTicks, passingSlots, durationTicks, measures],
  );
  const nextAttack = useMemo(() => {
    let current = -1;
    for (const event of events) {
      if (event.track === "lead" && active.has(event.id)) current = Math.max(current, event.startTick);
    }
    if (current < 0) return;
    let next = Infinity;
    for (const event of events) {
      if (event.track === "lead" && event.string !== undefined && event.startTick > current)
        next = Math.min(next, event.startTick);
    }
    return next;
  }, [events, active]);
  const host = useRef<HTMLDivElement>(null);
  const activeId = active.values().next().value;
  const cursorBar =
    cursorTick === undefined
      ? undefined
      : (measures ? measureIndex(measures, cursorTick) : Math.floor((cursorTick - offsetTick) / barTicks)) +
        1;
  useEffect(() => {
    if (!follow || (!activeId && cursorBar === undefined)) return;
    const section = host.current;
    const event =
      cursorBar === undefined
        ? section?.querySelector(".tab-event.sounding")
        : section?.querySelector(`[data-bar="${cursorBar}"]`);
    if (!section || !event) return;
    const viewport = section.getBoundingClientRect();
    const position = event.getBoundingClientRect();
    if (position.bottom > viewport.bottom) section.scrollTop += position.bottom - viewport.bottom + 4;
    if (position.top < viewport.top) section.scrollTop -= viewport.top - position.top + 4;
    if (cursorBar !== undefined) {
      if (position.right > viewport.right) section.scrollLeft += position.right - viewport.right + 4;
      if (position.left < viewport.left) section.scrollLeft -= viewport.left - position.left + 4;
      return;
    }
    const measure = event.parentElement;
    if (measure) {
      const bounds = measure.getBoundingClientRect();
      if (position.right > bounds.right) measure.scrollLeft += position.right - bounds.right + 12;
      if (position.left < bounds.left) measure.scrollLeft -= bounds.left - position.left + 36;
    }
  }, [activeId, cursorBar, follow]);
  useEffect(() => {
    const section = host.current;
    if (!section || selectedBar === undefined) return;
    const measure = section.querySelector(`[data-bar="${selectedBar + 1}"]`);
    if (!measure) return;
    const viewport = section.getBoundingClientRect();
    const bounds = measure.getBoundingClientRect();
    if (bounds.right > viewport.right) section.scrollLeft += bounds.right - viewport.right + 4;
    if (bounds.left < viewport.left) section.scrollLeft -= viewport.left - bounds.left + 4;
    if (bounds.bottom > viewport.bottom) section.scrollTop += bounds.bottom - viewport.bottom + 4;
    if (bounds.top < viewport.top) section.scrollTop -= viewport.top - bounds.top + 4;
  }, [selectedBar]);
  return (
    <div
      ref={host}
      style={{ "--tab-strings": tuning.length } as CSSProperties}
      className="engraved-tablature"
      aria-label="Tablatura rítmica sincronizada"
    >
      {[...bars].map(([bar, columns]) => (
        <div
          className="tab-measure"
          key={bar}
          role="group"
          aria-label={`Compás ${bar + firstBar - 1}`}
          data-bar={bar}
          data-selected={onMeasure ? selectedBar === bar - 1 : undefined}
          data-loop={loopBars ? bar - 1 >= loopBars[0] && bar - 1 <= loopBars[1] : undefined}
        >
          {onMeasure && (
            <button
              type="button"
              className="tab-measure-heading"
              aria-current={selectedBar === bar - 1 ? "step" : undefined}
              onClick={(event) => onMeasure(bar - 1, event.shiftKey)}
            >
              <span>{bar}</span> {measureLabels?.[bar - 1]}
            </button>
          )}
          {cursorBar === bar && cursorTick !== undefined && (
            <span
              aria-hidden="true"
              className="tab-playhead"
              style={
                {
                  "--bar-position": measures
                    ? (cursorTick - measures[bar - 1].start) /
                      (measures[bar - 1].end - measures[bar - 1].start)
                    : ((cursorTick - offsetTick) % barTicks) / barTicks,
                } as CSSProperties
              }
            />
          )}
          <div className="tab-staff-labels">
            <small
              title={
                measures
                  ? `Escrito ${measures[bar - 1].number} · ${measures[bar - 1].numerator}/${measures[bar - 1].denominator ?? 4}`
                  : undefined
              }
            >
              {bar + firstBar - 1}
            </small>
            {strings.map((string) => (
              <span key={string}>{note(tuning[string])}</span>
            ))}
          </div>
          {columns.map(({ start, duration, events }) => {
            const sounding = events.some((event) => active.has(event.id));
            const upcoming = !sounding && events.length > 0 && start === nextAttack;
            const practice = events.some((event) => expected?.has(event.id));
            const passing = passingSlots.some((slot) => slot.start <= start && start < slot.end);
            const pulse =
              1 + beats(measures ? start - measures[bar - 1].start : (start - offsetTick) % barTicks);
            const notes = events.map(
              (event) =>
                `cuerda ${tuning.length - event.string!}, traste ${event.fret}, ${beats(event.durationTicks)} pulsos`,
            );
            const articulations = [
              ...new Set(
                events.flatMap((event) => [
                  ...(event.articulation && event.articulation !== "normal" ? [event.articulation] : []),
                  ...(event.vibrato ? ["vibrato"] : []),
                  ...(event.palm ? ["palm-mute"] : []),
                  ...(event.bendSemitones ? [bendTones(event.bendSemitones)] : []),
                ]),
              ),
            ];
            return (
              <button
                type="button"
                key={start}
                data-passing={passing || undefined}
                data-passed={(cursorTick !== undefined && start + duration <= cursorTick) || undefined}
                className={`tab-event staff-event ${sounding ? "sounding" : ""} ${upcoming ? "tab-upcoming" : ""} ${practice ? "tab-expected" : ""} ${events.length ? "" : "tab-rest"}`}
                aria-label={`Pulso ${pulse}, ${notes.length ? notes.join("; ") : `silencio de ${beats(duration)} pulsos`}${practice ? ", siguiente nota de práctica" : upcoming ? ", siguiente ataque" : ""}`}
                style={
                  onMeasure || proportional
                    ? ({
                        "--tab-duration": duration / barTicks,
                      } as CSSProperties)
                    : undefined
                }
                title={articulations.join(" · ") || undefined}
                onClick={() => {
                  onSeek(start);
                  for (const event of events) if (event.pitch !== undefined) onAudition(event.pitch);
                }}
              >
                <small>
                  {articulations.length
                    ? articulations.map((name) => tabSymbols[name] ?? name).join(" ")
                    : onMeasure
                      ? durationFigure(duration, !events.length)
                      : ""}
                </small>
                {strings.map((string, i) => {
                  const event = events.find((event) => event.string === string);
                  const fret = event?.fret;
                  return (
                    <span
                      key={string}
                      className={`tab-staff-string ${event && active.has(event.id) ? "tab-note-sounding" : ""}`}
                    >
                      {fret !== undefined ? (
                        <b>{event?.articulation === "dead" ? "×" : fret}</b>
                      ) : !events.length && i === 2 ? (
                        <b>{onMeasure ? durationFigure(duration, true) : "𝄽"}</b>
                      ) : null}
                    </span>
                  );
                })}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
});

import { createContext, useContext, memo, useState, type CSSProperties } from "react";
import { intervalLabel } from "./pitch";
import { note, pc } from "./pitch";
import type { MusicalEvent } from "./model";
export const FretboardDisplay = createContext(false);
interface Props {
  onlyMarked?: boolean;
  layers?: Map<number, { label: string; symbol: string; className: string }>;
  positions?: {
    midi: number;
    string: number;
    fret: number;
    finger?: number;
    stretch?: boolean;
    barre?: boolean;
  }[];
  showFingering?: boolean;
  passing?: boolean;
  chosenPositions?: { string: number; fret: number }[];
  bassPosition?: { string: number; fret: number };
  sharedPositions?: { string: number; fret: number }[];
  strings?: number[];
  onStringsChange?: (strings: number[]) => void;
  start: number;
  end: number;
  tuning: number[];
  notes: Set<number>;
  root: number;
  names: Map<number, string>;
  active: MusicalEvent[];
  target?: number;
  expected?: MusicalEvent[];
  upcoming?: MusicalEvent[][];
  intervals?: boolean;
  onNote: (midi: number, string: number, fret: number) => void;
}
export const Fretboard = memo(function Fretboard({
  onlyMarked: markedOverride,
  layers,
  positions,
  sharedPositions,
  bassPosition,
  showFingering = false,
  passing = false,
  chosenPositions,
  strings,
  onStringsChange,
  start,
  end,
  tuning,
  notes,
  root,
  names,
  active,
  target,
  expected,
  upcoming,
  intervals = false,
  onNote,
}: Props) {
  const displayOnlyMarked = useContext(FretboardDisplay);
  const onlyMarked = markedOverride ?? displayOnlyMarked;
  const [focus, setFocus] = useState<{ string: number; fret: number }>();
  const defaultString = strings?.at(-1) ?? tuning.length - 1;
  const focusString =
    focus && (!strings || strings.includes(focus.string)) && focus.string < tuning.length
      ? focus.string
      : defaultString;
  const focusFret = Math.max(start, Math.min(end, focus?.fret ?? start));
  const future = (upcoming ?? [])
    .flat()
    .filter(
      (e) =>
        e.fret !== undefined &&
        e.string !== undefined &&
        e.fret >= start &&
        e.fret <= end &&
        (!strings || strings.includes(e.string)),
    );
  const zone = future.length
    ? {
        minFret: Math.min(...future.map((e) => e.fret!)),
        maxFret: Math.max(...future.map((e) => e.fret!)),
        minString: Math.min(...future.map((e) => e.string!)),
        maxString: Math.max(...future.map((e) => e.string!)),
      }
    : undefined;
  const open = start === 0;
  const firstFret = open ? 1 : start;
  const fretCount = end - firstFret + 1;
  const frets = fretCount ? ` repeat(${fretCount},minmax(var(--fret-min, 20px),1fr))` : "";
  return (
    <div className="fretboard-scroll">
      {strings?.length === 0 && <p role="status">Activa una cuerda para explorar el mástil.</p>}
      <div
        className={onlyMarked ? "fretboard only-marked" : "fretboard"}
        style={
          {
            "--fret-count": end - start + 1,
            gridTemplateColumns: `${open ? "32px 0" : "26px"}${frets}`,
          } as CSSProperties
        }
        role="group"
        data-passing={passing || undefined}
        aria-label="Mástil interactivo"
      >
        {onStringsChange && strings && strings.length < tuning.length ? (
          <button
            type="button"
            className="string-label string-reset"
            aria-label="Restaurar todas las cuerdas"
            title="Restaurar todas las cuerdas"
            onClick={() => onStringsChange(tuning.map((_, index) => index))}
          >
            ↺
          </button>
        ) : (
          <span />
        )}
        {Array.from({ length: end - start + 1 }, (_, i) => (
          <span className="fret-number" key={i} aria-hidden={start + i === 0}>
            {start + i || null}
          </span>
        ))}
        {[...tuning].reverse().map((open, row) => {
          const string = tuning.length - 1 - row;
          const enabled = !strings || strings.includes(string);
          const currentStrings = strings ?? tuning.map((_, index) => index);
          return (
            <div className="string-row" data-string-active={enabled} key={string}>
              {onStringsChange ? (
                <button
                  type="button"
                  className="string-label string-switch"
                  aria-label={`Cuerda ${row + 1} del mástil · ${note(open)}`}
                  aria-pressed={enabled}
                  onClick={() =>
                    onStringsChange(
                      enabled
                        ? currentStrings.filter((index) => index !== string)
                        : [...currentStrings, string].sort((a, b) => a - b),
                    )
                  }
                >
                  {note(open)}
                </button>
              ) : (
                <span className="string-label">{note(open)}</span>
              )}
              {Array.from({ length: end - start + 1 }, (_, i) => {
                const fret = start + i,
                  midi = open + fret,
                  pitch = pc(midi),
                  playing =
                    enabled &&
                    active.some((e) => e.track === "lead" && e.string === string && e.fret === fret),
                  futurePosition = enabled && future.some((e) => e.string === string && e.fret === fret),
                  futureRegion =
                    enabled &&
                    !!zone &&
                    fret >= zone.minFret &&
                    fret <= zone.maxFret &&
                    string >= zone.minString &&
                    string <= zone.maxString,
                  pending = enabled && expected?.some((e) => e.string === string && e.fret === fret),
                  visible =
                    enabled &&
                    notes.has(pitch) &&
                    (!positions || positions.some((p) => p.string === string && p.fret === fret)),
                  shared =
                    visible &&
                    sharedPositions?.some((position) => position.string === string && position.fret === fret),
                  layer = enabled ? layers?.get(pitch) : undefined,
                  bass = enabled && bassPosition?.string === string && bassPosition.fret === fret,
                  chosen =
                    enabled &&
                    chosenPositions?.some((position) => position.string === string && position.fret === fret),
                  fingered = playing
                    ? positions?.find((p) => p.string === string && p.fret === fret && p.finger !== undefined)
                    : undefined;
                return (
                  <button
                    key={fret}
                    className={`fret-cell ${fret === 0 ? "open-string" : ""} ${pending ? "expected-note" : ""} ${futureRegion ? "future-region" : ""} ${futurePosition ? "future-position" : ""} ${visible ? "in-scale" : ""} ${chosen || (showFingering && visible) ? "chosen-fingering" : ""} ${pitch === root ? "tonic" : ""} ${playing ? "playing" : ""} ${bass ? "bass-fingering" : ""} ${enabled && target === pitch ? "target" : ""} ${layer?.className ?? ""}`}
                    disabled={!enabled}
                    title={`${names.get(pitch) ?? note(midi)} · cuerda ${row + 1}, traste ${fret}`}
                    aria-label={`${names.get(pitch) ?? note(midi)}, cuerda ${row + 1}, traste ${fret}${shared ? ", posición compartida" : ""}${chosen ? ", digitación elegida" : ""}${bass ? ", bajo" : ""}${visible ? ", grado " + intervalLabel(pc(pitch - root)) : ""}${visible && layer ? ", " + layer.label : ""}${enabled && target === pitch ? ", objetivo" : ""}${playing ? ", sonando" : ""}${fingered ? (fingered.finger ? ", dedo " + fingered.finger + (fingered.stretch ? " estirado" : "") + (fingered.barre ? " en cejilla" : "") : ", al aire") : ""}${pending ? ", nota de práctica" : ""}${futurePosition ? ", posición próxima" : futureRegion ? ", región próxima" : ""}`}
                    tabIndex={focusString === string && focusFret === fret ? 0 : -1}
                    data-position={`${string}:${fret}`}
                    onFocus={() => setFocus({ string, fret })}
                    onKeyDown={(event) => {
                      const steps: Record<string, [number, number]> = {
                        ArrowLeft: [0, -1],
                        ArrowRight: [0, 1],
                        ArrowUp: [1, 0],
                        ArrowDown: [-1, 0],
                      };
                      const step = steps[event.key];
                      if (!step) return;
                      event.preventDefault();
                      let nextString = string + step[0];
                      while (
                        step[0] &&
                        strings &&
                        nextString >= 0 &&
                        nextString < tuning.length &&
                        !strings.includes(nextString)
                      )
                        nextString += step[0];
                      const nextFret = fret + step[1];
                      event.currentTarget
                        .closest(".fretboard")
                        ?.querySelector<HTMLButtonElement>(`[data-position="${nextString}:${nextFret}"]`)
                        ?.focus();
                    }}
                    onClick={() => onNote(midi, string, fret)}
                  >
                    <span>
                      {visible || chosen || playing || pending || (enabled && target === pitch)
                        ? intervals
                          ? intervalLabel(pc(pitch - root))
                          : (names.get(pitch) ?? note(midi))
                        : onlyMarked
                          ? null
                          : "·"}
                      {shared && (
                        <small className="note-layer" aria-hidden="true">
                          ∩
                        </small>
                      )}
                      {visible && layer ? (
                        <small className="note-layer" title={layer.label}>
                          {layer.symbol}
                        </small>
                      ) : null}
                      {fingered && fingered.finger ? (
                        <small
                          className={"finger-badge" + (fingered.stretch ? " stretch" : "")}
                          aria-hidden="true"
                          title={"Dedo " + fingered.finger + (fingered.stretch ? " (estirado)" : "")}
                        >
                          {fingered.finger}
                          {fingered.barre ? "⌒" : ""}
                        </small>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
});

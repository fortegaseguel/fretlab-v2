import { useEffect, useMemo, useRef, useState } from "react";
import { PPQ, type MusicalEvent, type ScoreMeasure } from "./model";
import { barVoices, signature, staffKey, type Figure } from "./notation-figures";
import { chordName, type HarmonySpan } from "../harmonic-map";

type Bar = {
  index: number;
  start: number;
  end: number;
  numerator: number;
  denominator: number;
  voices: Figure[][] | null;
  /** The piece ends here, not only the page. */
  closes: boolean;
};

/** Distance between lines. A head is 10 tall, so stacked thirds keep air between them. */
const SPACE = 12.5;
const TOP = 4 * SPACE;
const CLEF = 78;
const NARROW = 130;
/** Four bars read as one phrase; narrower panels fold them in halves. */
export function barsPerRow(width: number, bars: Pick<Bar, "voices">[], fixed = false) {
  const densest = Math.max(1, ...bars.map((b) => Math.max(1, ...(b.voices?.map((v) => v.length) ?? []))));
  // Stacked notes also need room for their accidentals.
  const stacked = bars.some((b) => b.voices?.some((v) => v.some((f) => (f.pitches?.length ?? 0) > 2)));
  // A fixed page keeps its bars on one line while they are legible.
  if (fixed && bars.length * NARROW + CLEF <= width) return bars.length;
  const need = Math.max(stacked ? 170 : NARROW, (stacked ? 34 : 26) * densest + 40);
  return [4, 2].find((n) => bars.length >= n && n * need + CLEF <= width) ?? 1;
}

async function draw(
  host: HTMLElement,
  bars: Bar[],
  width: number,
  harmony: HarmonySpan[],
  root: number,
  fixed: boolean,
  cancelled: () => boolean,
) {
  const vex = await import("vexflow");
  // VexFlow measures glyphs while laying out. Without its font, stems land away from the heads.
  await document.fonts.load("30pt Bravura");
  if (cancelled()) return;
  const { Renderer, Stave, StaveNote, StaveTie, Dot, Accidental, Voice, Formatter, Beam, Tuplet, Barline } =
    vex;
  host.replaceChildren();
  const home = harmony.find((h) => h.root === root);
  const key = signature(root, !!home && ["minor", "m7", "mMaj7", "m6"].includes(home.quality));
  const perRow = barsPerRow(width, bars, fixed);
  for (let r = 0; r < bars.length; r += perRow) {
    const row = bars.slice(r, r + perRow);
    const element = document.createElement("div");
    host.append(element);
    const lead = r ? CLEF - 20 : CLEF;
    // Short examples keep a readable size instead of stretching to the panel.
    const each = Math.min(360, (width - lead - 4) / Math.max(row.length, r ? perRow : 1));
    const total = lead + each * row.length + 2;
    const renderer = new Renderer(element as HTMLDivElement, Renderer.Backends.SVG);
    renderer.resize(total, 180);
    const context = renderer.getContext();
    const svg = element.querySelector("svg")!;
    let x = 1;
    const joins: { x: number; y: number; text: string }[] = [];
    const marks: { x: number; text: string }[] = [];
    const lines: { note: InstanceType<typeof StaveNote>; figure: Figure }[][] = [[], []];
    for (const bar of row) {
      const first = bar === row[0];
      const size = first ? each + lead : each;
      const backdrop = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      backdrop.setAttribute("class", "staff-bar");
      backdrop.setAttribute("data-bar", String(bar.index));
      for (const [k, v] of Object.entries({ x, y: TOP, width: size, height: TOP, rx: 3 }))
        backdrop.setAttribute(k, String(v));
      svg.append(backdrop);
      const stave = new Stave(x, 0, size, { spacingBetweenLinesPx: SPACE });
      if (first) stave.addClef("treble").addKeySignature(key);
      const previous = bars[bars.indexOf(bar) - 1];
      if (
        !bar.index ||
        (previous && (bar.numerator !== previous.numerator || bar.denominator !== previous.denominator))
      )
        stave.addTimeSignature(bar.numerator + "/" + bar.denominator);
      if (bar.closes) stave.setEndBarType(Barline.type.END);
      stave.setContext(context).draw();
      const anchors: { at: number; note: InstanceType<typeof StaveNote> }[] = [];
      if (bar.voices) {
        const two = bar.voices.length > 1;
        const beams: InstanceType<typeof Beam>[] = [];
        const tuplets: InstanceType<typeof Tuplet>[] = [];
        const voices = bar.voices.map((figures, part) => {
          const stem = two ? (part ? -1 : 1) : undefined;
          const notes = figures.map((f) => {
            const chord = harmony.find((h) => h.start <= f.at && f.at < h.end);
            const note = new StaveNote({
              keys: f.pitches?.map((p) => staffKey(p, root, chord)) ?? [stem === -1 ? "d/4" : "b/4"],
              duration: f.duration + (f.pitches ? "" : "r"),
              dots: f.dotted ? 1 : 0,
              ...(stem ? { stemDirection: stem } : { autoStem: true }),
            });
            if (f.dotted) Dot.buildAndAttach([note], { all: true });
            lines[part].push({ note, figure: f });
            if (!part) anchors.push({ at: f.at, note });
            return note;
          });
          for (let i = 0; i < figures.length; i++) {
            if (!figures[i].triplet) continue;
            const beat = Math.floor((figures[i].at - bar.start) / PPQ);
            let j = i;
            while (figures[j]?.triplet && Math.floor((figures[j].at - bar.start) / PPQ) === beat) j++;
            tuplets.push(new Tuplet(notes.slice(i, j), { numNotes: 3, notesOccupied: 2 }));
            i = j - 1;
          }
          beams.push(
            ...Beam.generateBeams(notes, {
              ...(stem ? { stemDirection: stem } : { maintainStemDirections: false }),
              ...(bar.denominator === 8 && {
                groups: Beam.getDefaultBeamGroups(bar.numerator + "/8"),
              }),
            }),
          );
          return new Voice({ numBeats: bar.numerator, beatValue: bar.denominator })
            .setStrict(false)
            .addTickables(notes);
        });
        Accidental.applyAccidentals(voices, key);
        new Formatter().joinVoices(voices).formatToStave(voices, stave);
        voices.forEach((v) => v.draw(context, stave));
        beams.forEach((b) => b.setContext(context).draw());
        tuplets.forEach((t) => t.setContext(context).draw());
      } else marks.push({ x: stave.getNoteStartX(), text: "Ver tablatura" });
      harmony
        .filter((h) => h.start >= bar.start && h.start < bar.end)
        .filter((h) => {
          // Write a chord where it changes, as in a lead sheet.
          const before = harmony[harmony.indexOf(h) - 1];
          return !before || h.start === bars[0].start || chordName(before, root) !== chordName(h, root);
        })
        .forEach((h) => {
          const note = anchors.find((a) => a.at >= h.start)?.note;
          marks.push({
            x: h.start === bar.start || !note ? stave.getNoteStartX() : note.getAbsoluteX(),
            text: chordName(h, root),
          });
        });
      x += size;
    }
    for (const line of lines)
      line.forEach(({ note, figure }, i) => {
        const next = line[i + 1];
        const indexes = note.getKeys().map((_, n) => n);
        if (figure.tieNext)
          new StaveTie({
            firstNote: note,
            lastNote: next?.note ?? null,
            firstIndexes: indexes,
            lastIndexes: indexes,
          })
            .setContext(context)
            .draw();
        if (figure.join && line[i - 1]?.figure.pitches) {
          const first = line[i - 1].note;
          new StaveTie({ firstNote: first, lastNote: note }).setContext(context).draw();
          // The letter goes outside the slur, clear of heads and accidentals.
          const ys = [...first.getYs(), ...note.getYs()];
          const y = first.getStemDirection() < 0 ? Math.min(...ys) - 15 : Math.max(...ys) + 24;
          joins.push({ x: (first.getAbsoluteX() + note.getAbsoluteX()) / 2 + 6, y, text: figure.join });
        }
        if (figure.mark) {
          const stem = note.hasStem() ? Object.values(note.getStemExtents()) : [];
          const y = Math.min(...note.getYs(), ...stem) - (figure.join ? 24 : 11);
          joins.push({ x: note.getAbsoluteX() + 6, y, text: figure.mark });
        }
        if (figure.onset === undefined) return;
        const group = note.getSVGElement();
        group?.setAttribute("data-onset", String(figure.onset));
        group?.setAttribute("data-release", String(figure.release));
      });
    // VexFlow writes fixed blacks and greys. Let the theme decide the ink.
    svg.querySelectorAll("[fill],[stroke]").forEach((n) => {
      for (const name of ["fill", "stroke"])
        if (n.hasAttribute(name) && n.getAttribute(name) !== "none") n.setAttribute(name, "currentColor");
    });
    // Printed stems are hairlines. The default weight reads as bold beside a chord.
    svg.querySelectorAll(".vf-stem path, path.vf-stem").forEach((n) => n.setAttribute("stroke-width", "1"));
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("stroke", "currentColor");
    svg.removeAttribute("pointer-events");
    // Glyph boxes span the whole font height, so measure heads and stems instead.
    const extents = lines.flat().flatMap(({ note, figure }) => {
      if (!figure.pitches) return [];
      const ys = note.getYs();
      const stem = note.hasStem() ? Object.values(note.getStemExtents()) : [];
      return [
        ...ys.map((y) => y - 8),
        ...ys.map((y) => y + 8 + (figure.triplet ? 34 : 0)),
        ...stem,
        // Room for the number of the triplet, beyond the beam.
        ...(figure.triplet ? stem.map((y) => y + (note.getStemDirection() < 0 ? 34 : -30)) : []),
      ];
    });
    for (const { x, y, text } of joins) {
      const letter = document.createElementNS("http://www.w3.org/2000/svg", "text");
      letter.setAttribute("class", "staff-join");
      letter.setAttribute("x", String(x));
      letter.setAttribute("y", String(y));
      letter.textContent = text;
      svg.append(letter);
      extents.push(y - 9, y + 2);
    }
    const highest = Math.min(TOP, ...extents),
      lowest = Math.max(2 * TOP + 14, ...extents);
    const baseline = highest - 10;
    let edge = 0;
    for (const mark of marks) {
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("class", "staff-chord");
      label.setAttribute("x", String(Math.max(mark.x, edge)));
      label.setAttribute("y", String(baseline));
      label.textContent = mark.text;
      svg.append(label);
      edge = Math.max(mark.x, edge) + label.getComputedTextLength() + 8;
    }
    const top = Math.floor(baseline - 16),
      height = Math.ceil(lowest + 10) - top;
    svg.setAttribute("viewBox", `0 ${top} ${total} ${height}`);
    svg.setAttribute("width", String(total));
    svg.setAttribute("height", String(height));
    svg.removeAttribute("style");
  }
}

export function Notation({
  events,
  activeBar,
  cursorTick,
  onSeek,
  measures,
  harmony,
  root,
  from,
  to,
}: {
  events: MusicalEvent[];
  activeBar: number;
  cursorTick: number;
  onSeek: (tick: number) => void;
  measures: ScoreMeasure[];
  harmony: HarmonySpan[];
  root: number;
  /** Bars of the page, when someone else turns it. */
  from?: number;
  to?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [error, setError] = useState(false);
  const [drawn, setDrawn] = useState(0);
  // Long songs show eight bars at a time. The page turns with the music.
  const fixed = from !== undefined;
  const first = from ?? (measures.length > 12 ? Math.floor(activeBar / 8) * 8 : 0);
  const last = to ?? (measures.length > 12 ? first + 8 : measures.length);
  const bars = useMemo(() => {
    return measures.slice(first, last).map((m, i): Bar => ({
      index: first + i,
      start: m.start,
      end: m.end,
      numerator: m.numerator,
      denominator: m.denominator ?? 4,
      voices: barVoices(events, m.start, m.end),
      closes: m === measures.at(-1),
    }));
  }, [events, measures, first, last]);
  useEffect(() => {
    const node = host.current?.parentElement;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(Math.floor(host.current?.clientWidth ?? 0)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = host.current;
    if (!element || width < 120) return;
    let disposed = false;
    draw(element, bars, width, harmony, root, fixed, () => disposed)
      .then(() => {
        if (disposed) return;
        setError(false);
        setDrawn((n) => n + 1);
      })
      .catch((e) => {
        if (disposed) return;
        console.error("Partitura", e);
        element.replaceChildren();
        setError(true);
      });
    return () => {
      disposed = true;
    };
  }, [bars, width, harmony, root, fixed]);
  useEffect(() => {
    host.current?.querySelectorAll("[data-onset]").forEach((n) => {
      const sounding =
        Number(n.getAttribute("data-onset")) <= cursorTick &&
        cursorTick < Number(n.getAttribute("data-release"));
      n.toggleAttribute("data-sounding", sounding);
    });
    host.current
      ?.querySelectorAll("[data-bar]")
      .forEach((n) => n.toggleAttribute("data-current", Number(n.getAttribute("data-bar")) === activeBar));
  }, [cursorTick, activeBar, drawn]);
  const missing = bars.filter((b) => !b.voices).length;
  return (
    <div className="study-notation">
      {!fixed && measures.length > 1 && (
        <div className="notation-navigation">
          <button
            aria-label="Compás anterior"
            disabled={activeBar <= 0}
            onClick={() => onSeek(measures[activeBar - 1].start)}
          >
            ←
          </button>
          <span>
            Compás {activeBar + 1} de {measures.length}
          </span>
          <button
            aria-label="Compás siguiente"
            disabled={activeBar >= measures.length - 1}
            onClick={() => onSeek(measures[activeBar + 1].start)}
          >
            →
          </button>
        </div>
      )}
      <div
        ref={host}
        className="staff-systems"
        role="img"
        aria-label={
          "Pentagrama para guitarra, compases " +
          (bars[0]?.index + 1) +
          " a " +
          ((bars.at(-1)?.index ?? 0) + 1)
        }
        onClick={(event) => {
          if (!(event.target instanceof Element)) return;
          const onset = event.target.closest("[data-onset]")?.getAttribute("data-onset");
          if (onset) return onSeek(Number(onset));
          const bar = event.target.closest("[data-bar]")?.getAttribute("data-bar");
          if (bar) onSeek(measures[Number(bar)].start);
        }}
      />
      {missing > 0 && (
        <p role="status">
          {missing === 1 ? "Un compás usa" : missing + " compases usan"} voces superpuestas o figuras que el
          pentagrama no representa. La tablatura conserva los pulsos exactos.
        </p>
      )}
      {error && (
        <p role="status">No se pudo dibujar la partitura. Puedes seguir con la tablatura interactiva.</p>
      )}
    </div>
  );
}

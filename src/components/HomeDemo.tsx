import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useBand } from "../band";
import { defaultMix } from "../clean-audio";
import { demoBands, demoRegion, demoSentence, demoTakes } from "../demo";
import { realize } from "../guided-material";
import { chordName, spellIn } from "../harmonic-map";
import { analyzeRoles, roleLabels, roleLayers, type Role } from "../note-roles";
import { spellOver } from "../theory";
import { offsetTo, useTonic } from "../tonic";
import { useTransport } from "../transport";
import { isNarrow } from "../zoom";
import { Fretboard } from "./Fretboard";
import { measureIndex } from "./score-measures";
import { Tablature } from "./Tablature";

const silent = { ...defaultMix, lead: 0 };

/** Four bars with a band, from one note to chords: the whole course in one minute. */
export function HomeDemo({ onChapter }: { onChapter: (chapter: string) => void }) {
  const [tonic, setTonic] = useTonic();
  const [choice, choose] = useState(1);
  const [style, setStyle] = useState(demoBands[0]);
  const [mine, setMine] = useState(false);
  const take = demoTakes[choice];
  const delta = offsetTo(tonic, take.example.root);
  const all = useMemo(() => demoTakes.map((x) => realize(x.example, ...demoRegion, {}, delta)), [delta]);
  const material = all[choice];
  // The same stretch of neck for the four takes, and no more than they need.
  const frets = all.flatMap((m) => m.score.events.flatMap((e) => (e.fret === undefined ? [] : [e.fret])));
  const { score, root } = material;
  const { harmony, measures, written, audible, reading } = useBand(material, style.style);
  const t = useTransport(
    audible,
    style.bpm,
    true,
    [0, score.durationTicks],
    mine ? silent : defaultMix,
    "clean",
  );
  // Another take or another band enters at once, without stopping the music.
  const go = useRef(false);
  const change = (action: () => void, listen = t.playing) => {
    go.current = listen;
    action();
  };
  useEffect(() => {
    if (!go.current) return;
    go.current = false;
    t.play();
  });
  const [narrow, setNarrow] = useState(() => isNarrow(760));
  useEffect(() => {
    const check = () => setNarrow(isNarrow(760));
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  const tick = reading(t.tick);
  const current = measureIndex(measures, tick);
  const chord = harmony[current];
  const shown = narrow ? 2 : 4;
  const first = Math.floor(current / shown) * shown;
  const page = measures.slice(first, first + shown);
  const [from, to] = [page[0].start, page[page.length - 1].end];
  const line = useMemo(
    () => written.filter((e) => e.startTick >= from && e.startTick < to),
    [written, from, to],
  );
  const roles = useMemo(() => analyzeRoles(written, harmony, root), [written, harmony, root]);
  const present = useMemo(() => {
    const found = new Set([...roles.values()].map((r) => r.role));
    return (Object.keys(roleLabels) as Role[]).filter((r) => found.has(r));
  }, [roles]);
  // The neck shows the notes of the bar in their place, and lights the one that sounds.
  const bar = written.filter(
    (e) => e.startTick >= measures[current].start && e.startTick < measures[current].end,
  );
  const active = t.playing
    ? bar.filter((e) => e.startTick <= tick && e.startTick + e.durationTicks > tick)
    : [];
  const marks = roleLayers([...bar, ...active], roles);
  for (const mark of marks.values()) mark.className += " layer-tone";
  return (
    <section className="home-demo" aria-labelledby="demo-title">
      <div className="home-demo-head">
        <h2 id="demo-title">Cuatro compases, cuatro maneras de tocarlos</h2>
        <button className="primary" onClick={t.playing ? t.stop : t.play}>
          {t.playing ? "Parar" : "Escuchar con la banda"}
        </button>
      </div>
      <div className="layer-switch" role="group" aria-label="Qué toca la guitarra">
        {demoTakes.map((x, i) => (
          <button
            key={x.label}
            aria-pressed={choice === i}
            onClick={() => (choice === i ? t.play() : change(() => choose(i), true))}
          >
            {x.label}
          </button>
        ))}
      </div>
      <p>{demoSentence(take.says, material)}</p>
      <Fretboard
        start={Math.min(...frets)}
        end={Math.max(...frets)}
        tuning={material.tuning}
        notes={new Set(bar.map((e) => e.pitch! % 12))}
        positions={bar.map((e) => ({ string: e.string!, fret: e.fret!, midi: e.pitch! }))}
        layers={marks}
        root={root}
        names={new Map(Array.from({ length: 12 }, (_, n) => [n, spellOver(n, chord, root)]))}
        active={active}
        onNote={t.audition}
      />
      <div style={{ "--bars": shown } as CSSProperties}>
        <div className="karaoke-chords" aria-hidden="true">
          {page.map((m, i) => (
            <span key={m.start} className={first + i === current ? "current" : ""}>
              {chordName(harmony[first + i], root)}
            </span>
          ))}
        </div>
        <Tablature
          events={line}
          active={new Set(active.map((e) => e.id))}
          tuning={material.tuning}
          offsetTick={from}
          durationTicks={to - from}
          beatsPerBar={score.beatsPerBar}
          firstBar={first + 1}
          proportional
          follow={false}
          cursorTick={tick}
          onSeek={t.seek}
          onAudition={t.audition}
        />
      </div>
      <div className="note-role-legend">
        {present.map((r) => (
          <span key={r} className={"role-" + r}>
            <i /> {roleLabels[r]}
          </span>
        ))}
      </div>
      <div className="home-demo-controls">
        <label>
          Banda{" "}
          <select
            value={style.style}
            onChange={(e) => change(() => setStyle(demoBands.find((b) => b.style === e.target.value)!), true)}
          >
            {demoBands.map((b) => (
              <option key={b.style} value={b.style}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tonalidad{" "}
          <select value={tonic} onChange={(e) => change(() => setTonic(+e.target.value), true)}>
            {Array.from({ length: 12 }, (_, n) => (
              <option key={n} value={n}>
                {spellIn(n, n)}
              </option>
            ))}
          </select>
        </label>
        <label className="check" title="La guitarra calla y la banda sigue">
          <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Ahora toco yo
        </label>
        <button className="link" onClick={() => onChapter(take.chapter)}>
          {take.learn} <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}

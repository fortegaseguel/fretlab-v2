import { localStudy } from "../workshops";
import { offsetTo } from "../tonic";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { accompany } from "../accompaniment";
import { defaultMix } from "../clean-audio";
import { realize, type Example } from "../guided-material";
import { chordName, spellIn } from "../harmonic-map";
import { canSwing, interpret, swing, swingStyles, swungBeats, unswung } from "../interpretation";
import { upcomingAttacks } from "../next-attack";
import { usePreference } from "../preferences";
import { spellOver } from "../theory";
import { useTransport } from "../transport";
import { isNarrow } from "../zoom";
import { Fretboard } from "./Fretboard";
import { Notation } from "./Notation";
import { measureIndex, scoreMeasures } from "./score-measures";
import { Tablature } from "./Tablature";

/** How much of the written guitar sounds. */
const guides = {
  full: { label: "Escucharla", volume: defaultMix.lead, help: "La guitarra toca la melodía entera." },
  soft: { label: "Con ayuda", volume: 0.22, help: "La melodía suena bajito para que no te pierdas." },
  off: { label: "Tú", volume: 0, help: "Suena la banda y la guitarra eres tú." },
} as const;
type Guide = keyof typeof guides;
const speeds = [60, 75, 90, 100];

/** The piece that closes a lesson, to play along: the neck on top and one line of music under it. */
export function Karaoke({
  pieces,
  min,
  max,
  strings,
  tonic,
  onTonic,
  onNext,
  nextLabel,
}: {
  pieces: { label: string; example: Example }[];
  /** Writes the names of the notes in the key of the lesson. */
  min: number;
  max: number;
  strings: number[];
  tonic: number;
  onTonic: (tonic: number) => void;
  onNext: () => void;
  nextLabel: string;
}) {
  const [choice, choose] = useState(0);
  const { example } = pieces[Math.min(choice, pieces.length - 1)];
  const delta = offsetTo(tonic, example.root);
  const say = (text: string) => localStudy(text, delta);
  const material = useMemo(() => {
    try {
      return realize(example, Math.min(min, max), Math.max(min, max), { strings }, delta);
    } catch {
      // The region of the lesson may be too small for a whole piece.
      return realize(example, 0, 12, {}, delta);
    }
  }, [example, min, max, strings, delta]);
  const { score, tuning, root } = material;
  const harmony = useMemo(() => material.harmony ?? [], [material]);
  const measures = useMemo(() => scoreMeasures(score), [score]);
  const [guide, setGuide] = usePreference<Guide>("karaoke.guide", "soft", (g) => g in guides);
  const [speed, setSpeed] = usePreference<number>("karaoke.speed", 75, (s) => speeds.includes(s));
  const [neck, setNeck] = usePreference<boolean>("karaoke.neck", true);
  const [tab, setTab] = usePreference<boolean>("karaoke.tab", true);
  const [staff, setStaff] = usePreference<boolean>("karaoke.staff", false);
  const [loop, setLoop] = useState(false);
  const [part, setPart] = useState(-1);
  const [finished, setFinished] = useState(false);
  const size = () => (isNarrow(760) ? 2 : isNarrow(1280) ? 1 : 0);
  const [small, setSmall] = useState(size);
  useEffect(() => {
    const check = () => setSmall(size());
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  // Sixteenth notes need wider bars.
  const dense = useMemo(() => example.attacks.some((a) => a.duration <= 0.25), [example]);
  const perLine = (small === 2 ? 2 : 4) / (dense && (small || staff) ? 2 : 1);
  const parts = useMemo(
    () =>
      Array.from({ length: Math.ceil(measures.length / 4) }, (_, i) => ({
        from: i * 4,
        to: Math.min(measures.length, i * 4 + 4),
      })),
    [measures],
  );
  useEffect(() => {
    setPart(-1);
    setFinished(false);
  }, [score]);
  const chosen = parts[part];
  const range: [number, number] = chosen
    ? [measures[chosen.from].start, measures[chosen.to - 1].end]
    : [0, measures[measures.length - 1].end];

  const style = material.style ?? "plain";
  const written = useMemo(
    () =>
      score.events.some((e) => e.articulation && !["normal", "tie"].includes(e.articulation))
        ? score.events
        : (interpret(score.events, measures, harmony, root)?.events ?? score.events),
    [score, measures, harmony, root],
  );
  const swinging = useMemo(() => swingStyles.has(style) && canSwing(score.events), [style, score]);
  const grid = useMemo(() => swungBeats(score.events), [score]);
  const audible = useMemo(
    () => ({
      ...score,
      events: [...(swinging ? swing(written) : written), ...accompany(harmony, style, score.beatsPerBar)],
    }),
    [score, swinging, written, harmony, style],
  );
  const mix = useMemo(() => ({ ...defaultMix, lead: guides[guide].volume }), [guide]);
  const bpm = Math.round(((score.tempo[0]?.bpm ?? 90) * speed) / 100);
  const t = useTransport(audible, bpm, loop, range, mix, "clean", score.beatsPerBar);
  const tick = Math.min(
    swinging ? unswung(t.tick, grid) : t.tick,
    Math.max(0, measures[measures.length - 1].end - 1),
  );

  // Reaching the end is different from stopping: only the first one closes a turn.
  const stopped = useRef(true);
  const was = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const start = () => {
    stopped.current = false;
    // The neck and the line that sounds fit together from here.
    stage.current?.scrollIntoView({ block: "start" });
    setFinished(false);
    t.play();
  };
  const halt = (action: () => void) => {
    stopped.current = true;
    action();
  };
  useEffect(() => {
    if (was.current && !t.playing && !stopped.current) setFinished(true);
    was.current = t.playing;
  }, [t.playing]);
  // A change of speed, part or repetition rewinds the player. It is not the end of a turn.
  const change = (action: () => void) => {
    stopped.current = true;
    setFinished(false);
    action();
  };
  const again = useRef(false);
  const another = (action: () => void) => {
    change(action);
    again.current = true;
  };
  useEffect(() => {
    if (!again.current) return;
    again.current = false;
    start();
  });
  const toggle = t.playing ? () => halt(t.pause) : start;
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input,select,textarea,button,[contenteditable=true]")
      )
        return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.key === "Escape") halt(t.stop);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [t]);

  const current = measureIndex(measures, tick);
  const line = Math.floor(current / perLine);
  const lead = useMemo(
    () =>
      Array.from({ length: Math.ceil(measures.length / perLine) }, (_, i) => {
        const from = measures[i * perLine].start,
          to = measures[Math.min(measures.length, (i + 1) * perLine) - 1].end;
        return { from, to, events: written.filter((e) => e.startTick >= from && e.startTick < to) };
      }),
    [written, measures, perLine],
  );
  const { from, to, events } = lead[line];
  const firstBar = line * perLine,
    lastBar = Math.min(measures.length, firstBar + perLine);
  /** Start of the page before or after, inside the part that is being practised. */
  const turn = (step: number) => {
    const at = lead[line + step]?.from;
    if (at === undefined || at >= range[1] || lead[line + step].to <= range[0]) return;
    return Math.max(at, range[0]);
  };
  const active = written.filter((e) => e.startTick <= tick && e.startTick + e.durationTicks > tick);
  const activeIds = new Set(t.playing ? active.map((e) => e.id) : []);
  const upcoming = upcomingAttacks(score.events, tick, range, loop, 2);
  const chordIndex = harmony.findIndex((h) => h.start <= tick && h.end > tick);
  const chord = harmony[chordIndex];
  const next = harmony[chordIndex + 1];
  const names = new Map(Array.from({ length: 12 }, (_, n) => [n, spellOver(n, chord, root)]));
  const beat = Math.floor((tick - measures[current].start) / 480);
  const faster = speeds[speeds.indexOf(speed) + 1];
  return (
    <section className="lesson-card karaoke" aria-label="Pieza final para tocar encima">
      <header className="karaoke-head">
        <div>
          <h2>{say(example.title)}</h2>
          <p>{say(example.intention)}</p>
        </div>
        {pieces.length > 1 && (
          <div className="focus-switch" role="group" aria-label="Versión de la pieza">
            {pieces.map((p, i) => (
              <button
                key={p.example.title}
                aria-pressed={choice === i}
                onClick={() => change(() => choose(i))}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </header>
      <div className="karaoke-controls">
        <div className="focus-switch" role="group" aria-label="Guitarra de ayuda">
          {(Object.keys(guides) as Guide[]).map((id) => (
            <button key={id} title={guides[id].help} aria-pressed={guide === id} onClick={() => setGuide(id)}>
              {guides[id].label}
            </button>
          ))}
        </div>
        <label>
          Tonalidad{" "}
          <select value={tonic} onChange={(e) => change(() => onTonic(+e.target.value))}>
            {Array.from({ length: 12 }, (_, n) => (
              <option key={n} value={n}>
                {spellIn(n, n)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Velocidad{" "}
          <select value={speed} onChange={(e) => change(() => setSpeed(+e.target.value))}>
            {speeds.map((s) => (
              <option key={s} value={s}>
                {s}%
              </option>
            ))}
          </select>
        </label>
        <label>
          Tramo{" "}
          <select value={part} onChange={(e) => change(() => setPart(+e.target.value))}>
            <option value={-1}>Toda la pieza</option>
            {parts.map((p, i) => (
              <option key={i} value={i}>
                {p.to === p.from + 1 ? "Compás " + p.to : "Compases " + (p.from + 1) + " a " + p.to}
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={loop} onChange={(e) => change(() => setLoop(e.target.checked))} />{" "}
          Repetir
        </label>
        <div className="karaoke-views" role="group" aria-label="Qué quieres ver">
          {(
            [
              ["Mástil", neck, setNeck],
              ["Tablatura", tab, setTab],
              ["Partitura", staff, setStaff],
            ] as const
          ).map(([name, shown, show]) => (
            <label className="check" key={name}>
              <input type="checkbox" checked={shown} onChange={(e) => show(e.target.checked)} /> {name}
            </label>
          ))}
        </div>
      </div>
      <div className="karaoke-now transportbar" aria-live="off" ref={stage}>
        <div className="karaoke-play">
          <button
            className="ft-play primary"
            aria-label={t.playing ? "Pausar" : "Reproducir"}
            title={(t.playing ? "Pausar" : "Reproducir") + " (espacio)"}
            onClick={toggle}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {t.playing ? <path d="M8 5v14M16 5v14" /> : <path d="M7 4.5v15l12-7.5z" />}
            </svg>
          </button>
          <button className="ft-icon" aria-label="Detener" title="Detener (Esc)" onClick={() => halt(t.stop)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
            </svg>
          </button>
          <small>{bpm} bpm</small>
        </div>
        <p>
          <small>Ahora</small>
          <strong>{chord ? chordName(chord, root) : "—"}</strong>
        </p>
        <p className="karaoke-beats" aria-hidden="true">
          {t.count > 0 ? (
            <b>{score.beatsPerBar - t.count + 1}</b>
          ) : (
            Array.from({ length: score.beatsPerBar }, (_, i) => (
              <i key={i} className={t.playing && i === beat ? "on" : ""} />
            ))
          )}
        </p>
        {(tab || staff) && (
          <div className="karaoke-turn">
            <button
              className="ft-icon"
              aria-label="Página anterior"
              disabled={turn(-1) === undefined}
              onClick={() => halt(() => t.seek(turn(-1)!))}
            >
              ←
            </button>
            <span>
              {lastBar === firstBar + 1
                ? "Compás " + lastBar
                : "Compases " + (firstBar + 1) + " a " + lastBar}{" "}
              de {measures.length}
            </span>
            <button
              className="ft-icon"
              aria-label="Página siguiente"
              disabled={turn(1) === undefined}
              onClick={() => halt(() => t.seek(turn(1)!))}
            >
              →
            </button>
          </div>
        )}
        <p className="karaoke-next">
          <small>Después</small>
          <strong>{next ? chordName(next, root) : "Final"}</strong>
        </p>
      </div>
      {t.count > 0 && (
        <p className="sr-only" role="status">
          Preparación
        </p>
      )}
      {neck && (
        <Fretboard
          start={material.min}
          end={material.max}
          tuning={tuning}
          notes={new Set(active.flatMap((e) => (e.pitch === undefined ? [] : [e.pitch % 12])))}
          root={root}
          names={names}
          active={active}
          expected={upcoming[0] ?? []}
          upcoming={upcoming}
          positions={active.flatMap((e) =>
            e.string === undefined || e.fret === undefined || e.pitch === undefined
              ? []
              : [
                  {
                    string: e.string,
                    fret: e.fret,
                    midi: e.pitch,
                    finger: e.finger,
                    stretch: e.stretch,
                    barre: e.barre,
                  },
                ],
          )}
          onNote={t.audition}
        />
      )}
      {(tab || staff) && (
        <div className="karaoke-page" style={{ "--bars": perLine } as CSSProperties}>
          {tab && (
            <div>
              <div className="karaoke-chords" aria-hidden="true">
                {measures.slice(firstBar, lastBar).map((m, j) => (
                  <span key={m.start} className={firstBar + j === current ? "current" : ""}>
                    <small>{firstBar + j + 1}</small>
                    {harmony
                      .filter((h) => h.start < m.end && h.end > m.start)
                      .map((h) => chordName(h, root))
                      .join(" · ")}
                  </span>
                ))}
              </div>
              <Tablature
                events={events}
                active={activeIds}
                tuning={tuning}
                offsetTick={from}
                durationTicks={to - from}
                beatsPerBar={score.beatsPerBar}
                firstBar={firstBar + 1}
                proportional
                follow={false}
                cursorTick={tick}
                onSeek={(at) => halt(() => t.seek(at))}
                onAudition={t.audition}
              />
            </div>
          )}
          {staff && (
            <Notation
              events={written}
              activeBar={current}
              cursorTick={tick}
              measures={measures}
              harmony={harmony}
              root={root}
              from={firstBar}
              to={lastBar}
              onSeek={(at) => halt(() => t.seek(at))}
            />
          )}
        </div>
      )}
      {finished && (
        <div className="karaoke-end" role="status">
          <p>
            {guide === "off"
              ? "Has llegado al final con la banda. ¿Qué compás te gustaría repetir con más calma?"
              : "Has llegado al final. Cuando te sientas a gusto, prueba sin ayuda."}
          </p>
          <div className="controls">
            <button onClick={() => another(() => {})}>Otra vez</button>
            {guide !== "off" && <button onClick={() => another(() => setGuide("off"))}>Sin ayuda</button>}
            {faster && <button onClick={() => another(() => setSpeed(faster))}>Un poco más rápido</button>}
          </div>
        </div>
      )}
      <nav className="lesson-nav" aria-label="Avanzar en la lección">
        <span />
        <button className="primary cta" onClick={onNext}>
          {nextLabel} <span aria-hidden="true">→</span>
        </button>
      </nav>
    </section>
  );
}

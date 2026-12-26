import { PassageLab } from "./PassageLab";
import { neutral } from "../expression";
import { canSwing, interpret, swing, swingStyles, swungBeats, unswung } from "../interpretation";
import { accompany } from "../accompaniment";
import { TheoryDesk } from "./TheoryDesk";
import { usePreference } from "../preferences";
import { upcomingAttacks } from "../next-attack";
import { defaultMix, toneLabels, type Tone } from "../clean-audio";
import { STYLES, type StyleId } from "../style-backing";
import { ChordStrip } from "./ChordStrip";
import { scoreMeasures, measureIndex } from "./score-measures";
import { inferHarmony, formulas, chordName } from "../harmonic-map";
import { FloatingTransport } from "./FloatingTransport";
import { useEffect, useRef } from "react";
import { Panels } from "./Panels";
import { NoteRoleStrip } from "./NoteRoleStrip";
import { analyzeRoles, roleLayers } from "../note-roles";
import { spellOver } from "../theory";
import { useMemo, useState } from "react";
import { Fretboard } from "./Fretboard";
import { Notation } from "./Notation";
import { Tablature } from "./Tablature";
import { barIdeas } from "../bar-ideas";
import { circleWorthy } from "../circle-path";
import { FifthsCircle } from "./FifthsCircle";
import { chordRole } from "../chord-role";
import { useTransport } from "../transport";
import type { Material } from "../session";
export type LessonFocus = "practice" | "analysis";
export function Instrument({
  material,
  compact = false,
  demonstrate = false,
  autoPlay = false,
  improvising = false,
  repeat = false,
  workshop = false,
  panelKey,
  focus,
  circle: circleFirst = false,
}: {
  material: Material;
  compact?: boolean;
  demonstrate?: boolean;
  autoPlay?: boolean;
  improvising?: boolean;
  /** Show the progression on the circle of fifths from the start, as harmony lessons do. */
  circle?: boolean;
  /** Start with the loop on, for short passages. */
  repeat?: boolean;
  workshop?: boolean;
  panelKey?: string;
  /** Lessons show playing tools or analysis tools. Without it, everything is visible. */
  focus?: LessonFocus;
}) {
  const { score, tuning, root, min, max } = material;
  const [bpm, setBpm] = usePreference(
      // A study written for a tempo keeps its own setting.
      "tempo." + material.source + (material.style ? "." + material.title : ""),
      score.tempo[0]?.bpm ?? 90,
    ),
    [loop, setLoop] = useState(improvising || repeat),
    [first, setFirst] = useState(1),
    [last, setLast] = useState(Math.max(1, scoreMeasures(score).length)),
    [muted, setMuted] = useState(false),
    [backing, setBacking] = useState(demonstrate),
    [wantsChordTones, setChordTones] = useState(false),
    [click, setClick] = useState(() => localStorage.getItem("fretlab.click") === "true"),
    [mix, setMix] = usePreference("mix." + material.source, defaultMix),
    [tone, setTone] = usePreference<Tone>("tone." + material.source, "clean"),
    [countIn, setCountIn] = usePreference("countIn." + material.source, 0),
    [forecast, setForecast] = usePreference("forecast", 3),
    [chosenStyle, setStyle] = usePreference<StyleId | "plain" | "auto">("feel." + material.source, "auto"),
    [wantsRoles, setShowRoles] = usePreference("roles", true);
  const playing = focus !== "analysis",
    analysing = focus !== "practice";
  // The neck keeps one message while practising: where to play now and next.
  // Improvising over a silent example, it shows the notes of the chord that sounds.
  const free = improvising && score.events.every((e) => e.muted);
  const chordTones = free || (analysing && wantsChordTones),
    showRoles = analysing && wantsRoles;
  const style = chosenStyle === "auto" ? (material.style ?? "plain") : chosenStyle;
  const measures = useMemo(() => scoreMeasures(score), [score]);
  const bars = Math.max(1, measures.length);
  const harmony = useMemo(() => material.harmony ?? inferHarmony(score), [material, score]);
  const roles = useMemo(() => analyzeRoles(score.events, harmony, root), [score, harmony, root]);
  // What each bar does and what each chord is for, as in the lessons. Off unless asked for.
  const [comments, setComments] = usePreference("instrument.comments", false);
  // The progression on the circle of fifths. Harmony lessons open with it; elsewhere it waits.
  const [circle, setCircle] = usePreference(
    circleFirst ? "instrument.circle.harmony" : "instrument.circle",
    circleFirst,
  );
  const worthy = useMemo(() => circleWorthy(harmony), [harmony]);
  const ideas = useMemo(
    () => (comments ? barIdeas(score.events, measures, harmony, roles, root) : []),
    [comments, score, measures, harmony, roles, root],
  );
  const range: [number, number] = [
    measures[Math.min(first - 1, bars - 1)]?.start ?? 0,
    measures[Math.min(last, bars) - 1]?.end ?? score.durationTicks,
  ];
  const [expressive, setExpressive] = useState(true);
  const compare = useRef(false);
  const hasEffects = useMemo(
    () =>
      material.source !== "study" &&
      score.events.some((e) => !e.muted && e.articulation && !["normal", "tie"].includes(e.articulation)),
    [score, material.source],
  );
  // Lessons are written plain. The performer's reading is added here and can be switched off.
  const reading = useMemo(
    () =>
      hasEffects || material.source === "import" || score.events.every((e) => e.muted)
        ? null
        : interpret(score.events, measures, harmony, root),
    [hasEffects, material.source, score, measures, harmony, root],
  );
  const written = reading && expressive ? reading.events : score.events;
  const swinging = useMemo(
    () => backing && swingStyles.has(style) && canSwing(score.events),
    [backing, style, score],
  );
  const swingGrid = useMemo(() => swungBeats(score.events), [score]);
  const melody = useMemo(() => {
    if (written.some((e) => e.voice === "melody")) return written.filter((e) => e.voice === "melody");
    const top = new Map<number, (typeof written)[number]>();
    for (const e of written)
      if ((top.get(e.startTick)?.pitch ?? -1) < (e.pitch ?? -1)) top.set(e.startTick, e);
    return [...top.values()];
  }, [written]);
  const [respond, setRespond] = useState(false);
  const [request, setRequest] = useState(0);
  const audible = useMemo(
    () => ({
      ...score,
      events: [
        ...[(muted ? melody : written).filter((e) => !respond || e.startTick < measures[2].start)]
          .map((events) => (swinging ? swing(events) : events))[0]
          .map((e) => (expressive ? e : neutral(e))),
        ...(backing ? accompany(harmony, style, score.beatsPerBar) : []),
        ...(click
          ? measures.flatMap((m) => {
              const d = m.denominator ?? 4;
              // Compound meters are felt in dotted quarters.
              const pulse = d === 8 && m.numerator % 3 === 0 ? 720 : 1920 / d;
              return Array.from({ length: Math.ceil((m.end - m.start) / pulse) }, (_, i) => ({
                id: "click:" + m.start + ":" + i,
                track: "click" as const,
                pitch: i === 0 ? 84 : 79,
                startTick: m.start + i * pulse,
                durationTicks: 72,
                velocity: 100,
              }));
            })
          : []),
      ],
    }),
    [respond, expressive, melody, written, swinging, score, muted, backing, harmony, click, measures, style],
  );
  const t = useTransport(audible, bpm, loop, range, mix, tone, countIn);
  // Views follow the written rhythm even when the sound is swung.
  const tick = swinging ? unswung(t.tick, swingGrid) : t.tick;
  function practice(start: number, end: number, reply: boolean, repeat: boolean) {
    setFirst(start);
    setLast(end);
    setRespond(reply);
    setLoop(repeat);
    if (reply) setBacking(true);
    setRequest((n) => n + 1);
  }
  useEffect(() => {
    if (request) {
      t.stop();
      t.play();
    }
  }, [request]);
  function hear(value: boolean) {
    t.stop();
    if (value === expressive) t.play();
    else {
      compare.current = true;
      setExpressive(value);
    }
  }
  useEffect(() => {
    if (compare.current) {
      compare.current = false;
      t.play();
    }
  }, [expressive]);
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoPlay && !autoStarted.current) {
      autoStarted.current = true;
      t.play();
    }
  }, [autoPlay]);
  const workspace = useRef<HTMLDivElement>(null);
  const current = measureIndex(measures, Math.min(tick, Math.max(0, score.durationTicks - 1)));
  const chord = harmony.find((h) => h.start <= tick && h.end > tick);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!workspace.current || !workspace.current.getClientRects().length) return;
      const visible = Array.from(document.querySelectorAll(".instrument-workspace")).filter(
        (el) => el.getClientRects().length,
      );
      if (visible[0] !== workspace.current) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input,select,textarea,button,[contenteditable=true]")
      )
        return;
      if (e.code === "Space") {
        e.preventDefault();
        t.playing ? t.pause() : t.play();
      } else if (e.key === "Escape") t.stop();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [t]);
  // The neck shows what the guitar plays: the same notes the transport sounds. Silenced voices, and
  // the other voices when only the first one sounds, are neither lit nor announced.
  const heard = muted ? melody : written;
  const active = heard.filter(
    (e) => e.track === "lead" && !e.muted && e.startTick <= tick && e.startTick + e.durationTicks > tick,
  );
  const upcoming = upcomingAttacks(heard, tick, range, loop, forecast);
  // Each note is named by its own chord: B♭ over C♯°7, also when it is only announced.
  const noteNames = new Map(Array.from({ length: 12 }, (_, n) => [n, spellOver(n, chord, root)]));
  for (const e of [...upcoming.flat().reverse(), ...active])
    if (e.pitch !== undefined)
      noteNames.set(
        e.pitch % 12,
        spellOver(
          e.pitch,
          harmony.find((h) => h.start <= e.startTick && h.end > e.startTick),
          root,
        ),
      );
  const expected = upcoming[0] ?? [];
  // By layers, the neck always shows the notes in play over the chord that sounds.
  const { layer } = material;
  const tones =
    layer && chord ? formulas[chord.quality].slice(0, layer.size).map((n) => (n + chord.root) % 12) : [];
  const layerMarks = new Map(
    tones.map((n, i) => [
      n,
      {
        label: ["fundamental", "tercera", "quinta"][i] + " de " + chordName(chord!, root),
        symbol: "",
        className: "layer-tone " + ["role-root", "role-guide", "role-chord"][i],
      },
    ]),
  );
  const layerPlaces = layer
    ? layer.strings.flatMap((string) =>
        Array.from({ length: max - min + 1 }, (_, i) => ({
          string,
          fret: min + i,
          midi: tuning[string] + min + i,
        })).filter((p) => tones.includes(p.midi % 12)),
      )
    : [];
  const mixer = (
    <div className="ft-mixer" role="group" aria-label="Sonido, acompañamiento y mezcla">
      <div className="controls">
        <label>
          Guitarra{" "}
          <select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
            {(Object.keys(toneLabels) as Tone[]).map((id) => (
              <option key={id} value={id}>
                {toneLabels[id]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estilo{" "}
          <select
            value={chosenStyle}
            onChange={(e) => {
              setStyle(e.target.value as StyleId | "plain" | "auto");
              setBacking(true);
            }}
          >
            <option value="auto">
              Según el ejemplo{material.style ? " · " + STYLES[material.style] : ""}
            </option>
            <option value="plain">Acordes sostenidos</option>
            {Object.entries(STYLES).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mix-grid">
        {(
          [
            ["lead", "Guitarra"],
            ["bass", "Bajo"],
            ["harmony", "Acordes"],
            ["drums", "Batería"],
            ["click", "Metrónomo"],
          ] as const
        ).map(([id, label]) => (
          <label key={id}>
            {label}
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              aria-label={"Volumen de " + label}
              aria-valuetext={Math.round(mix[id] * 100) + "%"}
              value={mix[id]}
              onChange={(e) => setMix((m) => ({ ...m, [id]: +e.target.value }))}
            />
            <span>{Math.round(mix[id] * 100)}%</span>
          </label>
        ))}
      </div>
    </div>
  );
  const links = playing && workshop && bars === 4 && (
    <PassageLab
      events={score.events}
      measures={measures}
      harmony={harmony}
      root={root}
      respond={respond}
      practice={practice}
    />
  );
  return (
    <div className="instrument-workspace" data-focus={focus} ref={workspace}>
      <FloatingTransport label="Reproductor" playing={t.playing} onToggle={t.playing ? t.pause : t.play}>
        {(mode) => (
          <div className="transportbar" data-mode={mode}>
            <div className="ft-row">
              <button
                className="ft-play primary"
                aria-label={t.playing ? "Pausar" : "Reproducir"}
                title={(t.playing ? "Pausar" : "Reproducir") + " (espacio)"}
                onClick={t.playing ? t.pause : t.play}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {t.playing ? <path d="M8 5v14M16 5v14" /> : <path d="M7 4.5v15l12-7.5z" />}
                </svg>
              </button>
              <button className="ft-icon" aria-label="Detener" title="Detener (Esc)" onClick={t.stop}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
                </svg>
              </button>
              <button
                className="ft-icon"
                aria-label="Volver a empezar"
                title="Volver a empezar"
                onClick={() => {
                  t.stop();
                  t.play();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4.2h4.2" />
                </svg>
              </button>
              <TempoControl bpm={bpm} onChange={setBpm} />
              <output className="ft-position" aria-live="off">
                <strong>
                  {current + 1}
                  <span>/{bars}</span>
                </strong>
                {chord && <em>{chordName(chord, root)}</em>}
              </output>
              <div className="ft-toggles" role="group" aria-label="Práctica">
                <button
                  aria-pressed={loop}
                  onClick={() => setLoop(!loop)}
                  title="Repetir los compases elegidos"
                >
                  Bucle
                </button>
                <button
                  aria-pressed={click}
                  onClick={() => {
                    setClick(!click);
                    localStorage.setItem("fretlab.click", String(!click));
                  }}
                  title="Metrónomo"
                >
                  Clic
                </button>
                <button
                  aria-pressed={backing}
                  disabled={!harmony.length}
                  onClick={() => setBacking(!backing)}
                  title="Acompañamiento de bajo y acordes"
                >
                  Base
                </button>
              </div>
            </div>
            <input
              className="timeline"
              type="range"
              aria-label="Posición en la pieza"
              min={0}
              max={score.durationTicks}
              step={1}
              value={t.tick}
              onChange={(e) => t.seek(+e.target.value)}
            />
            {mode !== "compact" && (
              <div className="ft-row ft-extra">
                <label>
                  Compases{" "}
                  <input
                    type="number"
                    min={1}
                    max={last}
                    value={first}
                    onChange={(e) => {
                      setRespond(false);
                      setFirst(Math.max(1, Math.min(last, +e.target.value)));
                    }}
                  />
                </label>
                <label>
                  a{" "}
                  <input
                    type="number"
                    min={first}
                    max={bars}
                    value={last}
                    onChange={(e) => {
                      setRespond(false);
                      setLast(Math.max(first, Math.min(bars, +e.target.value)));
                    }}
                  />
                </label>
                <label>
                  Cuenta previa{" "}
                  <select value={countIn} onChange={(e) => setCountIn(+e.target.value)}>
                    <option value={0}>No</option>
                    <option value={score.beatsPerBar}>1 compás</option>
                    <option value={2 * score.beatsPerBar}>2 compases</option>
                  </select>
                </label>
                <button
                  disabled={melody.length === score.events.length}
                  aria-pressed={muted}
                  onClick={() => setMuted(!muted)}
                >
                  Solo primera voz
                </button>
              </div>
            )}
            {mode === "expanded" ? (
              mixer
            ) : mode === "docked" ? (
              <details className="ft-mix-docked">
                <summary>Sonido, acompañamiento y mezcla</summary>
                {mixer}
              </details>
            ) : null}
          </div>
        )}
      </FloatingTransport>
      {hasEffects && (
        <div className="controls" role="group" aria-label="Interpretación expresiva">
          <strong>Interpretación expresiva</strong>
          <button aria-pressed={!expressive} onClick={() => hear(false)}>
            A · Sin técnicas
          </button>
          <button aria-pressed={expressive} onClick={() => hear(true)}>
            B · Con técnicas
          </button>
        </div>
      )}
      {reading && (
        <div className="interpretation">
          <div className="controls" role="group" aria-label="Interpretación">
            <button aria-pressed={!expressive} onClick={() => hear(false)}>
              {reading.designed ? "A · Solo notas" : "A · Como está escrito"}
            </button>
            <button aria-pressed={expressive} onClick={() => hear(true)}>
              {reading.designed ? "B · Con técnicas" : "B · Interpretado"}
            </button>
          </div>
          {analysing && expressive && (
            <details>
              <summary>
                {reading.choices.length
                  ? "Qué hace el intérprete · " +
                    reading.choices.length +
                    (reading.choices.length === 1 ? " decisión" : " decisiones")
                  : "Qué hace el intérprete · solo acentos"}
              </summary>
              <p>
                El primer tiempo manda, los contratiempos ceden y la nota más aguda del acorde canta. Las
                notas y el ritmo son los escritos.
              </p>
              {reading.choices.length > 0 && (
                <ol>
                  {reading.choices.map((c) => (
                    <li key={c.tick + c.text}>
                      <button onClick={() => t.seek(c.tick)}>Compás {c.bar + 1}</button> {c.text}
                    </li>
                  ))}
                </ol>
              )}
            </details>
          )}
        </div>
      )}
      {t.count > 0 && (
        <div className="count-in" role="status">
          Preparación · {t.count}
        </div>
      )}
      <div className="sectionhead">
        <small>
          COMPÁS {current + 1} / {bars}
        </small>
        <label>
          <input type="checkbox" checked={comments} onChange={(e) => setComments(e.target.checked)} />{" "}
          Comentarios
        </label>
        {worthy && (
          <label>
            <input type="checkbox" checked={circle} onChange={(e) => setCircle(e.target.checked)} /> Círculo
            de quintas
          </label>
        )}
        {analysing && (
          <>
            <label>
              <input type="checkbox" checked={chordTones} onChange={(e) => setChordTones(e.target.checked)} />{" "}
              Notas del acorde
            </label>
            <label>
              <input type="checkbox" checked={showRoles} onChange={(e) => setShowRoles(e.target.checked)} />{" "}
              Funciones de las notas
            </label>
          </>
        )}
        {playing && !free && (
          <label>
            Anticipar{" "}
            <select value={forecast} onChange={(e) => setForecast(+e.target.value)}>
              {[0, 1, 2, 3, 4, 6].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "Ocultar" : n === 1 ? "1 ataque" : n + " ataques"}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {comments && (
        <p className="bar-comment" role="status">
          <strong>Compás {current + 1}</strong>
          {/* Both lines are always there, empty or not, so nothing below moves. */}
          <span title={ideas[current] || undefined}>{ideas[current] || "\u00a0"}</span>
          <span>
            {chord
              ? chordName(chord, root) +
                " · " +
                chordRole(chord, harmony[harmony.indexOf(chord) + 1], root, harmony)
              : "\u00a0"}
          </span>
        </p>
      )}
      {focus !== "practice" && links}
      {respond && (
        <div className="controls">
          <strong role="status">{current < 2 ? "Escucha la llamada" : "Tu turno · responde"}</strong>
          <button onClick={() => practice(1, 4, false, false)}>Volver al ejemplo completo</button>
        </div>
      )}
      <ChordStrip measures={measures} harmony={harmony} tonic={root} tick={tick} onSeek={t.seek} />
      {circle && worthy && (
        <FifthsCircle
          className="in-instrument"
          harmony={harmony}
          tonic={root}
          current={chord ? harmony.indexOf(chord) : undefined}
          onChord={(i) => t.seek(harmony[i].start)}
        />
      )}
      {showRoles && harmony.length > 0 && (
        <NoteRoleStrip
          events={score.events}
          roles={roles}
          measure={measures[current]}
          tick={tick}
          root={root}
          onSeek={t.seek}
        />
      )}
      <Panels
        storageKey={panelKey ? "fretlab.panels." + panelKey : undefined}
        neck={
          <Fretboard
            start={layer ? 0 : min}
            end={layer ? layer.neckEnd : max}
            strings={layer?.strings}
            tuning={tuning}
            notes={
              new Set(
                layer
                  ? [...tones, ...active.map((e) => e.pitch! % 12)]
                  : chordTones && chord
                    ? formulas[chord.quality].map((n) => (n + chord.root) % 12)
                    : active.flatMap((e) => (e.pitch === undefined ? [] : [e.pitch % 12])),
              )
            }
            root={(layer || chordTones) && chord ? chord.root : root}
            names={noteNames}
            layers={layer ? layerMarks : showRoles && !chordTones ? roleLayers(active, roles) : undefined}
            active={free ? [] : active}
            expected={free ? [] : expected}
            upcoming={free ? [] : upcoming}
            positions={
              chordTones && !layer
                ? undefined
                : active
                    .flatMap((e) =>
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
                    )
                    .concat(
                      layerPlaces.map((p) => ({
                        ...p,
                        finger: undefined,
                        stretch: undefined,
                        barre: undefined,
                      })),
                    )
            }
            onNote={t.audition}
          />
        }
        tab={
          <Tablature
            events={written}
            active={new Set(active.map((e) => e.id))}
            tuning={tuning}
            durationTicks={score.durationTicks}
            beatsPerBar={score.beatsPerBar}
            measures={score.measures}
            cursorTick={Math.min(tick, Math.max(0, score.durationTicks - 1))}
            onSeek={t.seek}
            onAudition={t.audition}
          />
        }
        score={
          <Notation
            events={written}
            activeBar={current}
            cursorTick={tick}
            measures={measures}
            harmony={harmony}
            root={root}
            onSeek={t.seek}
          />
        }
      />
      {focus === "practice" && links}
      {analysing && (
        <TheoryDesk
          startOpen={focus === "analysis"}
          events={score.events}
          measures={measures}
          harmony={harmony}
          root={root}
          current={chord}
          onAudition={t.audition}
        />
      )}
    </div>
  );
}

const clampTempo = (n: number) => Math.min(240, Math.max(30, Math.round(n)));
/**
 * The tempo, written or nudged. What is typed is kept as it is until Enter or leaving the box:
 * clamping each keystroke turned «8» into 30 and then «80» into 240.
 */
function TempoControl({ bpm, onChange }: { bpm: number; onChange: (bpm: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== "" && !Number.isNaN(+draft)) onChange(clampTempo(+draft));
    setDraft(null);
  };
  // One by one; with Shift, five by five.
  const nudge = (sign: number, big: boolean) => {
    setDraft(null);
    onChange(clampTempo(bpm + sign * (big ? 5 : 1)));
  };
  return (
    <div className="tempo-control" role="group" aria-label="Tempo">
      <button
        aria-label="Bajar el tempo"
        title="Baja 1 · con Mayús, 5"
        onClick={(e) => nudge(-1, e.shiftKey)}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label="Tempo en pulsos por minuto"
        value={draft ?? String(bpm)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commit();
            e.currentTarget.blur();
          } else if (e.key === "Escape") {
            setDraft(null);
            e.currentTarget.blur();
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            nudge(e.key === "ArrowUp" ? 1 : -1, e.shiftKey);
          }
        }}
      />
      <span aria-hidden="true">bpm</span>
      <button aria-label="Subir el tempo" title="Sube 1 · con Mayús, 5" onClick={(e) => nudge(1, e.shiftKey)}>
        +
      </button>
    </div>
  );
}

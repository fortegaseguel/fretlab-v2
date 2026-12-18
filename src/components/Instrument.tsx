import { TheoryDesk } from "./TheoryDesk";
import { usePreference } from "../preferences";
import { upcomingAttacks } from "../next-attack";
import { defaultMix, type Tone } from "../clean-audio";
import { backingEvents as styledBacking, STYLES, type StyleId } from "../style-backing";
import { ChordStrip } from "./ChordStrip";
import { scoreMeasures, measureIndex } from "./score-measures";
import { inferHarmony, backingEvents, formulas } from "../harmonic-map";
import { useEffect, useRef } from "react";
import { Panels } from "./Panels";
import { NoteRoleStrip } from "./NoteRoleStrip";
import { analyzeRoles } from "../note-roles";
import { useMemo, useState } from "react";
import { Fretboard } from "./Fretboard";
import { Notation } from "./Notation";
import { Tablature } from "./Tablature";
import { useTransport } from "../transport";
import type { Material } from "../session";
function roleLayers(active: Material["score"]["events"], roles: ReturnType<typeof analyzeRoles>) {
  const layers = new Map<number, { label: string; symbol: string; className: string }>();
  for (const e of active) {
    const r = roles.get(e.id);
    if (r && e.pitch !== undefined)
      layers.set(((e.pitch % 12) + 12) % 12, {
        label: r.label + (r.degree ? " (" + r.degree + ")" : ""),
        symbol: r.degree,
        className: "role-" + r.role + (r.target ? " role-target" : ""),
      });
  }
  return layers;
}
export function Instrument({
  material,
  compact = false,
  demonstrate = false,
  autoPlay = false,
  panelKey,
}: {
  material: Material;
  compact?: boolean;
  demonstrate?: boolean;
  autoPlay?: boolean;
  panelKey?: string;
}) {
  const { score, tuning, root, min, max } = material;
  const [bpm, setBpm] = usePreference("tempo." + material.source, score.tempo[0]?.bpm ?? 90),
    [loop, setLoop] = useState(false),
    [first, setFirst] = useState(1),
    [last, setLast] = useState(Math.max(1, scoreMeasures(score).length)),
    [muted, setMuted] = useState(false),
    [backing, setBacking] = useState(demonstrate),
    [chordTones, setChordTones] = useState(false),
    [click, setClick] = useState(() => localStorage.getItem("fretlab.click") === "true"),
    [mix, setMix] = usePreference("mix." + material.source, defaultMix),
    [tone, setTone] = usePreference<Tone>("tone." + material.source, "clean"),
    [countIn, setCountIn] = usePreference("countIn." + material.source, 0),
    [forecast, setForecast] = usePreference("forecast", 3),
    [style, setStyle] = usePreference<StyleId | "plain">("style." + material.source, "plain"),
    [showRoles, setShowRoles] = usePreference("roles", true);
  const measures = useMemo(() => scoreMeasures(score), [score]);
  const bars = Math.max(1, measures.length);
  const harmony = useMemo(() => material.harmony ?? inferHarmony(score), [material, score]);
  const roles = useMemo(() => analyzeRoles(score.events, harmony, root), [score, harmony, root]);
  const range: [number, number] = [
    measures[Math.min(first - 1, bars - 1)]?.start ?? 0,
    measures[Math.min(last, bars) - 1]?.end ?? score.durationTicks,
  ];
  const audible = useMemo(
    () => ({
      ...score,
      events: [
        ...(muted ? score.events.filter((e) => e.id.endsWith(":0")) : score.events),
        ...(backing
          ? style === "plain"
            ? backingEvents(harmony)
            : harmony.flatMap((h) =>
                styledBacking(
                  [{ root: h.root, intervals: formulas[h.quality], duration: (h.end - h.start) / 480 }],
                  style,
                ).map((e) => ({ ...e, id: h.start + ":" + e.id, startTick: e.startTick + h.start })),
              )
          : []),
        ...(click
          ? measures.flatMap((m) =>
              Array.from({ length: Math.ceil((m.end - m.start) / 480) }, (_, i) => ({
                id: "click:" + m.number + ":" + i,
                track: "click" as const,
                pitch: i === 0 ? 84 : 79,
                startTick: m.start + i * 480,
                durationTicks: 72,
                velocity: 100,
              })),
            )
          : []),
      ],
    }),
    [score, muted, backing, harmony, click, measures, style],
  );
  const t = useTransport(audible, bpm, loop, range, mix, tone, countIn);
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoPlay && !autoStarted.current) {
      autoStarted.current = true;
      t.play();
    }
  }, [autoPlay]);
  const workspace = useRef<HTMLDivElement>(null);
  const current = measureIndex(measures, Math.min(t.tick, Math.max(0, score.durationTicks - 1)));
  const chord = harmony.find((h) => h.start <= t.tick && h.end > t.tick);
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
  const active = score.events.filter(
    (e) => e.track === "lead" && e.startTick <= t.tick && e.startTick + e.durationTicks > t.tick,
  );
  const upcoming = upcomingAttacks(score.events, t.tick, range, loop, forecast);
  const expected = upcoming[0] ?? [];
  return (
    <div className="instrument-workspace" ref={workspace}>
      <div className="transportbar">
        <button className="primary" onClick={t.playing ? t.pause : t.play}>
          {t.playing ? "Pausar" : "Reproducir"}
        </button>
        <button onClick={t.stop}>Detener</button>
        <button
          onClick={() => {
            t.stop();
            t.play();
          }}
        >
          Repetir
        </button>
        <label>
          Tempo{" "}
          <input
            type="number"
            min={30}
            max={240}
            value={bpm}
            onChange={(e) => setBpm(Math.min(240, Math.max(30, +e.target.value)))}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={backing}
            disabled={!harmony.length}
            onChange={(e) => setBacking(e.target.checked)}
          />{" "}
          Base
        </label>
        <label>
          <input
            type="checkbox"
            checked={click}
            onChange={(e) => {
              setClick(e.target.checked);
              localStorage.setItem("fretlab.click", String(e.target.checked));
            }}
          />{" "}
          Metrónomo
        </label>
        <label>
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Bucle
        </label>
        <>
          <label>
            Compás{" "}
            <input
              type="number"
              min={1}
              max={last}
              value={first}
              onChange={(e) => setFirst(Math.max(1, Math.min(last, +e.target.value)))}
            />
          </label>
          <label>
            a{" "}
            <input
              type="number"
              min={first}
              max={bars}
              value={last}
              onChange={(e) => setLast(Math.max(first, Math.min(bars, +e.target.value)))}
            />
          </label>
          <label>
            <input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} /> Solo
            primera voz
          </label>
        </>
      </div>
      <details className="region-settings audio-settings">
        <summary>Sonido, acompañamiento y mezcla</summary>
        <div className="controls">
          <label>
            Guitarra{" "}
            <select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
              <option value="clean">Clean</option>
              <option value="warm">Jazz cálido</option>
              <option value="acoustic">Acústico</option>
            </select>
          </label>
          <label>
            Estilo{" "}
            <select
              value={style}
              onChange={(e) => {
                setStyle(e.target.value as StyleId | "plain");
                setBacking(true);
              }}
            >
              <option value="plain">Acordes sostenidos</option>
              {Object.entries(STYLES).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cuenta previa{" "}
            <select value={countIn} onChange={(e) => setCountIn(+e.target.value)}>
              <option value={0}>No</option>
              <option value={score.beatsPerBar}>1 compás</option>
              <option value={2 * score.beatsPerBar}>2 compases</option>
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
                value={mix[id]}
                onChange={(e) => setMix((m) => ({ ...m, [id]: +e.target.value }))}
              />
              <span>{Math.round(mix[id] * 100)}%</span>
            </label>
          ))}
        </div>
      </details>
      {t.count > 0 && (
        <div className="count-in" role="status">
          Preparación · {t.count}
        </div>
      )}
      <input
        className="timeline"
        type="range"
        min={0}
        max={score.durationTicks}
        step={1}
        value={t.tick}
        onChange={(e) => t.seek(+e.target.value)}
      />
      <div className="sectionhead">
        <small>
          COMPÁS {current + 1} / {bars}
        </small>
        <label>
          <input type="checkbox" checked={chordTones} onChange={(e) => setChordTones(e.target.checked)} />{" "}
          Notas del acorde
        </label>
        <label>
          <input type="checkbox" checked={showRoles} onChange={(e) => setShowRoles(e.target.checked)} />{" "}
          Funciones de las notas
        </label>
        <label>
          Región próxima{" "}
          <select value={forecast} onChange={(e) => setForecast(+e.target.value)}>
            {[0, 1, 2, 3, 4, 6].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? "Ocultar" : n + " ataques"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ChordStrip measures={measures} harmony={harmony} tonic={root} tick={t.tick} onSeek={t.seek} />
      {showRoles && harmony.length > 0 && (
        <NoteRoleStrip
          events={score.events}
          roles={roles}
          measure={measures[current]}
          tick={t.tick}
          root={root}
          onSeek={t.seek}
        />
      )}
      <Panels
        storageKey={panelKey ? "fretlab.panels." + panelKey : undefined}
        neck={
          <Fretboard
            start={min}
            end={max}
            tuning={tuning}
            notes={
              new Set(
                chordTones && chord
                  ? formulas[chord.quality].map((n) => (n + chord.root) % 12)
                  : active.flatMap((e) => (e.pitch === undefined ? [] : [e.pitch % 12])),
              )
            }
            root={chordTones && chord ? chord.root : root}
            names={new Map()}
            layers={showRoles && !chordTones ? roleLayers(active, roles) : undefined}
            active={active}
            expected={expected}
            upcoming={upcoming}
            positions={
              chordTones
                ? undefined
                : active.flatMap((e) =>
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
            }
            onNote={t.audition}
          />
        }
        tab={
          <Tablature
            events={score.events}
            active={new Set(active.map((e) => e.id))}
            tuning={tuning}
            durationTicks={score.durationTicks}
            beatsPerBar={score.beatsPerBar}
            measures={score.measures}
            cursorTick={Math.min(t.tick, Math.max(0, score.durationTicks - 1))}
            onSeek={t.seek}
            onAudition={t.audition}
          />
        }
        score={
          <Notation
            events={score.events}
            activeBar={current}
            cursorTick={t.tick}
            beatsPerBar={score.beatsPerBar}
            measures={score.measures}
            onSeek={t.seek}
          />
        }
      />
      <TheoryDesk harmony={harmony} root={root} current={chord} onAudition={t.audition} />
    </div>
  );
}

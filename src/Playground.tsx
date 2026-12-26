import { offsetTo, useTonic } from "./tonic";
import { pc } from "./theory";
import { Arrange } from "./components/Arrange";
import { ExpressionLab } from "./components/ExpressionLab";
import { Study } from "./Study";
import { ScaleFoundations } from "./components/ScaleFoundations";
import { usePreference, fretValid } from "./preferences";
import { useHistoryPlace } from "./history";
import { RegionBar } from "./components/RegionBar";
import { Workbench } from "./components/Workbench";
import { FretCount } from "./components/FretCount";
import { PositionTool } from "./components/PositionTool";
import { takeRequestedTool } from "./reference";
import { DegreeMap } from "./components/DegreeMap";
import { Caged } from "./components/Caged";
import { ChordLibrary } from "./components/ChordLibrary";
import { openReference } from "./reference";
import { scaleOptions } from "./scale-foundations";
import { bluesScales } from "./blues-scales";
import { useState, useRef, useEffect } from "react";
import { makeMaterial, transpose, simplify, type Material } from "./session";
import { realizeLesson, type LessonContext } from "./lesson-transfer";
import { cadenceStudies } from "./cadence-studies";
import { plans } from "./progression-study";
import { ProgressionEditor } from "./components/ProgressionEditor";
import { Instrument } from "./components/Instrument";
import { Fretboard } from "./components/Fretboard";
import { TryLesson } from "./components/TryLesson";
import { toolLessons } from "./lesson-finder";
import { noteName, voicings } from "./music";
const scales: Record<string, number[]> = {
  Mayor: [0, 2, 4, 5, 7, 9, 11],
  Menor: [0, 2, 3, 5, 7, 8, 10],
  Dórica: [0, 2, 3, 5, 7, 9, 10],
  Mixolidia: [0, 2, 4, 5, 7, 9, 10],
  ...Object.fromEntries(bluesScales.map((s) => [s.name, s.notes])),
};
const qualities: Record<string, number[]> = {
  Mayor: [0, 4, 7],
  Menor: [0, 3, 7],
  Disminuido: [0, 3, 6],
  Maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  "7": [0, 4, 7, 10],
};
const intervals = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"];
const tuning = [64, 59, 55, 50, 45, 40];
export function Playground({
  initialMaterial,
  onStudy,
  onSave,
  onJam,
  onCloseExample,
}: {
  initialMaterial?: Material | null;
  onStudy: () => void;
  onSave: (m: Material) => void;
  onJam: (m: Material) => void;
  onCloseExample?: () => void;
}) {
  const [root, setRoot] = useTonic(),
    [a, setA] = useState("Mayor"),
    [b, setB] = useState("Menor"),
    [tool, setTool] = useState(() => (initialMaterial ? "imported" : (takeRequestedTool() ?? "scales"))),
    [layer, setLayer] = useState("A"),
    [quality, setQuality] = useState("Mayor"),
    [label, setLabel] = useState("notes"),
    [action, setAction] = useState("note"),
    [min, setMin] = usePreference<number>("playground.min", 0, fretValid),
    [max, setMax] = usePreference<number>("playground.max", 12, fretValid),
    [picked, setPicked] = useState<number[]>([]),
    [shape, setShape] = useState<{ string: number; fret: number }[]>([]),
    [progression, setProgression] = useState<number[]>([]),
    [message, setMessage] = useState("");
  const [libraryScale, setLibraryScale] = usePreference("library.scale", scaleOptions[0].id);
  const [material, setMaterial] = useState<Material | null>(null),
    [imported, setImported] = useState<Material | null>(initialMaterial ?? null),
    [topVoice, setTopVoice] = useState(false);
  useHistoryPlace("playground", tool, (t) => setTool(t === "imported" && !imported ? "scales" : t));
  const lesson = imported?.lesson;
  const progressionKey = lesson?.studyId ?? lesson?.plan;
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const rel = (n: number) => (n - root + 120) % 12;
  const inA = (n: number) => scales[a].includes(rel(n)),
    inB = (n: number) => scales[b].includes(rel(n));
  function sound(notes: number[], sequence = false) {
    if (!notes.length) return;
    const ctx = audio.current ?? new AudioContext();
    audio.current = ctx;
    void ctx.resume();
    notes.forEach((n, i) => {
      const start = ctx.currentTime + (sequence ? i * 0.32 : 0),
        o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = 440 * 2 ** ((n - 69) / 12);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(0.12 / Math.sqrt(sequence ? 1 : notes.length), start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
      o.connect(g).connect(ctx.destination);
      o.start(start);
      o.stop(start + 0.7);
    });
  }
  function rebuild(next: Partial<LessonContext>, top = topVoice) {
    if (!lesson) return;
    try {
      const m = realizeLesson({ ...lesson, ...next });
      setImported(top ? { ...simplify(m), lesson: m.lesson } : m);
      setTopVoice(top);
      setMessage("");
    } catch (e) {
      setMessage(String(e));
    }
  }
  function transform(fn: (m: Material) => Material) {
    if (!imported) return;
    try {
      setImported(fn(imported));
      setMessage("");
    } catch (e) {
      setMessage(String(e));
    }
  }
  function chord(n: number, q = quality) {
    const ns = qualities[q].map((x) => n + x);
    const options = voicings(ns, min, max);
    setPicked(ns);
    setShape(options[0] ?? []);
    setMessage(
      options.length
        ? "Voicing disponible dentro del rango."
        : "No hay voicing cerrado en este rango; amplíalo.",
    );
    sound(ns);
  }
  function tap(n: number) {
    if (action === "chord") {
      chord(n);
      return;
    }
    setShape([]);
    if (action === "scale") {
      const ns = scales[a].map((x) => n + x);
      setPicked(ns);
      sound(ns, true);
    } else {
      setPicked([n]);
      sound([n]);
    }
  }
  const degrees =
    scales[a].length === 7
      ? scales[a].map((x, i) => {
          const notes = [0, 2, 4].map((j) => scales[a][(i + j) % 7] + 12 * Math.floor((i + j) / 7) - x);
          return {
            n: 48 + root + x,
            name: noteName(root + x) + (notes[1] === 3 ? (notes[2] === 6 ? "dim" : "m") : ""),
            notes,
          };
        })
      : [];
  // Key and scales of the Playground: in the left column, and on a phone in a bar on top.
  const contextControls = (
    <div className="controls">
      <label>
        Tónica{" "}
        <select
          value={root}
          onChange={(e) => {
            setRoot(+e.target.value);
            setMaterial(null);
            setProgression([]);
            setPicked([]);
            setShape([]);
          }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i}>
              {noteName(i)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Escala A{" "}
        <select
          value={a}
          onChange={(e) => {
            setA(e.target.value);
            setProgression([]);
          }}
        >
          {Object.keys(scales).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {(tool === "scales" || tool === "combine") && (
        <label>
          Escala B{" "}
          <select value={b} onChange={(e) => setB(e.target.value)}>
            {Object.keys(scales).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
      {tool === "chords" && (
        <label>
          Calidad{" "}
          <select
            value={quality}
            onChange={(e) => {
              setQuality(e.target.value);
              setShape([]);
              setPicked([]);
            }}
          >
            {Object.keys(qualities).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
  return (
    <>
      <div className="eyebrow">PLAYGROUND / EXPLORACIÓN LIBRE</div>
      <h1>El lenguaje de la guitarra</h1>
      <p className="intro">
        Un contexto musical compartido para comparar, construir y escuchar recursos armónicos.
      </p>
      <div className="labnav">
        {[
          ...(initialMaterial ? [["imported", "Ejemplo de la lección"]] : []),
          ["arrange", "Melodía y armonía"],
          ["expression", "Interpretación expresiva"],
          ["foundations", "Armonizar escalas"],
          ["exercises", "Generadores y variantes"],
          ["scales", "Comparar escalas"],
          ["chords", "Construir acordes"],
          ["progressions", "Crear progresiones"],
          ["degrees", "Grados por quintas"],
          ["combine", "Combinar recursos"],
          ["library", "Biblioteca de acordes"],
          ["caged", "Tríadas e inversiones · CAGED"],
          ["position", "Tétradas y arpegios en posición"],
          ["frets", "Contar trastes entre cuerdas"],
        ].map(([id, name]) => (
          <button
            key={id}
            className={tool === id ? "selected" : ""}
            onClick={() => {
              setTool(id);
              // Each tool brings its own practice: what another tool prepared does not stay behind.
              if (id !== "arrange") setMaterial(null);
              setPicked([]);
              setShape([]);
              setMessage("");
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {tool === "arrange" ? (
        <Arrange initial={imported ?? material} onSave={onSave} onJam={onJam} />
      ) : tool === "expression" ? (
        <ExpressionLab />
      ) : tool === "imported" && imported ? (
        <section>
          <h2>{imported.title}</h2>
          <p>
            {lesson
              ? "Ejemplo de la lección con su configuración: tonalidad, variante, progresión, región y cuerdas. Cada cambio crea una variante; la lección no se modifica."
              : "Material de la lección: conserva ritmo, acordes y región. Las transformaciones crean una variante del original."}
          </p>
          {lesson && (
            <div className="imported-context">
              <div className="controls">
                <label>
                  Tonalidad{" "}
                  <select
                    value={pc(lesson.base.root + lesson.delta)}
                    onChange={(e) => {
                      setRoot(+e.target.value);
                      rebuild({ delta: offsetTo(+e.target.value, lesson.base.root) });
                    }}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={i}>
                        {noteName(i)}
                      </option>
                    ))}
                  </select>
                </label>
                {lesson.kind === "designed" && lesson.studyId && (
                  <label>
                    Variante{" "}
                    <select value={lesson.variant} onChange={(e) => rebuild({ variant: +e.target.value })}>
                      {cadenceStudies
                        .find((s) => s.id === lesson.studyId)
                        ?.variants.map((v, i) => (
                          <option key={i} value={i}>
                            {i + 1}. {v.title}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                {lesson.kind === "generated" && (
                  <button onClick={() => rebuild({ seed: lesson.seed + 1 })}>Otra combinación</button>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={lesson.skip}
                    onChange={(e) => rebuild({ skip: e.target.checked })}
                  />{" "}
                  Exigir salto de cuerda
                </label>
              </div>
              {progressionKey && plans[progressionKey] && (
                <ProgressionEditor
                  original={plans[progressionKey].chords}
                  edits={lesson.edits}
                  keyRoot={pc(lesson.base.root + lesson.delta)}
                  designed={lesson.kind !== "generated"}
                  onChange={(edits) => rebuild({ edits })}
                />
              )}
              <RegionBar min={lesson.min} max={lesson.max} onChange={(a, b) => rebuild({ min: a, max: b })} />
            </div>
          )}
          <div className="controls">
            <button
              className={topVoice ? "selected" : ""}
              aria-pressed={topVoice}
              onClick={() => (lesson ? rebuild({}, !topVoice) : transform(simplify))}
            >
              Aislar voz superior
            </button>
            {!lesson &&
              [-2, -1, 1, 2].map((n) => (
                <button key={n} onClick={() => transform((m) => transpose(m, n))}>
                  {n > 0 ? "+" : ""}
                  {n} st
                </button>
              ))}
            <button
              onClick={() => {
                setImported(initialMaterial ?? null);
                setTopVoice(false);
                setMessage("");
              }}
            >
              Restaurar original
            </button>
            <button onClick={() => setTool("arrange")}>Transformar melodía y armonía</button>
            <button onClick={() => onSave(imported)}>Guardar variante</button>
            <button onClick={() => onJam(imported)}>Abrir en FretJam</button>
            {onCloseExample && <button onClick={onCloseExample}>Cerrar ejemplo y explorar libre</button>}
          </div>
          {message && <p role="status">{message}</p>}
          <Instrument key={imported.id} material={imported} demonstrate panelKey="playground" />
        </section>
      ) : tool === "degrees" ? (
        <DegreeMap tonic={root} onTonic={setRoot} />
      ) : tool === "foundations" ? (
        <ScaleFoundations scope="playground" tonic={root} onTonic={setRoot} onSave={onSave} onJam={onJam} />
      ) : tool === "library" ? (
        <section>
          <h2>Biblioteca de acordes</h2>
          <ChordLibrary
            root={root}
            onRoot={setRoot}
            scale={libraryScale}
            onScale={setLibraryScale}
            onSave={onSave}
            onJam={onJam}
            onScaleInfo={() => openReference({ tab: "scales", scale: libraryScale, root })}
          />
        </section>
      ) : tool === "exercises" ? (
        <Study onSave={onSave} onJam={onJam} />
      ) : (
        <Workbench
          left={
            <>
              <section className="context">
                <div className="sectionhead">
                  <h2>Contexto musical</h2>
                  <span>AFINACIÓN ESTÁNDAR</span>
                </div>
                {contextControls}
              </section>
            </>
          }
          center={
            <>
              <details className="context-bar">
                <summary>
                  <span>Tonalidad y escala</span>
                  <strong>
                    {noteName(root)} · {a}
                    {tool === "scales" || tool === "combine" ? " / " + b : ""}
                  </strong>
                </summary>
                {contextControls}
              </details>
              <RegionBar
                min={min}
                max={max}
                onChange={(a, b) => {
                  setMin(a);
                  setMax(b);
                  setShape([]);
                }}
              />
              {tool === "caged" ? (
                <Caged root={root} min={min} max={max} onMaterial={setMaterial} />
              ) : tool === "position" ? (
                <PositionTool root={root} min={min} max={max} onMaterial={setMaterial} />
              ) : tool === "frets" ? (
                <FretCount root={root} min={min} max={max} onMaterial={setMaterial} />
              ) : (
                <section>
                  <div className="sectionhead">
                    <h2>Mástil de exploración</h2>
                    <span>
                      {noteName(root)} · {a}
                    </span>
                  </div>
                  <div className="controls">
                    <div className="switcher">
                      {[
                        ["note", "Nota"],
                        ["chord", "Acorde"],
                        ["scale", "Escala"],
                      ].map(([id, name]) => (
                        <button
                          key={id}
                          className={action === id ? "selected" : ""}
                          onClick={() => setAction(id)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    <select value={label} onChange={(e) => setLabel(e.target.value)}>
                      <option value="notes">Notas</option>
                      <option value="intervals">Intervalos</option>
                    </select>
                  </div>
                  {(tool === "scales" || tool === "combine") && (
                    <div className="controls layer">
                      {["A", "B", "A ∩ B", "A + B"].map((x) => (
                        <button key={x} className={layer === x ? "selected" : ""} onClick={() => setLayer(x)}>
                          {x}
                        </button>
                      ))}
                    </div>
                  )}
                  <Fretboard
                    start={min}
                    end={max}
                    tuning={[...tuning].reverse()}
                    root={root}
                    names={new Map()}
                    notes={
                      new Set(
                        Array.from({ length: 12 }, (_, n) => n).filter((n) =>
                          tool === "chords"
                            ? qualities[quality].includes(rel(n))
                            : layer === "A"
                              ? inA(n)
                              : layer === "B"
                                ? inB(n)
                                : layer === "A ∩ B"
                                  ? inA(n) && inB(n)
                                  : inA(n) || inB(n),
                        ),
                      )
                    }
                    layers={
                      new Map(
                        Array.from({ length: 12 }, (_, n) => [
                          n,
                          {
                            label: inA(n) && inB(n) ? "Común" : inB(n) ? "Escala B" : "Escala A",
                            symbol: "",
                            className:
                              inA(n) && inB(n) ? "layer-common" : inB(n) && !inA(n) ? "layer-b" : "layer-a",
                          },
                        ]),
                      )
                    }
                    chosenPositions={shape.map((p) => ({ string: 6 - p.string, fret: p.fret }))}
                    active={[]}
                    intervals={label === "intervals"}
                    onNote={(n) => tap(n)}
                  />
                  <div className="legend">
                    <span>● Tónica</span>
                    <span>● Escala A</span>
                    <span>● Escala B</span>
                    <span>● Comunes</span>
                  </div>
                  <p className="hint">
                    {message || "Pulsa una posición para escuchar o explorar según el modo seleccionado."}
                  </p>
                  <div className="controls">
                    <button
                      onClick={() =>
                        sound(
                          scales[a].map((x) => 60 + root + x),
                          true,
                        )
                      }
                    >
                      Escuchar escala A
                    </button>
                    <button
                      onClick={() =>
                        sound(
                          scales[b].map((x) => 60 + root + x),
                          true,
                        )
                      }
                    >
                      Escuchar escala B
                    </button>
                    <button onClick={() => chord(48 + root)}>Escuchar acorde</button>
                  </div>
                </section>
              )}
              {/* The triads tool harmonizes on its own neck; this grid drew on one that is not shown. */}
              {!["caged", "position", "frets"].includes(tool) && (
                <section>
                  <div className="sectionhead">
                    <h2>Armonía funcional</h2>
                    <span>TRÍADAS DIATÓNICAS</span>
                  </div>
                  <div className="chordgrid">
                    {degrees.map((d, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setPicked(d.notes.map((n) => n + d.n));
                          setShape(
                            voicings(
                              d.notes.map((n) => n + d.n),
                              min,
                              max,
                            )[0] ?? [],
                          );
                          sound(d.notes.map((n) => n + d.n));
                          setMessage("");
                          if (tool === "progressions" || tool === "combine") setProgression((p) => [...p, i]);
                        }}
                      >
                        <small>{["I", "II", "III", "IV", "V", "VI", "VII"][i]}</small>
                        <strong>{d.name}</strong>
                        <span>{d.notes.map((n) => noteName(n + d.n)).join(" · ")}</span>
                      </button>
                    ))}
                  </div>
                  {!degrees.length && <p>Selecciona una escala de siete notas para armonizar sus grados.</p>}
                  {(tool === "progressions" || tool === "combine") && (
                    <>
                      <h3>Tu progresión</h3>
                      <div className="controls">
                        {progression.map((d, i) => (
                          <button key={i} onClick={() => setProgression((p) => p.filter((_, j) => i !== j))}>
                            {degrees[d]?.name} ×
                          </button>
                        ))}
                        <button onClick={() => setProgression([])}>Limpiar</button>
                        <button
                          onClick={() => {
                            const ctx = audio.current ?? new AudioContext();
                            audio.current = ctx;
                            void ctx.resume();
                            progression.forEach((d, i) =>
                              degrees[d]?.notes.forEach((n) => {
                                const o = ctx.createOscillator(),
                                  g = ctx.createGain(),
                                  t = ctx.currentTime + i * 0.8;
                                o.frequency.value = 440 * 2 ** ((n + degrees[d].n - 69) / 12);
                                g.gain.setValueAtTime(0.06, t);
                                g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
                                o.connect(g).connect(ctx.destination);
                                o.start(t);
                                o.stop(t + 0.8);
                              }),
                            );
                          }}
                        >
                          Reproducir progresión
                        </button>
                      </div>
                    </>
                  )}
                </section>
              )}
              <section>
                <h2>Material musical</h2>
                <p>
                  Convierte los recursos del laboratorio en una frase o progresión con digitación y score
                  compartido.
                </p>
                <div className="controls">
                  <button
                    onClick={() => {
                      try {
                        setMaterial(
                          makeMaterial(
                            noteName(root) + " " + a,
                            scales[a].map((x) => [48 + root + x]),
                            90,
                            root,
                            min,
                            max,
                            "playground",
                            240,
                          ),
                        );
                        setMessage("");
                      } catch (e) {
                        setMessage(String(e));
                      }
                    }}
                  >
                    Preparar escala
                  </button>
                  <button
                    disabled={!progression.length}
                    onClick={() => {
                      try {
                        setMaterial(
                          makeMaterial(
                            "Progresión en " + noteName(root),
                            progression.map((i) => degrees[i].notes.map((n) => n + degrees[i].n)),
                            90,
                            root,
                            min,
                            max,
                            "playground",
                            1920,
                          ),
                        );
                        setMessage("");
                      } catch (e) {
                        setMessage(String(e));
                      }
                    }}
                  >
                    Preparar progresión
                  </button>
                </div>
                {message && <p>{message}</p>}
                {material && (
                  <>
                    <Instrument key={material.id} material={material} compact />
                    <div className="controls">
                      <button onClick={() => onSave(material)}>Guardar material</button>
                      <button onClick={() => onJam(material)}>Practicar en FretJam</button>
                    </div>
                  </>
                )}
              </section>
            </>
          }
          right={
            <>
              <section>
                <h2>Del concepto a la práctica</h2>
                <p>Lo que exploras aquí, aplicado en una lección del recorrido.</p>
                <TryLesson lessons={toolLessons(tool, a)} />
                <button className="primary" onClick={onStudy}>
                  Abrir estudio guiado
                </button>
              </section>
              <h3>Recursos activos</h3>
              <p>
                {noteName(root)} · {a}
              </p>
              <p>
                Región {min}–{max}. Compara notas comunes, construye acordes o prepara un material para
                interpretación.
              </p>
            </>
          }
        />
      )}
    </>
  );
}

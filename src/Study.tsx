import { useTonic } from "./tonic";
import { pc } from "./theory";
import { thirds, triads } from "./pilot-guides";
import { studyMap, contextualIntervals } from "./contextual-study";
import { progression, intervalContext } from "./harmonic-map";
import { generateIntervals, type GeneratedPhrase } from "./generator";
import { EarTraining } from "./components/EarTraining";
import { RegionBar } from "./components/RegionBar";
import {
  harmonize,
  intervals,
  intervalNames,
  triadSequence,
  voiceSequence,
  pentSequence,
  voiceDistance,
  type Interval,
  type TriadQuality,
} from "./lesson-variants";
import { useMemo, useState } from "react";
import { lessons } from "./lessons";
import { exercises } from "./lesson-detail";
import { noteName, fingeringStats, fingerPhrase } from "./music";
import { makeMaterial, type Material } from "./session";
import { Instrument } from "./components/Instrument";
import { Workbench } from "./components/Workbench";
export function Study({ onSave, onJam }: { onSave: (m: Material) => void; onJam: (m: Material) => void }) {
  const [id, setId] = useState("thirds"),
    [exercise, setExercise] = useState(0),
    [perspective, setPerspective] = useState(0),
    [stage, setStage] = useState(0),
    [backingPlan, setBackingPlan] = useState("none"),
    [pattern, setPattern] = useState<Interval[]>([3]),
    [allowed, setAllowed] = useState<Interval[]>([3, 6]),
    [generated, setGenerated] = useState<GeneratedPhrase | null>(null),
    [length, setLength] = useState(8),
    [style, setStyle] = useState<"motif" | "walk" | "free">("motif"),
    [stringPolicy, setStringPolicy] = useState<"auto" | "skip" | "adjacent">("auto"),
    [strings, setStrings] = useState([1, 2, 3, 4, 5, 6]),
    [genError, setGenError] = useState(""),
    [compare, setCompare] = useState<Material | null>(null),
    [direction, setDirection] = useState<"above" | "below">("above"),
    [quality, setQuality] = useState<TriadQuality | "original">("original"),
    [inversions, setInversions] = useState<number[]>([]),
    [voiceMode, setVoiceMode] = useState<"original" | "root" | "upper" | "bass" | "common">("original"),
    [pentMode, setPentMode] = useState<"original" | "groups" | "answer" | "resolve">("original"),
    [ending, setEnding] = useState(57),
    [rhythm, setRhythm] = useState(0),
    [voice, setVoice] = useState("both"),
    [tonic, setTonic] = useTonic(),
    [min, setMin] = useState(0),
    [max, setMax] = useState(12),
    [span, setSpan] = useState(3),
    [open, setOpen] = useState(true),
    [anchor, setAnchor] = useState(5),
    [answer, setAnswer] = useState(""),
    [completed, setCompleted] = useState<string[]>(() => {
      try {
        return JSON.parse(localStorage.getItem("fretlab.v3.exercises") || "[]");
      } catch {
        return [];
      }
    });
  // The pentatonic exercises are written in A and the others in C.
  const written = id === "pent" ? 9 : 0,
    root = pc(tonic - written);
  const pilot = id === "thirds" ? thirds : id === "triads" ? triads : null;
  const currentGuide = pilot?.[perspective];
  const l = lessons.find((x) => x.id === id)!,
    ex = exercises[id][exercise],
    key = id + ":" + exercise;
  const raw = useMemo(
    () =>
      id === "thirds"
        ? generated
          ? generated.notes.map((ns) => {
              const row = voice === "melody" ? ns.slice(0, 1) : voice === "harmony" ? ns.slice(-1) : ns;
              return row.map((n) => n - root);
            })
          : harmonize(ex.notes, pattern, voice, direction)
        : id === "triads"
          ? triadSequence(ex.notes, quality, inversions)
          : id === "voice"
            ? voiceSequence(ex.notes, voiceMode)
            : pentSequence(ex.notes, pentMode, ending),
    [id, ex, pattern, voice, direction, quality, inversions, voiceMode, pentMode, ending, generated, root],
  );
  const result = useMemo(() => {
    try {
      const notes = raw.map((ns) => ns.map((n) => n + root));
      const policy = { maxSpan: span, allowOpen: open, anchor, stringPolicy, strings };
      const step = rhythm || ex.step;
      const material = makeMaterial(
        l.title + " · " + ex.name,
        notes,
        85,
        tonic,
        min,
        max,
        "study",
        step,
        policy,
      );
      if (id === "thirds" && backingPlan === "none") {
        const full = generated
          ? generated.notes
          : harmonize(ex.notes, pattern, "both", direction).map((ns) => ns.map((n) => n + root));
        material.harmony = intervalContext(full, step, root);
      }
      if (["soul", "jazz", "minor", "cadence2"].includes(backingPlan)) {
        material.harmony = studyMap(
          backingPlan === "cadence2" ? "cadence" : backingPlan,
          material.root,
          notes.length,
          step,
        );
      } else if (backingPlan !== "none") {
        material.harmony = progression(
          material.score,
          material.root,
          backingPlan === "pedal" ? [0] : backingPlan === "cadence" ? [0, 3, 4, 0] : [1, 4, 0],
          id === "pent",
        );
      }
      return { material, stats: fingeringStats(fingerPhrase(notes, min, max, policy)), error: "" };
    } catch (e) {
      return { material: null, stats: null, error: String(e) };
    }
  }, [raw, ex, id, l.title, root, min, max, span, open, anchor, rhythm, stringPolicy, strings, backingPlan]);
  function generate() {
    try {
      const policy = { maxSpan: span, allowOpen: open, anchor, stringPolicy, strings };
      const step = rhythm || ex.step;
      const count = Math.max(length, allowed.length);
      const next = ["soul", "jazz", "minor", "cadence2"].includes(backingPlan)
        ? contextualIntervals({
            map: studyMap(backingPlan === "cadence2" ? "cadence" : backingPlan, root, count, step),
            root,
            length: count,
            step,
            allowed,
            min,
            max,
            policy,
            direction,
            seed: Math.floor(Math.random() * 4294967296),
            minor: backingPlan === "minor",
          })
        : generateIntervals({ root, min, max, allowed, length, direction, policy, style });
      setGenerated(next);
      setVoice("both");
      setGenError("");
    } catch (e) {
      setGenError(String(e));
    }
  }
  function select(i: number) {
    setPerspective(0);
    setGenerated(null);
    setGenError("");
    setCompare(null);
    setExercise(i);
    setStage(0);
    setAnswer("");
    setPattern(i === 1 ? [6] : i === 2 ? [3, 6] : [3]);
    setQuality("original");
    setInversions([]);
    setVoiceMode("original");
    setPentMode("original");
    setRhythm(0);
  }
  function advance() {
    if (stage === 1 && answer !== ex.answer) return;
    if (stage < 5) {
      setStage(stage + 1);
      return;
    }
    const next = [...new Set([...completed, key])];
    setCompleted(next);
    localStorage.setItem("fretlab.v3.exercises", JSON.stringify(next));
  }
  const guidance = [
    ex.description,
    ex.theory,
    "Observa los trastes, las cuerdas omitidas y la relación de cada ataque con la partitura.",
    ex.task,
    ex.experiment,
    "Guarda una variante o envía este material a FretJam para practicarlo.",
  ];
  return (
    <>
      <div className="eyebrow">APRENDER / ESTUDIO ACTIVO</div>
      <div className="studio-heading">
        <h1>{l.title}</h1>
        <span>{completed.length} / 12 ejercicios</span>
      </div>
      <Workbench
        left={
          <>
            <h3>Recorrido</h3>
            {lessons.map((x) => (
              <button
                key={x.id}
                className={id === x.id ? "selected lesson-link" : "lesson-link"}
                onClick={() => {
                  setId(x.id);
                  select(0);
                }}
              >
                {x.title}
                <small>{completed.filter((k) => k.startsWith(x.id + ":")).length}/3</small>
              </button>
            ))}
            {pilot && (
              <>
                <h3>Recorrido original</h3>
                <div className="pilot-nav">
                  {pilot.map((p, i) => (
                    <button
                      key={p.id}
                      className={perspective === i ? "selected" : ""}
                      onClick={() => setPerspective(i)}
                    >
                      {i + 1}. {p.title}
                      <small>{p.minutes} min</small>
                    </button>
                  ))}
                </div>
              </>
            )}
            <h3>Material disponible</h3>
            {exercises[id].map((x, i) => (
              <button
                key={x.name}
                className={exercise === i ? "selected lesson-link" : "lesson-link"}
                onClick={() => select(i)}
              >
                {x.name}
                {completed.includes(id + ":" + i) ? " ✓" : ""}
              </button>
            ))}
            <h3>Configuración musical</h3>
            <div className="stack-controls">
              {id === "thirds" && (
                <>
                  <label>
                    Voces
                    <select value={voice} onChange={(e) => setVoice(e.target.value)}>
                      <option value="both">Dos voces</option>
                      <option value="melody">Melodía</option>
                      <option value="harmony">Armonía</option>
                    </select>
                  </label>
                  <label>
                    Dirección
                    <select
                      value={direction}
                      onChange={(e) => {
                        setDirection(e.target.value as "above" | "below");
                        setGenerated(null);
                      }}
                    >
                      <option value="above">Sobre melodía</option>
                      <option value="below">Bajo melodía</option>
                    </select>
                  </label>
                  <div className="generator-box">
                    <h4>Intervalos permitidos</h4>
                    <div className="interval-picker">
                      {intervals.map((d) => (
                        <button
                          key={d}
                          aria-pressed={allowed.includes(d)}
                          className={allowed.includes(d) ? "selected" : ""}
                          onClick={() => {
                            setAllowed((a) =>
                              a.includes(d) ? (a.length > 1 ? a.filter((x) => x !== d) : a) : [...a, d],
                            );
                            setGenError("");
                          }}
                        >
                          {d === 1 ? "Nota sola" : d + "ª"}
                        </button>
                      ))}
                    </div>
                    <label>
                      Ataques
                      <select value={length} onChange={(e) => setLength(+e.target.value)}>
                        {[4, 8, 12, 16, 24, 32].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Contorno
                      <select value={style} onChange={(e) => setStyle(e.target.value as typeof style)}>
                        <option value="motif">Motivo y repetición</option>
                        <option value="walk">Movimiento conjunto</option>
                        <option value="free">Libre</option>
                      </select>
                    </label>
                    <button className="primary" onClick={generate}>
                      Generar otra combinación
                    </button>
                    <button
                      onClick={() => {
                        setGenerated(null);
                        setPattern([exercise === 1 ? 6 : 3]);
                        setGenError("");
                      }}
                    >
                      Ejemplo de referencia
                    </button>
                    {genError && <p role="status">{genError}</p>}
                    {generated && (
                      <small>
                        Variante #{generated.seed.toString(16).toUpperCase()} · {generated.notes.length}{" "}
                        ataques
                      </small>
                    )}
                  </div>
                </>
              )}
              {id === "triads" && (
                <>
                  <label>
                    Calidad
                    <select value={quality} onChange={(e) => setQuality(e.target.value as typeof quality)}>
                      {[
                        ["original", "Original"],
                        ["major", "Mayor"],
                        ["minor", "Menor"],
                        ["dim", "Disminuida"],
                        ["aug", "Aumentada"],
                      ].map(([v, n]) => (
                        <option value={v} key={v}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <details className="region-settings">
                    <summary>Combinar inversiones</summary>
                    <button onClick={() => setInversions([])}>Original / automático</button>
                    {ex.notes.map((_, i) => (
                      <label key={i}>
                        Ataque {i + 1}
                        <select
                          value={inversions[i % inversions.length] ?? i % 3}
                          onChange={(e) =>
                            setInversions(
                              ex.notes.map((_, j) =>
                                j === i ? +e.target.value : (inversions[j % inversions.length] ?? j % 3),
                              ),
                            )
                          }
                        >
                          <option value={0}>Fundamental</option>
                          <option value={1}>1ª inversión</option>
                          <option value={2}>2ª inversión</option>
                        </select>
                      </label>
                    ))}
                  </details>
                </>
              )}
              {id === "voice" && (
                <label>
                  Disposición
                  <select
                    value={voiceMode}
                    onChange={(e) => setVoiceMode(e.target.value as typeof voiceMode)}
                  >
                    {[
                      ["original", "Original"],
                      ["root", "Fundamentales"],
                      ["common", "Movimiento mínimo"],
                      ["upper", "Voz superior"],
                      ["bass", "Bajo"],
                    ].map(([v, n]) => (
                      <option key={v} value={v}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {id === "pent" && (
                <>
                  <label>
                    Motivo
                    <select value={pentMode} onChange={(e) => setPentMode(e.target.value as typeof pentMode)}>
                      {[
                        ["original", "Original"],
                        ["groups", "Grupos de tres"],
                        ["answer", "Pregunta / respuesta"],
                        ["resolve", "Cambiar resolución"],
                      ].map(([v, n]) => (
                        <option key={v} value={v}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Nota final
                    <select value={ending} onChange={(e) => setEnding(+e.target.value)}>
                      {[57, 60, 62, 64, 67].map((n) => (
                        <option key={n} value={n}>
                          {noteName(n + root)}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <label>
                Contexto armónico
                <select
                  value={backingPlan}
                  onChange={(e) => {
                    setBackingPlan(e.target.value);
                    setGenerated(null);
                  }}
                >
                  <option value="none">Contexto del ejercicio</option>
                  <option value="soul">Soul · Imaj7–vi7–ii7–V7</option>
                  <option value="jazz">Jazz · ii7–V7–Imaj7</option>
                  <option value="minor">Menor · i7–iv–V7–i</option>
                  <option value="cadence2">Cadencia · I–IV–V7–I</option>
                  <option value="pedal">Tónica</option>
                  <option value="cadence">I–IV–V–I (diatónica)</option>
                  <option value="ii">II–V–I (diatónica)</option>
                </select>
              </label>
              <label>
                Ritmo
                <select value={rhythm} onChange={(e) => setRhythm(+e.target.value)}>
                  <option value={0}>Original</option>
                  <option value={960}>Blancas</option>
                  <option value={480}>Negras</option>
                  <option value={240}>Corcheas</option>
                </select>
              </label>
              <label>
                Tonalidad
                <select
                  value={root}
                  onChange={(e) => {
                    setTonic(pc(written + +e.target.value));
                    setGenerated(null);
                  }}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i}>
                      {noteName((written + i) % 12)}
                    </option>
                  ))}
                </select>
              </label>
              <details className="region-settings">
                <summary>Ergonomía y cuerdas</summary>
                <label>
                  Salto de cuerdas
                  <select
                    value={stringPolicy}
                    onChange={(e) => {
                      setStringPolicy(e.target.value as typeof stringPolicy);
                      setGenerated(null);
                    }}
                  >
                    <option value="auto">Automático (priorizar compactas)</option>
                    <option value="skip">Exigir salto en dobles notas</option>
                    <option value="adjacent">Solo cuerdas contiguas</option>
                  </select>
                </label>
                <div className="interval-picker">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      className={strings.includes(n) ? "selected" : ""}
                      aria-pressed={strings.includes(n)}
                      onClick={() => {
                        setStrings((s) =>
                          s.includes(n) ? (s.length > 1 ? s.filter((x) => x !== n) : s) : [...s, n],
                        );
                        setGenerated(null);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <label>
                  Extensión máxima
                  <select
                    value={span}
                    onChange={(e) => {
                      setSpan(+e.target.value);
                      setGenerated(null);
                    }}
                  >
                    <option value={1}>1 traste</option>
                    <option value={2}>2 trastes</option>
                    <option value={3}>3 trastes</option>
                  </select>
                </label>
                <label>
                  Posición preferida
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={anchor}
                    onChange={(e) => setAnchor(Math.max(1, Math.min(24, +e.target.value)))}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={open}
                    onChange={(e) => {
                      setOpen(e.target.checked);
                      setGenerated(null);
                    }}
                  />{" "}
                  Cuerdas al aire
                </label>
              </details>
            </div>
          </>
        }
        center={
          <>
            <RegionBar
              min={min}
              max={max}
              onChange={(a, b) => {
                setMin(a);
                setMax(b);
                setGenerated(null);
              }}
            />
            <div className="sectionhead">
              <h2>{ex.name}</h2>
              <small>{l.domain}</small>
            </div>
            <div className="stagebar">
              {l.stages.map((x, i) => (
                <button key={x} className={stage === i ? "selected" : ""} onClick={() => setStage(i)}>
                  {i + 1}. {x}
                </button>
              ))}
            </div>
            {result.material ? (
              <Instrument key={result.material.id} material={result.material} compact />
            ) : (
              <p className="guide" role="status">
                {result.error} Prueba otra región o extensión.
              </p>
            )}
            {result.stats && (
              <div className="metric-grid">
                <div>
                  <small>EXTENSIÓN MÁXIMA</small>
                  <strong>{result.stats.maxSpan}</strong>
                  <span>trastes de diferencia</span>
                </div>
                <div>
                  <small>EXTENSIÓN MEDIA</small>
                  <strong>{result.stats.averageSpan.toFixed(1)}</strong>
                  <span>trastes</span>
                </div>
                <div>
                  <small>SALTOS DE CUERDA</small>
                  <strong>{result.stats.stringSkips}</strong>
                  <span>ataques de dos voces</span>
                </div>
              </div>
            )}
            <div className="controls">
              {result.material && (
                <>
                  <button onClick={() => onSave(result.material!)}>Guardar variante</button>
                  <button onClick={() => setCompare(result.material!)}>Fijar referencia A</button>
                  <button onClick={() => onJam(result.material!)}>Practicar en FretJam</button>
                </>
              )}
            </div>
            {compare && (
              <details className="region-settings">
                <summary>Comparar referencia A · {compare.title}</summary>
                <Instrument key={compare.id} material={compare} compact />
                <button onClick={() => setCompare(null)}>Quitar referencia</button>
              </details>
            )}
          </>
        }
        right={
          <>
            {currentGuide && (
              <div className="pilot-narrator">
                <small>
                  PERSPECTIVA {perspective + 1} / {pilot!.length}
                </small>
                <h2>{currentGuide.title}</h2>
                <p>{currentGuide.concept}</p>
                <ol>
                  {currentGuide.tasks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
                <p>
                  <strong>Comprobación:</strong> {currentGuide.check}
                </p>
                <p className="pilot-note">
                  Guía original recuperada. No todas sus actividades tienen todavía equivalencia interactiva
                  en V2.
                </p>
                <button disabled={perspective === 0} onClick={() => setPerspective((p) => p - 1)}>
                  Anterior
                </button>{" "}
                <button
                  disabled={perspective === pilot!.length - 1}
                  onClick={() => setPerspective((p) => p + 1)}
                >
                  Siguiente perspectiva
                </button>
              </div>
            )}
            <small>ETAPA {stage + 1} / 6</small>
            <h2>{l.stages[stage]}</h2>
            <p>{guidance[stage]}</p>
            {stage === 1 && (
              <div className="quiz">
                <h3>Comprueba tu comprensión</h3>
                {ex.choices.map((c) => (
                  <button key={c} className={answer === c ? "selected" : ""} onClick={() => setAnswer(c)}>
                    {c}
                  </button>
                ))}
                {answer && (
                  <p role="status">
                    {answer === ex.answer ? "Correcto." : "Revisa la explicación y vuelve a intentarlo."}
                  </p>
                )}
              </div>
            )}
            <EarTraining key={id + ":" + exercise + ":" + root} lesson={id} root={root} allowed={allowed} />
            <h3>Material actual</h3>
            {id === "thirds" && (
              <p>
                {(generated?.degrees ?? pattern).map((d) => intervalNames[d]).join(" · ")}.{" "}
                {direction === "above" ? "Armonía superior" : "Armonía inferior"}. La tercera y la sexta son
                inversiones entre sí cuando se cambia una voz de octava.
              </p>
            )}
            {id === "voice" && (
              <p>
                Distancia acumulada de voces: {voiceDistance(raw)} semitonos. Original:{" "}
                {voiceDistance(ex.notes)}. Esta métrica compara alturas, no desplazamiento físico.
              </p>
            )}
            {id === "triads" && (
              <p>
                Observa el bajo real de cada ataque:{" "}
                {raw.map((ns) => noteName(Math.min(...ns) + root)).join(" · ")}.
              </p>
            )}
            {id === "pent" && (
              <p>
                Final de la frase: {noteName(raw.at(-1)![0] + root)}. Contrasta la estabilidad de la tónica
                con otras notas del motivo.
              </p>
            )}
            <h3>Clave instrumental</h3>
            <p>{ex.task}</p>
            <h3>Experimenta</h3>
            <p>{ex.experiment}</p>
            <button className="primary" disabled={stage === 1 && answer !== ex.answer} onClick={advance}>
              {stage === 5 ? "Completar ejercicio" : "Siguiente etapa"}
            </button>
            {completed.includes(key) && <p>Ejercicio completado.</p>}
          </>
        }
      />
    </>
  );
}

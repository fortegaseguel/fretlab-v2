import {
  ConceptDiagram,
  ScaleComparison,
  ResolutionDiagram,
  RhythmDiagram,
} from "./components/LessonDiagrams";
import { ProgressionEditor } from "./components/ProgressionEditor";
import { editChords, type ChordEdit } from "./progression-edit";
import type { LessonContext } from "./lesson-transfer";
import { curriculum, chapterLabels, chapterOrder, statusLabels } from "./curriculum";
import { cadenceStudies } from "./cadence-studies";
import { ScaleFoundations } from "./components/ScaleFoundations";
import { usePreference, fretValid } from "./preferences";
import { plans, resources, resourceLabels, progressionExample, type Resource } from "./progression-study";
import { advancedCatalog } from "./advanced-catalog";
import { useMemo, useState, useEffect } from "react";
import { Workbench } from "./components/Workbench";
import { Instrument } from "./components/Instrument";
import { RegionSettings } from "./components/RegionSettings";
import { EarTraining } from "./components/EarTraining";
import {
  originalLevels,
  originalExample,
  tunes,
  tuneExample,
  applyVariant,
  realize,
  type Example,
} from "./guided-material";
import { thirds, triads } from "./pilot-guides";
import { intervalContext } from "./harmonic-map";
import { noteName } from "./music";
import type { Material } from "./session";
const chapters = chapterOrder.map((id) => [id, chapterLabels[id]] as const);
const NO_EDITS: ChordEdit[] = [];
const phases = ["Descubrir", "Comprender", "Experimentar", "Aplicar"];
const modes = [
  ["original", "Original"],
  ["thirds", "Terceras inferiores"],
  ["sixths", "Sextas inferiores"],
  ["mixed", "Intervalos combinados"],
  ["chord", "Melodía con apoyo armónico"],
  ["targets", "Notas objetivo"],
];
const simple = (title: string, notes: number[][], intention: string): Example => ({
  title,
  intention,
  attacks: notes.map((ns, i) => ({ notes: ns, beat: i, duration: 1 })),
  chords: intervalContext(notes, 480, 0),
  meter: 4,
  root: 0,
  beats: notes.length,
});
const intervalDemos = [
  simple(
    "Tercera, inversión y sexta",
    [
      [60, 64],
      [64, 72],
      [57, 60],
      [60, 69],
    ],
    "Escucha la diferencia entre mayor y menor y su inversión.",
  ),
  simple(
    "Dos realizaciones compactas",
    [
      [55, 64],
      [57, 65],
      [59, 67],
      [60, 69],
    ],
    "Busca cuerdas no contiguas para mantener la mano en una región.",
  ),
  simple(
    "Segunda voz diatónica",
    [
      [55, 59],
      [57, 60],
      [59, 62],
      [60, 64],
    ],
    "Canta una voz mientras mantienes la otra.",
  ),
  simple(
    "Mismo intervalo, otro registro",
    [
      [48, 52],
      [60, 64],
      [52, 60],
      [64, 72],
    ],
    "Reconoce la cualidad sin depender del registro.",
  ),
  simple(
    "Motivo y respuesta",
    [
      [55, 59],
      [57, 60],
      [60, 69],
      [59, 67],
      [57, 65],
      [55, 64],
      [57, 60],
      [60, 64],
    ],
    "El motivo reaparece con un color distinto.",
  ),
  {
    ...simple(
      "Guías del dominante",
      [
        [59, 65],
        [60, 64],
      ],
      "Si sube a Do; Fa baja a Mi.",
    ),
    chords: [
      { start: 0, end: 480, root: 7, quality: "7", origin: "pedagogical" },
      { start: 480, end: 960, root: 0, quality: "major", origin: "pedagogical" },
    ],
  } as Example,
  simple(
    "Contraste de apoyo y tensión",
    [
      [55, 60],
      [57, 65],
      [59, 65],
      [60, 64],
    ],
    "Compara la cuarta con la resolución en tercera.",
  ),
  simple(
    "Melodía y voces internas",
    [[48, 55, 64], [60], [50, 57, 65], [62], [48, 55, 64]],
    "La voz superior debe permanecer audible.",
  ),
  tuneExample(tunes.find((t) => t.title.startsWith("Amazing Grace"))!),
];
const triadDemos = [
  simple(
    "Cuatro cualidades",
    [
      [48, 52, 55],
      [48, 51, 55],
      [48, 51, 54],
      [48, 52, 56],
    ],
    "Cambia la tercera y la quinta y reconoce el color.",
  ),
  simple(
    "Inversiones",
    [
      [48, 52, 55],
      [52, 55, 60],
      [55, 60, 64],
    ],
    "El bajo determina la inversión.",
  ),
  simple(
    "Armonización diatónica",
    [
      [48, 52, 55],
      [50, 53, 57],
      [52, 55, 59],
      [53, 57, 60],
      [55, 59, 62],
      [57, 60, 64],
      [59, 62, 65],
      [60, 64, 67],
    ],
    "Observa la distribución de cualidades.",
  ),
  simple(
    "Escucha e identifica",
    [
      [55, 60, 64],
      [55, 60, 63],
      [54, 60, 63],
    ],
    "Canta el bajo y distingue cualidad de inversión.",
  ),
  simple(
    "Motivo en bloques",
    [
      [48, 52, 55],
      [52, 55, 60],
      [53, 57, 60],
      [48, 52, 55],
    ],
    "Escucha la voz superior como frase.",
  ),
  simple(
    "Conducción próxima",
    [
      [48, 52, 55],
      [48, 53, 57],
      [47, 50, 55],
      [48, 52, 55],
    ],
    "Mantén notas comunes.",
  ),
  simple(
    "Cadencia",
    [
      [50, 53, 57],
      [47, 50, 55],
      [48, 52, 55],
    ],
    "Sigue el bajo hacia la tónica.",
  ),
  simple(
    "Melodía sobre tríada",
    [[48, 55, 64], [60], [50, 57, 65], [62], [48, 55, 64]],
    "Separa ataques armónicos y melódicos.",
  ),
  tuneExample(tunes.find((t) => t.title.startsWith("Himno a la alegría"))!),
];
export function Guided({
  onSave,
  onJam,
  onLab,
}: {
  onSave: (m: Material) => void;
  onJam: (m: Material) => void;
  onLab: (m?: Material) => void;
}) {
  const [replay, setReplay] = useState(0);
  const [intro, setIntro] = useState(0);
  const [foundationOpen, setFoundationOpen] = useState(false);
  const [chapter, setChapter] = useState(() => {
      const c = localStorage.getItem("fretlab.atlas.chapter");
      localStorage.removeItem("fretlab.atlas.chapter");
      return chapters.some(([id]) => id === c) ? c! : "thirds";
    }),
    [unit, setUnit] = useState(0),
    [phase, setPhase] = useState(0),
    [variation, setVariation] = useState("original"),
    [seed, setSeed] = useState(0),
    [variantKey, setVariantKey] = useState("A"),
    [exampleIndex, setExampleIndex] = useState(0),
    [tune, setTune] = useState(0),
    [min, setMin] = usePreference<number>("guided.min", 0, fretValid),
    [max, setMax] = usePreference<number>("guided.max", 12, fretValid),
    [delta, setDelta] = usePreference("guided.delta", 0),
    [skip, setSkip] = usePreference("guided.skip", false),
    [register, setRegister] = usePreference<number | "auto">("guided.register", "auto"),
    [strings, setStrings] = usePreference<number[]>("guided.strings", [1, 2, 3, 4, 5, 6]),
    [plan, setPlan] = usePreference("guided.plan", "original"),
    [resource, setResource] = usePreference<Resource>("guided.resource", "thirds"),
    [auto, setAuto] = useState(false),
    [edits, setEdits] = useState<Record<string, ChordEdit[]>>({}),
    [played, setPlayed] = useState(false),
    [query, setQuery] = useState(""),
    [done, setDone] = useState<string[]>(() => {
      try {
        return JSON.parse(localStorage.getItem("fretlab.guided.done") || "[]");
      } catch {
        return [];
      }
    });
  const structured = ["thirds", "triads", "sevenths"].includes(chapter);
  const introSteps =
    chapter === "thirds"
      ? [
          "Qué son los intervalos",
          "Escuchar la escala",
          "Armonizar por intervalos",
          "Progresiones básicas",
          "Fraseo y aplicación",
        ]
      : chapter === "triads"
        ? [
            "Qué son las tríadas",
            "Escuchar la escala",
            "Armonizar en tríadas",
            "Arpegios de tríadas",
            "Progresiones básicas",
            "Fraseo y aplicación",
          ]
        : [
            "Qué son las tétradas",
            "Escuchar la escala",
            "Armonizar en tétradas",
            "Arpegios de tétradas",
            "Progresiones básicas",
            "Fraseo y aplicación",
          ];
  const progressionStep = introSteps.length - 2;
  const introActive = structured && intro < progressionStep;
  const foundationKind =
    intro === 1
      ? "scale"
      : intro === 3
        ? "arpeggios"
        : chapter === "thirds"
          ? "intervals"
          : chapter === "triads"
            ? "triads"
            : "sevenths";
  const advanced = advancedCatalog[chapter];
  const advancedUnit = advanced?.[unit];
  const guides = chapter === "thirds" ? thirds : chapter === "triads" ? triads : null;
  const levels =
    chapter === "voice"
      ? originalLevels.filter((l) => /voice-leading|economy|bidirectional/.test(l.id))
      : chapter === "pent"
        ? originalLevels.filter((l) => /pent|transform|application|minor-context/.test(l.id))
        : originalLevels;
  const level = levels[Math.min(unit, levels.length - 1)],
    ex = level.examples[Math.min(exampleIndex, level.examples.length - 1)],
    guide = guides?.[unit];
  const keys = Object.keys(ex.variants),
    key = keys.includes(variantKey) ? variantKey : keys[0];
  const source = useMemo(() => {
    if (chapter === "repertoire" || (phase === 3 && chapter !== "cadences")) return tuneExample(tunes[tune]);
    if (advancedUnit)
      return advancedUnit.examples[
        Math.min(chapter !== "cadences" && phase === 1 ? 1 : exampleIndex, advancedUnit.examples.length - 1)
      ];
    if (guides) {
      const e = (chapter === "thirds" ? intervalDemos : triadDemos)[unit];
      if (phase === 1)
        return {
          ...e,
          title: e.title + " · Escucha las voces por separado",
          attacks: e.attacks.flatMap((a) =>
            a.notes.map((n, j) => ({
              notes: [n],
              beat: a.beat + (j * a.duration) / a.notes.length,
              duration: a.duration / a.notes.length,
            })),
          ),
        };
      return e;
    }
    const selected = phase === 1 && keys.length > 1 && key === "A" ? keys[1] : key;
    return originalExample(level, ex, selected);
  }, [chapter, phase, tune, guides, unit, level, ex, key, advancedUnit, exampleIndex]);
  const effectivePlan = structured && intro === 0 ? "original" : plan;
  const cadenceId =
    chapter === "cadences" && advancedUnit
      ? cadenceStudies[Math.min(unit, cadenceStudies.length - 1)].id
      : undefined;
  const progKey = effectivePlan !== "original" ? effectivePlan : cadenceId;
  const progEdits = progKey ? (edits[progKey] ?? NO_EDITS) : NO_EDITS;
  const practiceSource = useMemo(
    () =>
      effectivePlan === "original"
        ? editChords(source, progEdits)
        : progressionExample(effectivePlan, resource, source.root, seed, progEdits),
    [effectivePlan, resource, source, seed, progEdits],
  );
  const mode =
    chapter !== "cadences" && variation === "original" && (phase === 2 || phase === 3)
      ? chapter === "thirds"
        ? "mixed"
        : chapter === "triads"
          ? "chord"
          : phase === 2
            ? "targets"
            : "original"
      : variation;
  const result = useMemo(() => {
    try {
      return {
        material: realize(
          effectivePlan !== "original"
            ? practiceSource
            : editChords(mode === "original" ? source : applyVariant(source, mode, seed), progEdits),
          Math.min(min, max),
          Math.max(min, max),
          { maxSpan: 3, stringPolicy: skip ? "skip" : "auto", strings },
          delta,
          register,
        ),
        error: "",
      };
    } catch (e) {
      return { material: null, error: String(e) };
    }
  }, [
    source,
    practiceSource,
    effectivePlan,
    mode,
    seed,
    min,
    max,
    skip,
    strings,
    delta,
    register,
    progEdits,
  ]);
  function lessonContext(): LessonContext {
    const designed =
      effectivePlan !== "original"
        ? resource === "designed" && cadenceStudies.some((s) => s.id === effectivePlan)
        : !!cadenceId && mode === "original";
    const kind = designed ? "designed" : effectivePlan !== "original" ? "generated" : "fixed";
    return {
      label: title,
      kind,
      studyId: designed ? progKey : undefined,
      plan: effectivePlan !== "original" ? effectivePlan : undefined,
      resource: effectivePlan !== "original" ? resource : undefined,
      seed,
      variant: effectivePlan !== "original" ? seed : exampleIndex,
      base: kind === "fixed" ? (mode === "original" ? source : applyVariant(source, mode, seed)) : source,
      edits: progEdits,
      delta,
      register,
      strings,
      skip,
      min,
      max,
    };
  }
  const actualMin = result.material?.min ?? min,
    actualMax = result.material?.max ?? max;
  const adjusted = actualMin !== min || actualMax !== max || !!result.material?.registerShift;
  const signature = chapter + ":" + unit + ":" + phase;
  useEffect(() => setPlayed(false), [signature]);
  function move(c: string, u = 0, lesson = false) {
    setIntro(lesson ? 99 : 0);
    setChapter(c);
    setUnit(u);
    setFoundationOpen(false);
    setPlan("original");
    setResource(
      c === "triads"
        ? "triads"
        : c === "sevenths"
          ? "sevenths"
          : c === "pent"
            ? "pent"
            : c === "voice"
              ? "guides"
              : c === "cadences"
                ? "designed"
                : c === "thirds"
                  ? "thirds"
                  : "motif",
    );
    if (c === "repertoire") setTune(u);
    setPhase(0);
    setExampleIndex(0);
    setVariantKey("A");
    setVariation("original");
    setSeed(0);
  }
  function openStep(i: number) {
    setIntro(i);
    setUnit(0);
    setExampleIndex(0);
    setVariantKey("A");
    setFoundationOpen(false);
    setAuto(false);
    setPhase(0);
    setVariation("original");
    setPlan(i === progressionStep ? "cadence" : "original");
    setResource(chapter === "thirds" ? "thirds" : chapter === "triads" ? "triads" : "sevenths");
  }
  function next() {
    if (structured && intro === progressionStep) {
      openStep(intro + 1);
      return;
    }
    if (phase < 3) {
      setPhase(phase + 1);
      if (chapter === "cadences") setExampleIndex(Math.min(phase + 1, 2));
      setVariation("original");
    } else {
      setDone((old) => {
        const n = [...new Set([...old, chapter + ":" + unit])];
        localStorage.setItem("fretlab.guided.done", JSON.stringify(n));
        return n;
      });
      const total =
        advanced?.length ?? guides?.length ?? (chapter === "repertoire" ? tunes.length : levels.length);
      if (unit + 1 < total) move(chapter, unit + 1, true);
      else {
        const following = chapters[chapters.findIndex(([id]) => id === chapter) + 1];
        if (following) move(following[0]);
      }
    }
  }
  const title =
    structured && intro < introSteps.length
      ? introSteps[intro]
      : chapter === "repertoire"
        ? tunes[tune].title
        : (advancedUnit?.title ?? guide?.title ?? level.title);
  const theory =
    advancedUnit?.theory ??
    guide?.concept ??
    (chapter === "repertoire"
      ? "Una melodía conocida permite oír cómo cambia su identidad cuando cambia la armonización."
      : ex.explanation);
  return (
    <>
      <div className="guided-title">
        <div>
          <small>FRETLAB / APRENDIZAJE GUIADO</small>
          <h1>{title}</h1>
        </div>
        <button onClick={() => onLab()}>Explorar en Playground</button>
      </div>
      <Workbench
        left={
          <>
            <h3>Biblioteca de aprendizaje</h3>
            <input
              className="course-search"
              placeholder="Buscar unidad…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {curriculum.map((l) => (
              <div key={l.id} className="curriculum-level">
                <h4>{l.title}</h4>
                {l.chapters.map((c) => (
                  <button
                    key={c}
                    className={"lesson-link " + (chapter === c ? "selected" : "")}
                    onClick={() => move(c)}
                  >
                    {chapterLabels[c]}
                  </button>
                ))}
                {l.playground && (
                  <button className="lesson-link" onClick={() => onLab()}>
                    Explorar en Playground
                  </button>
                )}
                <details className="curriculum-topics">
                  <summary>
                    {l.topics.filter((t) => t.status === "ok").length} de {l.topics.length} temas disponibles
                  </summary>
                  <ul>
                    {l.topics.map((t) => (
                      <li key={t.title} className={"topic-" + t.status}>
                        {t.chapter ? (
                          <button onClick={() => move(t.chapter!)}>{t.title}</button>
                        ) : (
                          <span>{t.title}</span>
                        )}
                        <small>
                          {statusLabels[t.status]}
                          {t.where ? " · " + t.where : ""}
                        </small>
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            ))}
            <h3>Recorrido</h3>
            {structured &&
              introSteps.map((label, i) => (
                <button
                  key={label}
                  className={"lesson-link " + (intro === i ? "selected" : "")}
                  onClick={() => openStep(i)}
                >
                  {i + 1}. {label}
                </button>
              ))}
            {structured && <h3>Estudios de aplicación</h3>}
            {(advanced
              ? advanced.map((u) => u.title)
              : guides
                ? guides.map((g) => g.title)
                : chapter === "repertoire"
                  ? tunes.map((t) => t.title)
                  : levels.map((l) => l.title)
            ).map(
              (name, i) =>
                name.toLowerCase().includes(query.toLowerCase()) && (
                  <button
                    key={i}
                    className={
                      "lesson-link " + (unit === i && (!structured || intro === 99) ? "selected" : "")
                    }
                    onClick={() => {
                      move(chapter, i, true);
                      if (chapter === "repertoire") setTune(i);
                    }}
                  >
                    {i + 1}. {name}
                    {done.includes(chapter + ":" + i) ? " ✓" : ""}
                  </button>
                ),
            )}
            <details className="region-settings">
              <summary>Configuración instrumental</summary>
              <label>
                Transportar{" "}
                <select value={delta} onChange={(e) => setDelta(+e.target.value)}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i}>
                      {noteName((source.root + i) % 12)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> Exigir
                salto de cuerda en dobles notas
              </label>
              <label>
                Registro{" "}
                <select
                  value={register}
                  onChange={(e) => setRegister(e.target.value === "auto" ? "auto" : +e.target.value)}
                >
                  <option value="auto">Automático · priorizar región</option>
                  {[-24, -12, 0, 12, 24].map((n) => (
                    <option key={n} value={n}>
                      {n === 0 ? "Original" : (n > 0 ? "+" : "") + n / 12 + " oct."}
                    </option>
                  ))}
                </select>
              </label>
              <div className="string-selector">
                {[6, 5, 4, 3, 2, 1].map((n) => (
                  <button
                    key={n}
                    className={strings.includes(n) ? "selected" : ""}
                    onClick={() =>
                      setStrings((old) => (old.includes(n) ? old.filter((x) => x !== n) : [...old, n]))
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <RegionSettings
                min={min}
                max={max}
                onChange={(a, b) => {
                  setMin(a);
                  setMax(b);
                }}
              />
              {adjusted && (
                <div className="region-adjustment">
                  <p>
                    Región solicitada: {min}–{max}. Región ejecutable: {actualMin}–{actualMax}.
                    {result.material?.registerShift
                      ? " Registro: " + result.material.registerShift + " semitonos."
                      : ""}
                  </p>
                  <button
                    onClick={() => {
                      setMin(actualMin);
                      setMax(actualMax);
                    }}
                  >
                    Adoptar región
                  </button>
                </div>
              )}
            </details>
          </>
        }
        center={
          <>
            {introActive ? (
              <>
                <div className="guided-example">
                  <small>
                    ETAPA {intro + 1} / {introSteps.length}
                  </small>
                  <h2>{introSteps[intro]}</h2>
                  <p>
                    {intro === 0
                      ? chapter === "thirds"
                        ? "Un intervalo es la distancia entre dos alturas. Cuenta los grados incluyendo ambos extremos y los semitonos para distinguir su cualidad. Una tercera puede ser menor (3 semitonos) o mayor (4)."
                        : chapter === "triads"
                          ? "Una tríada apila dos terceras: fundamental, tercera y quinta. Mayor: 0,4,7; menor: 0,3,7; disminuida: 0,3,6; aumentada: 0,4,8."
                          : "Una tétrada apila tres terceras: fundamental, tercera, quinta y séptima. Compara maj7, m7, dominante 7 y semidisminuida."
                      : "Escucha el material y relaciona cada sonido con la escala de origen."}
                  </p>
                </div>
                {intro === 0 ? (
                  <>
                    <ConceptDiagram
                      kind={chapter as "thirds" | "triads" | "sevenths"}
                      root={(source.root + delta) % 12}
                    />
                    <details className="region-settings">
                      <summary>Escuchar y ver en el instrumento (opcional)</summary>
                      {result.material && <Instrument key={result.material.id} material={result.material} />}
                    </details>
                  </>
                ) : (
                  <ScaleFoundations
                    key={chapter + ":" + intro}
                    initialRoot={(source.root + delta) % 12}
                    initialKind={foundationKind}
                    fixedKind={foundationKind}
                    initialVoices={chapter === "triads" ? 3 : 4}
                    onSave={onSave}
                    onJam={onJam}
                    externalRegion={{ min, max, register, strings, skip }}
                  />
                )}
                <button className="primary" onClick={() => openStep(intro + 1)}>
                  Continuar · {introSteps[intro + 1]}
                </button>
              </>
            ) : (
              <>
                <div className="controls">
                  <button
                    className={foundationOpen ? "selected" : ""}
                    onClick={() => setFoundationOpen((v) => !v)}
                  >
                    {foundationOpen ? "Volver al ejemplo" : "Fundamentos de esta lección"}
                  </button>
                </div>
                {foundationOpen ? (
                  <ScaleFoundations
                    key={chapter}
                    initialRoot={(source.root + delta) % 12}
                    initialKind={
                      chapter === "thirds"
                        ? "intervals"
                        : chapter === "triads"
                          ? "triads"
                          : chapter === "sevenths"
                            ? "sevenths"
                            : "scale"
                    }
                    onSave={onSave}
                    onJam={onJam}
                    externalRegion={{ min, max, register, strings, skip }}
                  />
                ) : (
                  <>
                    <details className="region-settings">
                      <summary>Etapa · {phases[phase]}</summary>
                      <div className="guided-phase">
                        {phases.map((p, i) => (
                          <button
                            key={p}
                            className={phase === i ? "selected" : ""}
                            onClick={() => {
                              setPhase(i);
                              if (chapter === "cadences") setExampleIndex(Math.min(i, 2));
                              setVariation("original");
                            }}
                          >
                            <small>0{i + 1}</small>
                            {p}
                          </button>
                        ))}
                      </div>
                    </details>
                    <div className="guided-example">
                      <small>{phase === 3 ? "APLICACIÓN" : "EJEMPLO MUSICAL"}</small>
                      <h2>{practiceSource.title}</h2>
                      {result.material && (
                        <small>
                          {Math.ceil(
                            result.material.score.durationTicks / (480 * result.material.score.beatsPerBar),
                          )}{" "}
                          compases · trastes {actualMin}–{actualMax}
                          {adjusted ? " · región adaptada" : ""}
                        </small>
                      )}
                    </div>
                    <details className="progression-lab region-settings">
                      <summary>
                        Práctica contextual · {plan === "original" ? "Original" : plans[plan]?.label}
                      </summary>
                      <div className="controls">
                        <label>
                          Progresión{" "}
                          <select
                            value={plan}
                            onChange={(e) => {
                              setPlan(e.target.value);
                              setSeed(0);
                              if (
                                resource === "designed" &&
                                !cadenceStudies.some((s) => s.id === e.target.value)
                              )
                                setResource("motif");
                            }}
                          >
                            <option value="original">Original de la unidad</option>
                            <optgroup label="Cuatro progresiones de referencia">
                              {cadenceStudies.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.label}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label="Otras progresiones">
                              {Object.entries(plans)
                                .filter(([k]) => !cadenceStudies.some((s) => s.id === k))
                                .map(([k, p]) => (
                                  <option key={k} value={k}>
                                    {p.label}
                                  </option>
                                ))}
                            </optgroup>
                          </select>
                        </label>
                        {plan !== "original" && (
                          <>
                            <label>
                              Recurso{" "}
                              <select
                                value={resource}
                                onChange={(e) => setResource(e.target.value as Resource)}
                              >
                                {resources
                                  .filter(
                                    (k) => k !== "designed" || cadenceStudies.some((s) => s.id === plan),
                                  )
                                  .map((k) => (
                                    <option key={k} value={k}>
                                      {resourceLabels[k]}
                                    </option>
                                  ))}
                              </select>
                            </label>
                            {resource === "designed" ? (
                              <label>
                                Interpretación{" "}
                                <select value={seed % 3} onChange={(e) => setSeed(+e.target.value)}>
                                  {cadenceStudies
                                    .find((s) => s.id === plan)
                                    ?.variants.map((v, i) => (
                                      <option key={i} value={i}>
                                        {i + 1}. {v.title}
                                      </option>
                                    ))}
                                </select>
                              </label>
                            ) : (
                              <button onClick={() => setSeed((s) => s + 1)}>Otra combinación</button>
                            )}
                          </>
                        )}
                      </div>
                    </details>
                    {progKey && plans[progKey] && (
                      <ProgressionEditor
                        key={progKey}
                        original={plans[progKey].chords}
                        edits={progEdits}
                        keyRoot={(source.root + delta) % 12}
                        designed={effectivePlan === "original" || resource === "designed"}
                        onChange={(e) => setEdits((old) => ({ ...old, [progKey]: e }))}
                      />
                    )}
                    {chapter === "phrasing" && <RhythmDiagram example={practiceSource} />}
                    {chapter === "modes" && <ScaleComparison root={(source.root + delta) % 12} />}
                    {(chapter === "voice" ||
                      chapter === "cadences" ||
                      chapter === "sevenths" ||
                      effectivePlan !== "original") && (
                      <ResolutionDiagram
                        key={practiceSource.title + ":" + JSON.stringify(progEdits)}
                        harmony={practiceSource.chords.map((h) => ({ ...h, root: (h.root + delta) % 12 }))}
                      />
                    )}
                    {result.material ? (
                      <Instrument
                        key={result.material.id + ":" + auto + ":" + replay}
                        material={result.material}
                        compact
                        demonstrate
                        autoPlay={auto}
                        panelKey={"guided." + chapter}
                      />
                    ) : (
                      <p role="status">{result.error}</p>
                    )}
                    <details className="region-settings">
                      <summary>Variantes del ejemplo original</summary>
                      <div className="controls">
                        {modes.map(([v, n]) => (
                          <button
                            key={v}
                            className={mode === v ? "selected" : ""}
                            onClick={() => {
                              setVariation(v);
                              setAuto(false);
                            }}
                          >
                            {n}
                          </button>
                        ))}
                        <button
                          onClick={() => {
                            setVariation("mixed");
                            setSeed((s) => s + 1);
                          }}
                        >
                          Generar combinación
                        </button>
                      </div>
                    </details>
                    {result.material && (
                      <div className="controls">
                        <button onClick={() => onSave(result.material!)}>Guardar interpretación</button>
                        <button onClick={() => onLab({ ...result.material!, lesson: lessonContext() })}>
                          Abrir ejemplo en Playground
                        </button>
                        <button onClick={() => onJam(result.material!)}>Abrir en FretJam</button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </>
        }
        right={
          introActive || foundationOpen ? (
            <div className="guided-narrator">
              <small>FUNDAMENTOS</small>
              <h2>Escuchar, construir, relacionar</h2>
              <p>
                Empieza por la escala completa. Después escucha cada grado armonizado, compara sus intervalos
                y despliega sus acordes como arpegios.
              </p>
              <p>
                La escala es la fuente de las alturas. La función de cada acorde se entiende al relacionarlo
                con la tónica y sus vecinos.
              </p>
              <button
                className="primary"
                onClick={() => {
                  if (introActive) openStep(intro + 1);
                  else setFoundationOpen(false);
                }}
              >
                Continuar al estudio musical
              </button>
            </div>
          ) : (
            <div className="guided-narrator">
              <small>GUÍA · {phases[phase]}</small>
              <h2>
                {phase === 0
                  ? "Escucha y observa"
                  : phase === 1
                    ? "Comprende el recurso"
                    : phase === 2
                      ? "Construye tu variante"
                      : chapter === "cadences"
                        ? "Aplica el recurso en el laboratorio"
                        : "Lleva el recurso a una canción"}
              </h2>
              <p>{theory}</p>
              <p>{practiceSource.intention}</p>
              {(chapter === "cadences" || (resource === "designed" && effectivePlan !== "original")) &&
                (source.root + delta) % 12 !== 0 && (
                  <p className="hint">
                    Las notas nombradas en la explicación corresponden al modelo en Do; el diagrama y la
                    interpretación muestran la tonalidad transportada.
                  </p>
                )}
              {advancedUnit && (
                <p>
                  {phase === 0
                    ? advancedUnit.discover
                    : phase === 3
                      ? advancedUnit.application
                      : advancedUnit.practice}
                </p>
              )}
              {guide && (
                <ol>
                  {guide.tasks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              )}
              {!advanced && !guide && ex.caution && chapter !== "repertoire" && <p>{ex.caution}</p>}
              <h3>Ejemplos y demostración</h3>
              <div className="guide-actions">
                {advancedUnit && (phase !== 3 || chapter === "cadences") && (
                  <div className="controls">
                    {advancedUnit.examples.map((e, i) => (
                      <button
                        key={e.title}
                        className={exampleIndex === i ? "selected" : ""}
                        onClick={() => {
                          setExampleIndex(i);
                          setPhase(0);
                          setPlan("original");
                          setAuto(true);
                          setReplay((n) => n + 1);
                        }}
                      >
                        {e.title}
                      </button>
                    ))}
                  </div>
                )}
                {!advanced && !guides && chapter !== "repertoire" && phase !== 3 && (
                  <div className="controls">
                    <select
                      value={exampleIndex}
                      onChange={(e) => {
                        setExampleIndex(+e.target.value);
                        setVariantKey("A");
                        setPlan("original");
                        setAuto(true);
                        setReplay((n) => n + 1);
                      }}
                    >
                      {level.examples.map((x, i) => (
                        <option key={x.id} value={i}>
                          {x.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={key}
                      onChange={(e) => {
                        setVariantKey(e.target.value);
                        setPlan("original");
                        setAuto(true);
                        setReplay((n) => n + 1);
                      }}
                    >
                      {keys.map((k) => (
                        <option key={k} value={k}>
                          {ex.variants[k].title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {phase === 3 && chapter !== "cadences" && (
                  <select
                    value={tune}
                    onChange={(e) => {
                      setTune(+e.target.value);
                      setAuto(true);
                      setReplay((n) => n + 1);
                    }}
                  >
                    {tunes.map((t, i) => (
                      <option key={i} value={i}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                )}
                <div className="controls">
                  <button
                    className="primary"
                    onClick={() => {
                      setAuto(true);
                      setPlayed(true);
                      setReplay((n) => n + 1);
                    }}
                  >
                    Demostrar automáticamente
                  </button>
                  <label>
                    <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto
                    al cambiar ejemplo
                  </label>
                  <button
                    onClick={() => {
                      setAuto(false);
                      setPlayed(false);
                    }}
                  >
                    Modo práctica
                  </button>
                </div>
              </div>
              <h3>Qué debes descubrir</h3>
              <p>
                {guide?.check ??
                  "Identifica la nota de llegada, el acorde que la sostiene y el movimiento de la mano."}
              </p>
              <h3>Práctica</h3>
              <p>
                {played
                  ? "Repite la demostración y luego toca a menor tempo."
                  : "Activa la demostración para observar el ejemplo en el instrumento."}{" "}
                Selecciona un compás y repítelo antes de avanzar.
              </p>
              <button className="primary" onClick={next}>
                {phase === 3 ? "Registrar práctica y continuar" : "Siguiente etapa"}
              </button>
              <p className="pilot-note">
                El registro indica práctica declarada, no evaluación de tu ejecución.
              </p>
            </div>
          )
        }
      />
    </>
  );
}

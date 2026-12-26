import { offsetTo, useTonic } from "./tonic";
import { pc } from "./theory";
import { Karaoke } from "./components/Karaoke";
import { Improvisation } from "./components/Improvisation";
import {
  ConceptDiagram,
  ScaleComparison,
  ResolutionDiagram,
  RhythmDiagram,
} from "./components/LessonDiagrams";
import { ProgressionEditor } from "./components/ProgressionEditor";
import { editChords, type ChordEdit } from "./progression-edit";
import type { LessonContext } from "./lesson-transfer";
import { chapterLabels, chapterOrder } from "./curriculum";
import {
  structuredChapters,
  introStepsFor,
  levelsFor,
  unitAt,
  unitTitlesFor,
  finalePieces,
  STUDY,
  studyFor,
  chapterSummaries,
} from "./course";
import { stepGuides, phaseGuides, stepQuestions, localizeStep } from "./lesson-steps";
import { CourseHome, type ResumePoint } from "./components/CourseHome";
import { lessonAt, lessons } from "./pedagogy/lessons";
import { blockOf, chapterNumber, chapterOfLesson, neighbour } from "./pedagogy/sequence";
import { readProgress, record, stateOf, type ProgressState } from "./pedagogy/progress";
import { titleOf } from "./pedagogy/titles";
import { LessonCard } from "./components/LessonCard";
import { Narrator } from "./components/Narrator";
import { markNotes, speakable } from "./narration";
import { WelcomePanel } from "./components/Welcome";
import { DegreeMap } from "./components/DegreeMap";
import { ResourcePanel } from "./components/ResourcePanel";
import { Tutor } from "./components/Tutor";
import { FingeringError, reachLabels, type Fix, type Reach } from "./fingering";
import { FingeringProblem } from "./components/FingeringProblem";
import { TextureControls } from "./components/TextureControls";
import {
  applyTexture,
  playableWith,
  texturePresets,
  textureLabels,
  voiceLabels,
  type TextureId,
  type TextureOptions,
  type VoiceRole,
} from "./textures";
import {
  describeMaterial,
  explainChange,
  suggestFor,
  triedLabel,
  pitchDiff,
  chordSpellings,
  describeFingering,
  type Suggestion,
  type TutorSnapshot,
} from "./tutor";
import { cadenceStudies } from "./cadence-studies";
import { ScaleFoundations } from "./components/ScaleFoundations";
import { shortTitle } from "./short-titles";
import { isNarrow } from "./zoom";
import { usePreference, fretValid } from "./preferences";
import { plans, resources, resourceLabels, progressionExample, type Resource } from "./progression-study";
import { localStudy } from "./workshops";
import { comparison, excerptMaterial, excerptOf, type Take } from "./advanced-guides";
import { studyGuides } from "./study-guides";
import { StudyGuide } from "./components/StudyGuide";
import { addColor, colorResources, type ColorResource } from "./color";
import { openReference, requestTool } from "./reference";
import { useMemo, useState, useEffect, useRef } from "react";
import { Workbench } from "./components/Workbench";
import { Instrument, type LessonFocus } from "./components/Instrument";
import { useHistoryPlace } from "./history";
import { LayerBar } from "./components/LayerBar";
import { layerLessons } from "./units/layers";
import { openings, originalIdea, playFor, stepOpenings, stopFor } from "./narrative";
import { LessonOpening } from "./components/LessonOpening";
import {
  groundOf,
  grounds,
  layerExample,
  NECK_END,
  neckStrings,
  tabStrings,
  zones,
  type Setup,
} from "./layers";
import { BorrowMap } from "./components/BorrowMap";
import { MoreAbout } from "./components/MoreAbout";
import { RegionBar } from "./components/RegionBar";
import { EarTraining } from "./components/EarTraining";
import type { Interval } from "./lesson-variants";
import {
  mainVariant,
  noteTokens,
  originalExample,
  tunes,
  tuneExample,
  applyVariant,
  realize,
  realizeVoiced,
  extendExample,
  readable,
  type Example,
} from "./guided-material";
import { thirds, triads } from "./pilot-guides";
import { intervalContext, spellIn } from "./harmonic-map";
import { noteName, type FingeringOptions } from "./music";
import { readLibrary, type Material } from "./session";
import { groupPieces, mainTrack } from "./pieces-of-library";

/** Lessons that grew out of a tool or a harmony map, and the button that opens it. */
const lessonTools: Record<
  string,
  { label: string; tool?: string; map?: "inside" | "scales" | "ways" | "circle" | "modes" }
> = {
  "Siete tétradas en una posición": { label: "Abrir el taller de tétradas", tool: "position" },
  "El arpegio entero en una posición": { label: "Abrir el taller de arpegios", tool: "position" },
  "Contar trastes entre cuerdas": { label: "Abrir el taller de trastes", tool: "frets" },
  "Las tétradas de la escala en drop 3": { label: "Abrir el taller de tétradas", tool: "position" },
  "Drop 2 en la menor armónica": { label: "Abrir el taller de tétradas", tool: "position" },
  "Del modo más claro al más oscuro": { label: "Ver el círculo en grados", map: "circle" },
  "Muchos caminos a casa": { label: "Ver los caminos a casa", map: "ways" },
  "Acordes dentro de acordes": { label: "Ver los acordes dentro de acordes", map: "inside" },
  "Qué escala sobre cada acorde": { label: "Ver la tabla acorde → escala", map: "scales" },
  "Siete modos, siete familias": { label: "Ver los modos paralelos", map: "modes" },
  "El círculo de quintas en grados": { label: "Ver progresiones en el círculo", map: "circle" },
  "El lado oscuro del círculo": { label: "Ver progresiones en el círculo", map: "circle" },
  "Dominantes en cadena": { label: "Ver progresiones en el círculo", map: "circle" },
  "El ciclo de quintas con dos posiciones": { label: "Ver progresiones en el círculo", map: "circle" },
};
/** Chapters about where chords go: their lessons open with the progression on the circle of fifths. */
const circleChapters = ["cadences", "voice", "interchange", "timing", "harmony"];
const chapters = chapterOrder.map((id) => [id, chapterLabels[id]] as const);
const NO_EDITS: ChordEdit[] = [];
const phases = ["Descubrir", "Comprender", "Experimentar", "Aplicar"];
/** What each stage asks of you, in one word: the sub-units read as actions. */
const subunitNames = ["Escucha", "Entiende", "Cambia", "Úsalo"];
const modes = [
  ["original", "Original"],
  ["thirds", "Terceras inferiores"],
  ["sixths", "Sextas inferiores"],
  ["mixed", "Intervalos combinados"],
  ["chord", "Melodía con apoyo armónico"],
  ["targets", "Notas objetivo"],
];
const focusViews: [LessonFocus, string, string][] = [
  ["practice", "Practicar", "Mástil, lectura y enlaces"],
  ["analysis", "Analizar", "Tutor, funciones y variantes"],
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
  const [improv, setImprov] = useState(false);
  // The piece that closes the lesson, to play along with the band.
  const [finale, setFinale] = useState(false);
  useEffect(() => {
    if (improv || finale) window.scrollTo({ top: 0 });
  }, [improv, finale]);
  const [replay, setReplay] = useState(0);
  const [saved] = useState<ResumePoint | null>(() => {
    try {
      const atlas = localStorage.getItem("fretlab.atlas.chapter");
      const r = JSON.parse(
        localStorage.getItem("fretlab.pref.guided.resume") || "null",
      ) as ResumePoint | null;
      return !atlas && r && chapters.some(([id]) => id === r.chapter) ? r : null;
    } catch {
      return null;
    }
  });
  const [intro, setIntro] = useState(saved?.intro ?? 0);
  const [foundationOpen, setFoundationOpen] = useState(false);
  const [atlasChapter] = useState(() => {
    const c = localStorage.getItem("fretlab.atlas.chapter");
    localStorage.removeItem("fretlab.atlas.chapter");
    return chapters.some(([id]) => id === c) ? c : null;
  });
  const [view, setView] = usePreference<"home" | "lesson">("guided.view", "home");
  const [resume, setResume] = usePreference<ResumePoint | null>("guided.resume", null);
  const [chapter, setChapter] = useState(() => {
      if (atlasChapter) return atlasChapter;
      const saved = resume?.chapter;
      // A first visit starts at Chapter 0.
      return saved && chapters.some(([id]) => id === saved) ? saved : "welcome";
    }),
    [savedUnit, setUnit] = useState(saved?.unit ?? 0),
    // A saved place may point to a lesson that has moved to another chapter.
    unit = Math.min(savedUnit, unitTitlesFor(chapter).length - 1),
    [phase, setPhase] = useState(0),
    [variation, setVariation] = useState("original"),
    [color, setColor] = useState<ColorResource>("none"),
    [texture, setTexture] = useState<TextureId>("original"),
    [customTexture, setCustomTexture] = useState<TextureOptions>(texturePresets.three),
    [muted, setMuted] = useState<VoiceRole[]>([]),
    [seed, setSeed] = useState(0),
    [variantKey, setVariantKey] = useState(""),
    [exampleIndex, setExampleIndex] = useState(0),
    [tune, setTune] = useState(0),
    [userMin, setMin] = usePreference<number>("guided.min", 0, fretValid),
    [userMax, setMax] = usePreference<number>("guided.max", 12, fretValid),
    [tonic, setTonic] = useTonic(),
    [userSkip, setSkip] = usePreference("guided.skip", false),
    [reach, setReach] = usePreference<Reach>("guided.reach", 4),
    [userRegister, setRegister] = usePreference<number | "auto">("guided.register", "auto"),
    [userStrings, setStrings] = usePreference<number[]>("guided.strings", [1, 2, 3, 4, 5, 6]),
    [plan, setPlan] = usePreference("guided.plan", "original"),
    [resource, setResource] = usePreference<Resource>("guided.resource", "thirds"),
    [auto, setAuto] = useState(false),
    [edits, setEdits] = useState<Record<string, ChordEdit[]>>({}),
    [played, setPlayed] = useState(false),
    [query, setQuery] = useState(""),
    [log, setLog] = useState<string[]>(() => readProgress());
  // Lessons by layers choose the notes, the progression and the zone. The rest keeps its own region.
  const [ground, setGround] = usePreference<string>("layers.base", "ivi", (g) =>
      grounds.some((x) => x.id === g),
    ),
    [zone, setZone] = usePreference<number>("layers.zone", 2, (n) => Number.isInteger(n) && n >= 0 && n < 5),
    [layerOverride, setLayerOverride] = useState<Partial<Pick<Setup, "size" | "thread" | "ornament">>>({});
  const layerLesson = chapter === "layers" && exampleIndex !== STUDY ? layerLessons[unit] : undefined;
  const exercise = layerLesson?.exercises[Math.max(0, Math.min(exampleIndex, 3))];
  const setup = useMemo<Setup | undefined>(
    () =>
      exercise && {
        ground,
        zone,
        delta: offsetTo(tonic, groundOf(ground).root),
        size: exercise.size,
        ornament: exercise.kind === "thread" ? exercise.ornament : undefined,
        thread: exercise.kind === "thread" ? exercise.thread : undefined,
        ...layerOverride,
      },
    [exercise, ground, zone, tonic, layerOverride],
  );
  const place = setup && zones(tonic)[zone];
  const min = place?.start ?? userMin,
    max = place?.end ?? userMax,
    strings = setup ? tabStrings : userStrings,
    register = setup ? 0 : userRegister,
    skip = setup ? false : userSkip;
  useEffect(() => setLayerOverride({}), [chapter, unit, exampleIndex]);
  useEffect(() => {
    if (atlasChapter) setView("lesson");
  }, [atlasChapter, setView]);
  // Back and forward of the browser return to the same step, example and settings.
  useHistoryPlace(
    "guided",
    view === "home"
      ? { view }
      : {
          view,
          chapter,
          intro,
          unit,
          phase,
          example: exampleIndex,
          improv,
          finale,
          foundations: foundationOpen,
        },
    (place, detail) => {
      setView(place.view);
      if (place.chapter === undefined) {
        setFinale(false);
        return setImprov(false);
      }
      setChapter(place.chapter);
      setIntro(place.intro!);
      setUnit(place.unit!);
      setPhase(place.phase!);
      setExampleIndex(place.example!);
      setImprov(place.improv!);
      setFinale(!!place.finale);
      setFoundationOpen(place.foundations!);
      if (!detail) return;
      setVariantKey(detail.variantKey);
      setTune(detail.tune);
      setPlan(detail.plan);
      setResource(detail.resource);
      setVariation(detail.variation);
      setTexture(detail.texture);
      setSeed(detail.seed);
    },
    { variantKey, tune, plan, resource, variation, texture, seed },
  );
  const structured = structuredChapters.includes(chapter);
  const introSteps = introStepsFor(chapter);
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
  const advancedUnit = unitAt(chapter, unit);
  const workshop = !!advancedUnit?.challenge;
  const songStage = phase === 3 && chapter !== "cadences" && !workshop;
  const guides = chapter === "thirds" ? thirds : chapter === "triads" ? triads : null;
  const levels = levelsFor(chapter);
  const level = levels[Math.min(unit, levels.length - 1)],
    ex = level.examples[Math.max(0, Math.min(exampleIndex, level.examples.length - 1))],
    guide = guides?.[unit];
  const keys = Object.keys(ex.variants),
    key = keys.includes(variantKey) ? variantKey : mainVariant(level, ex);
  const offered = songStage ? undefined : studyFor(chapter, unit);
  // Some chapters list their complete study among the examples.
  const listed = songStage ? undefined : advancedUnit?.examples[exampleIndex];
  const study = exampleIndex === STUDY ? offered : listed && studyGuides[listed.title] ? listed : undefined;
  const passages = study && studyGuides[study.title];
  // The open passage belongs to one study. Another study starts from the whole piece.
  const [reading, setReading] = useState<{ study: string; index: number; take: Take } | null>(null);
  // An example chosen in a panel of Chapter 0: it takes the place of the lesson's own in the player.
  const [chosen, setChosen] = useState<{ place: string; example: Example } | null>(null);
  const chosenPlace = chapter + ":" + unit;
  const chosenExample = chosen && chosen.place === chosenPlace ? chosen.example : undefined;
  const opened = study && reading?.study === study.title ? reading : null;
  const passage = opened ? passages?.[opened.index] : undefined;
  const source = useMemo(() => {
    if (study && passage && opened)
      return opened.take === "study" ? excerptOf(study, passage) : comparison(study, passage[opened.take]);
    if (study) return study;
    if (exercise && setup) return layerExample(exercise, setup);
    if (chosenExample) return chosenExample;
    if (songStage) return tuneExample(tunes[tune]);
    if (advancedUnit)
      return advancedUnit.examples[Math.max(0, Math.min(exampleIndex, advancedUnit.examples.length - 1))];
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
  }, [
    chapter,
    phase,
    tune,
    guides,
    unit,
    level,
    ex,
    key,
    advancedUnit,
    exampleIndex,
    study,
    passage,
    opened,
    exercise,
    setup,
    chosenExample,
  ]);
  // Each text is written in the key of its example, and all of them are read in the chosen one.
  const delta = offsetTo(tonic, source.root);
  const ofExample = (s: string) => localStudy(s, delta);
  const home = advancedUnit
    ? advancedUnit.examples[0].root
    : guides
      ? (chapter === "thirds" ? intervalDemos : triadDemos)[unit].root
      : level.home;
  const instruction = (s: string) => localStudy(s, offsetTo(tonic, home));
  const inherited = (s: string) => instruction(noteTokens(s));
  const effectivePlan = setup || (structured && intro === 0) ? "original" : plan;
  const cadenceId =
    chapter === "cadences" && !workshop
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
    !study && !workshop && chapter !== "cadences" && variation === "original" && (phase === 2 || phase === 3)
      ? chapter === "thirds"
        ? "mixed"
        : chapter === "triads"
          ? "chord"
          : phase === 2
            ? "targets"
            : "original"
      : variation;
  const texturesAvailable = !introActive && !setup;
  const activeTexture: TextureId = texturesAvailable ? texture : "original";
  const preferred =
    effectivePlan === "original" && activeTexture === "original" && mode === "original"
      ? source.suggestedStrings
      : undefined;
  const suggested = preferred && preferred.every((s) => strings.includes(s)) ? preferred : strings;
  // The region the student asks for weighs more than the strings the example suggests.
  const routeStrings = useMemo(() => {
    if (suggested === strings) return strings;
    const policy: FingeringOptions = { maxSpan: 3, maxReach: reach, stringPolicy: skip ? "skip" : "auto" };
    const inside = (s: number[]) => {
      try {
        const m = realize(
          source,
          Math.min(min, max),
          Math.max(min, max),
          { ...policy, strings: s },
          delta,
          register,
        );
        return m.min >= Math.min(min, max) && m.max <= Math.max(min, max);
      } catch {
        return false;
      }
    };
    return !inside(suggested) && inside(strings) ? strings : suggested;
  }, [suggested, strings, source, min, max, reach, skip, delta, register]);
  const result = useMemo(() => {
    try {
      if (activeTexture !== "original") {
        const policy = {
          maxSpan: 3,
          maxReach: reach,
          stringPolicy: (skip ? "skip" : "auto") as "skip" | "auto",
          strings,
        };
        const base = addColor(extendExample(practiceSource), color).example;
        const fits = playableWith({ strings, maxReach: reach });
        const built = applyTexture(base, activeTexture, customTexture, (ps) =>
          fits(ps.map((p) => p + delta)),
        );
        const voiced = realizeVoiced(
          base,
          built.notes,
          Math.min(min, max),
          Math.max(min, max),
          policy,
          delta,
          register,
        );
        return {
          material: voiced.material,
          error: "",
          report: built.report,
          span: voiced.span,
          reattacks: voiced.reattacks,
        };
      }
      const plainPassage =
        study && passage && effectivePlan === "original" && mode === "original" && color === "none";
      if (plainPassage) {
        // The whole study decides the hand position and the passage keeps it.
        const policy: FingeringOptions = {
          maxSpan: 3,
          maxReach: reach,
          stringPolicy: skip ? "skip" : "auto",
          strings: routeStrings,
        };
        const whole = realize(study, Math.min(min, max), Math.max(min, max), policy, delta, register);
        const cut = excerptMaterial(whole, passage);
        const frets = cut.score.events.map((e) => e.fret!);
        return {
          material:
            opened?.take === "study"
              ? cut
              : realize(
                  editChords(source, progEdits),
                  Math.min(...frets),
                  Math.max(...frets),
                  { ...policy, keepVoicing: true },
                  delta,
                  register,
                ),
          error: "",
          report: [] as string[],
          span: 3,
          reattacks: 0,
        };
      }
      return {
        material: realize(
          addColor(
            effectivePlan !== "original"
              ? practiceSource
              : editChords(mode === "original" ? source : applyVariant(source, mode, seed), progEdits),
            color,
          ).example,
          Math.min(min, max),
          Math.max(min, max),
          { maxSpan: 3, maxReach: reach, stringPolicy: skip ? "skip" : "auto", strings: routeStrings },
          delta,
          register,
        ),
        error: "",
        report: [] as string[],
        span: 3,
        reattacks: 0,
      };
    } catch (e) {
      return {
        material: null,
        error: e instanceof Error ? e.message : String(e),
        diagnosis: e instanceof FingeringError ? e.diagnosis : undefined,
        report: [] as string[],
        span: 3,
        reattacks: 0,
      };
    }
  }, [
    activeTexture,
    customTexture,
    color,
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
    reach,
  ]);
  function lessonContext(): LessonContext {
    const designed =
      effectivePlan !== "original"
        ? resource === "designed" && cadenceStudies.some((s) => s.id === effectivePlan)
        : !!cadenceId && mode === "original";
    // With added colour the phrase is no longer the one the plan would build again.
    const kind =
      color !== "none"
        ? "fixed"
        : designed
          ? "designed"
          : effectivePlan !== "original"
            ? "generated"
            : "fixed";
    const played = mode === "original" ? source : applyVariant(source, mode, seed);
    return {
      label: title,
      kind,
      studyId: kind === "designed" ? progKey : undefined,
      plan: kind !== "fixed" && effectivePlan !== "original" ? effectivePlan : undefined,
      resource: kind !== "fixed" && effectivePlan !== "original" ? resource : undefined,
      seed,
      variant: effectivePlan !== "original" ? seed : exampleIndex,
      base:
        color !== "none"
          ? addColor(effectivePlan === "original" ? editChords(played, progEdits) : practiceSource, color)
              .example
          : kind === "fixed"
            ? played
            : source,
      // The colour was added over the edited chords.
      edits: color !== "none" ? NO_EDITS : progEdits,
      delta,
      register,
      strings: routeStrings,
      skip,
      reach,
      min,
      max,
    };
  }
  const shown = useMemo(() => {
    let m = result.material;
    // The versions of a passage share the tempo of their study.
    if (m && study && passage) m = { ...m, title: study.title };
    if (m && setup) m = { ...m, layer: { size: setup.size, strings: neckStrings, neckEnd: NECK_END } };
    if (!m || !muted.length) return m;
    return {
      ...m,
      id: m.id + ":" + muted.join(","),
      score: {
        ...m.score,
        events: m.score.events.map((e) => (muted.includes(e.voice as VoiceRole) ? { ...e, muted: true } : e)),
      },
    };
  }, [result.material, muted, study, passage, setup]);
  const presentVoices = useMemo(
    () =>
      (["melody", "second", "inner", "bass"] as VoiceRole[]).filter((v) =>
        result.material?.score.events.some((e) => e.voice === v),
      ),
    [result.material],
  );
  const actualMin = result.material?.min ?? min,
    actualMax = result.material?.max ?? max;
  const leaving = (result.material?.score.events ?? []).filter(
    (e) => e.fret !== undefined && (e.fret < min || e.fret > max),
  );
  const leavingFrets = [...new Set(leaving.map((e) => e.fret!))].sort((a, b) => a - b);
  const adjusted = leaving.length > 0 || !!result.material?.registerShift;
  // Playing and understanding need different screens. The example and the transport do not change.
  const [ideaOpen, setIdeaOpen] = usePreference(
    "guided.idea",
    // On a phone the neck comes first.
    !isNarrow(760),
  );
  const [focus, setFocus] = usePreference<LessonFocus>(
    "guided.focus",
    "practice",
    (v) => v === "practice" || v === "analysis",
  );
  const signature = chapter + ":" + unit + ":" + phase;
  useEffect(() => setPlayed(false), [signature]);
  function move(c: string, u = 0, lesson = false) {
    setColor("none");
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
    setPhase(0);
    setExampleIndex(0);
    setVariantKey("");
    setVariation("original");
    setTexture("original");
    setMuted([]);
    setSeed(0);
  }
  function openStep(i: number, c = chapter) {
    setColor("none");
    setChapter(c);
    setIntro(i);
    setUnit(0);
    setExampleIndex(0);
    setVariantKey("");
    setFoundationOpen(false);
    setAuto(false);
    setPhase(0);
    setVariation("original");
    setTexture("original");
    setMuted([]);
    setPlan(i === introStepsFor(c).length - 2 ? "cadence" : "original");
    setResource(c === "thirds" ? "thirds" : c === "triads" ? "triads" : "sevenths");
  }
  const units = unitTitlesFor(chapter);
  const introCount = structured ? introSteps.length : 0;
  const onIntroStep = structured && intro < introSteps.length;
  const hasPhases = !introActive && !(structured && intro === progressionStep);
  // The lesson by its id: the course orders lessons, the content module only holds their material.
  const lessonId = (onIntroStep ? lessonAt(chapter, 0, intro) : lessonAt(chapter, unit))?.id;
  const courseChapter = lessonId ? chapterOfLesson(lessonId) : undefined;
  const routeIds = courseChapter?.lessons ?? [];
  const routeIndex = lessonId ? routeIds.indexOf(lessonId) : -1;
  /** Opens a lesson of the course by its id, wherever its material is written. */
  function goLesson(id: string | undefined) {
    const l = id && lessons[id];
    if (!l) return goHome();
    setImprov(false);
    setFinale(false);
    if ("step" in l.at) openStep(l.at.step, l.at.chapter);
    else move(l.at.chapter, l.at.unit, true);
    setView("lesson");
    window.scrollTo({ top: 0 });
  }
  function mark(state: ProgressState) {
    if (!lessonId) return;
    const id = lessonId;
    // Another device may have added its own states since this lesson was opened.
    setLog((old) => record(old, id, state));
  }
  function selectPhase(i: number) {
    setPhase(i);
    // Each sub-unit brings its own example: a choice made in a Chapter 0 panel stays in its sub-unit.
    setChosen(null);
    if (workshop) {
      setExampleIndex(i);
      setTexture("original");
      setMuted([]);
      setPlan("original");
    } else if (chapter === "cadences") setExampleIndex(Math.min(i, 2));
    else if (advancedUnit) setExampleIndex(i === 0 ? 0 : 1);
    // The stages work on the short example.
    else if (exampleIndex === STUDY) setExampleIndex(0);
    setVariation("original");
  }
  const closing = hasPhases ? finalePieces(chapter, unit) : [];
  function next() {
    setImprov(false);
    if (hasPhases && phase < 3) {
      selectPhase(phase + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    if (closing.length) return setFinale(true);
    nextLesson();
  }
  const following = lessonId ? neighbour(lessonId, 1) : undefined,
    preceding = lessonId ? neighbour(lessonId, -1) : undefined;
  function nextLesson() {
    mark("completed");
    goLesson(following);
  }
  function previousLesson() {
    if (preceding) goLesson(preceding);
  }
  function previous() {
    if (hasPhases && phase > 0) {
      selectPhase(phase - 1);
      window.scrollTo({ top: 0 });
    } else previousLesson();
  }
  const labelOf = (id: string | undefined) => {
    if (!id) return null;
    const c = chapterOfLesson(id);
    return c && c !== courseChapter ? "Capítulo " + chapterNumber(c.id) + ": " + titleOf(id) : titleOf(id);
  };
  const nextLessonLabel = labelOf(following);
  const prevLessonLabel = labelOf(preceding);
  const nextLabel =
    hasPhases && phase < 3
      ? "Siguiente: " + subunitNames[phase + 1]
      : closing.length
        ? "Siguiente: Pieza final"
        : nextLessonLabel
          ? "Siguiente: " + nextLessonLabel
          : "Terminar recorrido";
  const prevLabel = hasPhases && phase > 0 ? subunitNames[phase - 1] : prevLessonLabel;
  const title = lessonId
    ? titleOf(lessonId)
    : structured && intro < introSteps.length
      ? introSteps[intro]
      : shortTitle(advancedUnit?.title ?? guide?.title ?? level.title);
  const theory =
    (advancedUnit && instruction(advancedUnit.theory)) ??
    guide?.concept ??
    inherited(study ? level.intro : readable(ex.explanation));
  const rawStepGuide = onIntroStep ? stepGuides[chapter]?.[intro] : undefined;
  const stepGuide = rawStepGuide
    ? (Object.fromEntries(
        Object.entries(rawStepGuide).map(([k, v]) => [k, localizeStep(v, tonic)]),
      ) as typeof rawStepGuide)
    : undefined;
  const block = courseChapter ? blockOf(courseChapter.block) : undefined;
  const blockLabel = block ? (block.n === 0 ? "Capítulo 0" : "Bloque " + block.n) : null;
  const completedHere = routeIds.filter(
    (id) => stateOf(log, id) === "completed" || stateOf(log, id) === "assessed",
  ).length;
  const progress = { completed: completedHere, total: routeIds.length };
  const position =
    "Lección " +
    (routeIndex + 1) +
    " de " +
    routeIds.length +
    (hasPhases ? " · " + (routeIndex + 1) + "." + (phase + 1) : "");
  const opening = (onIntroStep ? stepOpenings[chapter]?.[intro] : undefined) ?? openings[chapter]?.[unit];
  const idea = stepGuide?.explain ?? advancedUnit?.theory ?? guide?.concept ?? originalIdea(chapter, unit);
  const play = advancedUnit?.challenge ?? playFor(chapter, unit);
  const lede =
    stepGuide?.objective ??
    (study
      ? (guide?.concept ?? (advancedUnit ? courseChapter?.question : inherited(level.objective)))
      : ofExample(practiceSource.intention ?? phaseGuides[phase].objective));
  useEffect(() => {
    if (view !== "lesson") return;
    setResume({ lesson: lessonId, chapter, title, intro, unit });
    // Opening a lesson explores it. Knowing it takes practice: see the effects below.
    if (lessonId) setLog((old) => record(old, lessonId, "explored"));
  }, [view, chapter, title, intro, unit, lessonId, setResume]);
  // Practised: working in Experimentar or Aplicar, or playing a lesson that has no stages.
  useEffect(() => {
    if (view === "lesson" && lessonId && (hasPhases ? phase >= 2 : played))
      setLog((old) => record(old, lessonId, "practised"));
  }, [view, lessonId, hasPhases, phase, played]);
  // ---- Tutor: watch the lesson state, explain each change and log explorations ----
  const [listenOpen, setListenOpen] = useState(false);
  const [change, setChange] = useState<string | null>(null);
  const [tried, setTried] = useState<string[]>([]);
  const routeSignature = chapter + ":" + intro + ":" + unit;
  const snapshot: TutorSnapshot = {
    phase,
    mode,
    delta: tonic,
    plan,
    resource,
    seed,
    example: exampleIndex,
    version: key,
    skip,
    strings: strings.length,
    region: min + "-" + max,
    edits: progEdits.length,
    texture: activeTexture,
    voices: muted.map((v) => voiceLabels[v].toLowerCase()).join(" y "),
    reach,
  };
  const snapshotKey = JSON.stringify(snapshot);
  const soundingPitches = useMemo(
    () =>
      (result.material?.score.events ?? [])
        .filter((e) => e.track === "lead" && e.pitch !== undefined && !e.countIn)
        .map((e) => e.pitch!),
    [result.material],
  );
  const soundingNames = useMemo(() => {
    const m = result.material;
    return m ? chordSpellings(m.score.events, m.harmony ?? [], m.root) : new Map<number, string>();
  }, [result.material]);
  const previousSnapshot = useRef<{
    route: string;
    snap: TutorSnapshot;
    pitches: number[];
    names: Map<number, string>;
  } | null>(null);
  useEffect(() => {
    const before = previousSnapshot.current;
    previousSnapshot.current = {
      route: routeSignature,
      snap: snapshot,
      pitches: soundingPitches,
      names: soundingNames,
    };
    if (!before || before.route !== routeSignature) {
      setChange(null);
      setTried([]);
      setListenOpen(false);
      return;
    }
    const b = before.snap;
    const notes =
      b.delta === tonic && !introActive && result.material && before.pitches.length
        ? pitchDiff(before.pitches, soundingPitches, tonic, new Map([...before.names, ...soundingNames]))
        : null;
    const explained = explainChange(b, snapshot, {
      root: 0,
      planLabel: plans[plan]?.label,
      resourceLabel: resourceLabels[resource as Resource],
      exampleTitle:
        study?.title ?? advancedUnit?.examples[exampleIndex]?.title ?? level.examples[exampleIndex]?.title,
      versionTitle: ex.variants[key] && inherited(ex.variants[key].title),
      separated: !!guides,
    });
    setChange(
      !result.material
        ? (explained ? explained + " " : "") +
            "Con la configuración actual no hay digitación: mira el aviso junto al instrumento para saber por qué y cómo seguir."
        : explained
          ? explained + (notes ? " " + notes : "")
          : null,
    );
    const ids: string[] = [];
    if (b.mode !== mode) ids.push("variation:" + mode);
    if (b.delta !== tonic) ids.push("transpose:" + tonic);
    if (b.plan !== plan && plan !== "original") ids.push("plan:" + plan);
    if (b.resource !== resource && plan !== "original") ids.push("resource:" + resource);
    if (b.seed !== seed) ids.push("seed");
    if (b.example !== exampleIndex) ids.push("example:" + exampleIndex);
    if (b.version !== key) ids.push("version:" + key);
    if (b.skip !== skip) ids.push("skip:" + skip);
    if (b.strings !== strings.length) ids.push("strings");
    if (b.region !== snapshot.region) ids.push("region");
    if (b.edits !== progEdits.length) ids.push("edits");
    if (b.texture !== activeTexture) ids.push("texture:" + activeTexture);
    if (b.voices !== snapshot.voices && muted.includes("melody")) ids.push("mute:melody");
    if (ids.length) setTried((old) => [...new Set([...old, ...ids])]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshotKey, routeSignature]);
  function remember(id: string) {
    setTried((old) => (old.includes(id) ? old : [...old, id]));
  }
  function applySuggestion(s: Suggestion) {
    const a = s.action;
    if (a.type === "variation") {
      setVariation(a.mode);
      setTexture("original");
      setMuted([]);
      setAuto(false);
    } else if (a.type === "texture") {
      setTexture(a.texture as TextureId);
      setMuted([]);
      setAuto(false);
    } else if (a.type === "mute") {
      setMuted([a.voice as VoiceRole]);
    } else if (a.type === "transpose") setTonic(a.delta);
    else if (a.type === "plan") {
      setPlan(a.plan);
      setResource(a.resource as Resource);
      setSeed(0);
    } else if (a.type === "resource") setResource(a.resource as Resource);
    else if (a.type === "seed") setSeed((n) => n + 1);
    else if (a.type === "phase") selectPhase(a.phase);
    else if (a.type === "skip") setSkip(a.value);
    else if (a.type === "example") {
      if (workshop) selectPhase(a.index);
      else setExampleIndex(a.index);
      setVariantKey("");
      setReplay((n) => n + 1);
    } else if (a.type === "version") {
      setVariantKey(a.key);
      setPlan("original");
      setReplay((n) => n + 1);
    } else if (a.type === "listen") {
      setListenOpen(true);
      remember("listen");
    } else if (a.type === "demo") {
      setAuto(true);
      setPlayed(true);
      setReplay((n) => n + 1);
      remember("demo");
    } else if (a.type === "playground") {
      remember("playground");
      if (result.material) onLab({ ...result.material, lesson: lessonContext() });
      else onLab();
    }
  }
  function applyFix(f: Fix) {
    if (f.change.reach !== undefined) setReach(f.change.reach);
    if (f.change.skip !== undefined) setSkip(f.change.skip);
    if (f.change.strings) setStrings(f.change.strings);
    if (f.change.register) setRegister(f.change.register);
  }
  function openChapter(c: string) {
    if (c !== chapter || view !== "lesson") move(c);
    setView("lesson");
    window.scrollTo({ top: 0 });
  }
  function goHome() {
    setView("home");
    window.scrollTo({ top: 0 });
  }
  const colorInfo = useMemo(() => {
    const resource = colorResources.find(([id]) => id === color)!;
    if (color === "none") return null;
    const played =
      activeTexture !== "original"
        ? extendExample(practiceSource)
        : effectivePlan !== "original"
          ? practiceSource
          : editChords(mode === "original" ? source : applyVariant(source, mode, seed), progEdits);
    return { added: addColor(played, color).added, about: resource[2], concept: resource[3] };
  }, [color, activeTexture, practiceSource, effectivePlan, mode, source, seed, progEdits]);
  // Every hook runs before this point: the index and the lessons share the component.
  if (view === "home")
    return (
      <CourseHome
        log={log}
        resume={resume}
        onOpen={goLesson}
        onResume={() => {
          setView("lesson");
          window.scrollTo({ top: 0 });
        }}
        onPlayground={() => onLab()}
      />
    );
  const lesson = lessonId ? lessons[lessonId] : undefined;
  const lessonCard = lessonId && (
    <LessonCard
      id={lessonId}
      reuses={opening?.have}
      adds={opening?.add}
      apply={opening?.first}
      write={instruction}
      log={log}
      onOpen={goLesson}
      delta={offsetTo(tonic, home)}
    />
  );
  // Chapter 0: the panels with choices to hear stay by the neck; the ones that explain go to the right.
  const welcomeHasChoices = unit === 2 || unit === 3;
  const welcome = chapter === "welcome" && (
    <WelcomePanel
      lesson={unit}
      tonic={tonic}
      log={log}
      onOpen={goLesson}
      chosen={chosenExample?.title}
      onChoose={(example) => {
        setChosen({ place: chosenPlace, example });
        // Chosen means heard: it plays at once, and the transport stops or repeats it.
        setAuto(true);
        setPlayed(true);
        setReplay((n) => n + 1);
      }}
    />
  );
  const welcomeChoices = welcomeHasChoices && welcome;
  const welcomeExplain = !welcomeHasChoices && welcome;
  // Where the chords go: the degrees by fifths, for the lessons about harmonic movement.
  const showDegrees =
    !!lesson &&
    !setup &&
    lesson.principles.some(
      (p) => p === "quintas" || p === "semitonos" || p === "transformo" || p === "modulaciones",
    );
  // The four stages are the sub-units of the lesson: each one is an example and one task.
  const subunitTitle = (i: number) =>
    workshop && advancedUnit?.examples[i] ? ofExample(advancedUnit.examples[i].title) : phaseGuides[i].title;
  const subunits = hasPhases && (
    <nav className="subunits" aria-label="Subunidades de la lección">
      <ol>
        {phases.map((p, i) => (
          <li key={p}>
            <button
              className={(phase === i ? "current" : "") + (i < phase ? " passed" : "")}
              aria-current={phase === i ? "step" : undefined}
              aria-pressed={phase === i}
              title={subunitTitle(i)}
              onClick={() => selectPhase(i)}
            >
              <span className="phase-num" aria-hidden="true">
                {i < phase ? "✓" : i + 1}
              </span>
              <span>{subunitNames[i]}</span>
            </button>
          </li>
        ))}
        {closing.length > 0 && (
          <li>
            <button className="finale" onClick={() => setFinale(true)}>
              <span className="phase-num" aria-hidden="true">
                ♪
              </span>
              <span>Pieza final</span>
            </button>
          </li>
        )}
      </ol>
      <p className="subunit-task">
        <strong>
          {routeIndex + 1}.{phase + 1} · {subunitTitle(phase)}
        </strong>{" "}
        {phaseGuides[phase].objective}
      </p>
    </nav>
  );
  // What the narrator reads: the lesson when it opens, and each sub-unit with its example and task.
  const say = (s?: string) => (s ? speakable(instruction(markNotes(s))) : "");
  const sayExample = (s?: string) => (s ? speakable(ofExample(markNotes(s))) : "");
  const stageExample = workshop ? advancedUnit?.examples[phase] : undefined;
  const narration = [
    title + ".",
    !hasPhases || phase === 0 ? say(opening?.have) : "",
    !hasPhases || phase === 0 ? say(opening?.add) : "",
    !hasPhases || phase === 0 ? say(opening?.change) : "",
    onIntroStep
      ? speakable(stepGuide?.explain ?? "")
      : phase === 0
        ? say(advancedUnit?.theory ?? guide?.concept)
        : "",
    hasPhases ? "Subunidad " + (phase + 1) + ": " + subunitNames[phase] + "." : "",
    hasPhases ? (stageExample ? sayExample(stageExample.title) + "." : "") : "",
    hasPhases ? speakable(phaseGuides[phase].objective) : "",
    stageExample ? sayExample(stageExample.intention) : "",
    hasPhases && phase === 3 ? say(advancedUnit?.challenge) : "",
  ];
  const mine =
    chapter === "repertoire"
      ? groupPieces(readLibrary().filter((m) => m.source === "import" && !m.parentId))
      : [];
  const routeItem = (label: string, i: number, current: boolean, isDone: boolean, onClick: () => void) => (
    <li key={i + ":" + label}>
      <button
        className={"route-item" + (current ? " current" : "") + (isDone ? " done" : "")}
        aria-current={current ? "step" : undefined}
        onClick={onClick}
      >
        <span className="route-mark" aria-hidden="true">
          {isDone ? "✓" : i + 1}
        </span>
        <span className="route-label">{label}</span>
        {isDone && <span className="sr-only"> (practicado)</span>}
      </button>
    </li>
  );
  // The same order is available at the top, without going through the stages.
  const lessonSteps = (
    <nav className="lesson-steps" aria-label="Lección anterior y siguiente">
      <button
        disabled={!prevLessonLabel}
        title={prevLessonLabel ?? "Es la primera lección"}
        onClick={previousLesson}
      >
        <span aria-hidden="true">←</span> Anterior
      </button>
      <span>
        {routeIndex + 1} / {routeIds.length}
      </span>
      <button
        disabled={!nextLessonLabel}
        title={nextLessonLabel ?? "Es la última lección"}
        onClick={nextLesson}
      >
        Siguiente <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
  const lessonNav = (
    <>
      <nav className="lesson-nav" aria-label="Avanzar en la lección">
        {prevLabel ? (
          <button className="ghost nav-prev" onClick={previous} aria-label={"Anterior: " + prevLabel}>
            <span aria-hidden="true">←</span> <span className="nav-label">{prevLabel}</span>
          </button>
        ) : (
          <span />
        )}
        <button className="nav-improv" onClick={() => setImprov(true)}>
          Improvisar con esto
        </button>
        <button className="primary cta" onClick={next}>
          {nextLabel.startsWith("Siguiente: ") ? (
            <>
              <span className="nav-next-word">Siguiente: </span>
              {nextLabel.slice("Siguiente: ".length)}
            </>
          ) : (
            nextLabel
          )}{" "}
          <span aria-hidden="true">→</span>
        </button>
      </nav>
    </>
  );
  const settings = (
    <details className="region-settings instrument-settings">
      <summary>Configuración instrumental</summary>
      <label>
        <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} /> Exigir salto de
        cuerda en dobles notas
      </label>
      <label>
        Extensión máxima de la mano{" "}
        <select value={reach} onChange={(e) => setReach(+e.target.value as Reach)}>
          {([3, 4, 5] as Reach[]).map((r) => (
            <option key={r} value={r}>
              {reachLabels[r]}
            </option>
          ))}
        </select>
      </label>
      <p className="meta">
        Siempre se busca primero la posición compacta; solo se abre la mano si hace falta y se indica.
      </p>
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
    </details>
  );
  function changeSetup({ ground: g, zone: z, delta: d, ...rest }: Partial<Setup>) {
    if (g !== undefined) setGround(g);
    if (z !== undefined) setZone(z);
    if (d !== undefined) setTonic(pc(groundOf(ground).root + d));
    if (Object.keys(rest).length) setLayerOverride((old) => ({ ...old, ...rest }));
  }
  const regionBar = setup ? (
    <LayerBar
      setup={setup}
      thread={exercise!.kind === "thread" && !improv}
      onChange={(change) => {
        changeSetup(change);
        // Hear the difference at once, as when choosing another example.
        setAuto(true);
        setReplay((n) => n + 1);
      }}
    />
  ) : (
    <RegionBar
      min={min}
      max={max}
      onChange={(a, b) => {
        setMin(a);
        setMax(b);
      }}
      strings={strings}
      onStrings={setStrings}
      root={tonic}
      onRoot={setTonic}
      tool={
        !introActive &&
        !foundationOpen && (
          <label>
            <span title="Añade cromatismos o disminuidos de paso a este ejercicio">Añadir</span>{" "}
            <select
              className="color-select"
              aria-label="Añadir color"
              value={color}
              onChange={(e) => setColor(e.target.value as ColorResource)}
            >
              {colorResources.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )
      }
    >
      {colorInfo && !introActive && !foundationOpen && (
        <p className="color-note" role="status">
          {colorInfo.added
            ? colorInfo.about +
              " " +
              (color === "dim"
                ? colorInfo.added === 1
                  ? "Hay un acorde añadido."
                  : "Hay " + colorInfo.added + " acordes añadidos."
                : colorInfo.added === 1
                  ? "Hay una nota añadida."
                  : "Hay " + colorInfo.added + " notas añadidas.")
            : "En este ejemplo no hay sitio para este recurso: las notas son muy cortas o los acordes no cambian. Prueba otro."}{" "}
          <button
            className="link"
            onClick={() => openReference({ tab: "concepts", concept: colorInfo.concept, root: tonic })}
          >
            Cómo funciona
          </button>
        </p>
      )}
      {adjusted && !introActive && !foundationOpen && (
        <div className="region-adjustment">
          <p>
            {leaving.length > 0
              ? "La mano trabaja en " +
                min +
                "–" +
                max +
                ". " +
                (leaving.length === 1 ? "Una nota no cabe" : leaving.length + " notas no caben") +
                " ahí y se toca" +
                (leaving.length === 1 ? "" : "n") +
                " en " +
                (leavingFrets.length === 1 ? "el traste " : "los trastes ") +
                leavingFrets.join(", ") +
                "."
              : "Toda la frase cabe en " + min + "–" + max + "."}
            {result.material?.registerShift
              ? " Suena " +
                Math.abs(result.material.registerShift / 12) +
                (result.material.registerShift > 0 ? " octava más arriba" : " octava más abajo") +
                " de lo escrito."
              : ""}
          </p>
          {leaving.length > 0 && (
            <button
              onClick={() => {
                setMin(actualMin);
                setMax(actualMax);
              }}
            >
              Ampliar a {actualMin}–{actualMax}
            </button>
          )}
        </div>
      )}
    </RegionBar>
  );
  // The original title and theory name the concepts; transposing them does not change the words.
  const moreAbout = (
    <MoreAbout
      text={[
        chapterLabels[chapter],
        title,
        practiceSource.title,
        practiceSource.intention,
        theory,
        stepGuide?.explain,
        advancedUnit?.question,
        advancedUnit?.answer,
        guide?.concept,
      ].join(". ")}
      root={tonic}
      harmony={introActive ? [] : (result.material?.harmony ?? [])}
      here={{ chapter, unit }}
    />
  );
  const keyName = noteName(tonic);
  const foundationLabel: Record<string, string> = {
    scale: "sus grados",
    intervals: "su armonización por intervalos",
    triads: "su armonización en tríadas",
    sevenths: "su armonización en tétradas",
    arpeggios: "los arpegios de cada grado",
  };
  const workshopSeeing = (kind: string) => [
    "El taller muestra la escala de " + keyName + " y " + (foundationLabel[kind] ?? "sus grados") + ".",
    "Elige un grado para escucharlo y verlo aislado; el botón principal reproduce el recorrido completo.",
  ];
  const realizedSummary = (() => {
    const score = result.material?.score;
    if (!score) return undefined;
    const frets = score.events
      .filter((e) => e.track === "lead" && e.fret !== undefined && !e.countIn)
      .map((e) => e.fret!);
    return {
      voices: activeTexture !== "original" ? presentVoices.length : undefined,
      bars: Math.ceil(score.durationTicks / (480 * score.beatsPerBar)),
      frets: frets.length ? ([Math.min(...frets), Math.max(...frets)] as [number, number]) : undefined,
    };
  })();
  let tutorSeeing: string[];
  if (introActive && intro === 0)
    tutorSeeing =
      chapter === "thirds"
        ? [
            "Tres tarjetas, una por intervalo, todas desde " + keyName + ".",
            "La barra cuenta los 12 semitonos de la octava: la parte iluminada es el intervalo; el resto, su inversión.",
            "Debajo puedes abrir el instrumento para oírlo y verlo en el mástil.",
          ]
        : [
            "Cuatro columnas con la misma fundamental, " + keyName + ", y distinta cualidad.",
            "Las notas se apilan de grave (abajo) a aguda (arriba); el número es el grado respecto de la fundamental.",
            "Compara columna a columna: ¿qué grado cambió?",
          ];
  else if (introActive) tutorSeeing = workshopSeeing(foundationKind);
  else if (foundationOpen) tutorSeeing = workshopSeeing(structured ? chapter : "scale");
  else {
    let shown = practiceSource;
    try {
      if (effectivePlan === "original")
        shown = editChords(mode === "original" ? source : applyVariant(source, mode, seed), progEdits);
    } catch {
      shown = practiceSource;
    }
    const textureLine =
      activeTexture === "original" || !presentVoices.length
        ? []
        : [
            "Textura «" +
              textureLabels[activeTexture] +
              "»: " +
              presentVoices.map((v) => voiceLabels[v].toLowerCase()).join(", ") +
              "." +
              (presentVoices.some((v) => v === "bass" || v === "inner")
                ? " En la partitura la melodía lleva la plica hacia arriba y el acompañamiento hacia abajo."
                : ""),
          ];
    tutorSeeing = [
      ...describeMaterial(activeTexture === "original" ? shown : practiceSource, delta, realizedSummary),
      ...textureLine,
      ...(result.material?.fingering
        ? describeFingering(result.material.fingering, result.material.score.beatsPerBar)
        : []),
      "En el mástil y en la franja de compases, el color y la etiqueta indican la función de cada nota: fundamental, nota guía, tensión, nota de paso u objetivo.",
    ];
  }
  const onExample = !introActive && !foundationOpen;
  function open(index: number, take: Take) {
    if (!study) return;
    setReading(index < 0 ? null : { study: study.title, index, take });
    setPlan("original");
    setVariation("original");
    setTexture("original");
    setMuted([]);
    setAuto(true);
    setReplay((n) => n + 1);
  }
  const practising = onExample && focus === "practice";
  // On a phone the task folds so that the neck stays near the top.
  const narrow = isNarrow(760);
  const studyGuide = study && passages && (
    <StudyGuide
      passages={passages}
      active={opened?.index ?? -1}
      take={opened?.take ?? "study"}
      fold={practising && narrow}
      write={ofExample}
      onPassage={(index) => open(index, "study")}
      onTake={(take) => open(opened?.index ?? 0, take)}
    />
  );
  const tutorTask = study ? (
    passage ? null : (
      <p className="piece-note">{ofExample(study.intention)}</p>
    )
  ) : (
    <>
      {stepGuide ? (
        <p>{stepGuide.practice}</p>
      ) : effectivePlan !== "original" ? null : layerLesson ? (
        <p>{layerLesson.tasks[phase]}</p>
      ) : phase === 3 ? (
        <p>{instruction(workshop || !advancedUnit ? play : advancedUnit.application)}</p>
      ) : guide ? (
        <p>{guide.tasks[phase]}</p>
      ) : phase === 2 ? (
        <p>{stopFor(unit)}</p>
      ) : phase === 1 && workshop ? (
        <>
          <p>{instruction(advancedUnit!.question!)}</p>
          <details className="task-answer" key={chapter + ":" + unit}>
            <summary>Ya lo he pensado</summary>
            <p>{instruction(advancedUnit!.answer!)}</p>
          </details>
        </>
      ) : phase === 1 && advancedUnit ? (
        <p>{instruction(advancedUnit.practice)}</p>
      ) : phase === 1 && keys.length > 1 ? (
        <p>Esta es otra versión de la misma idea. Toca la anterior y esta, y di qué nota ha cambiado.</p>
      ) : (
        opening?.first && <p>{instruction(opening.first)}</p>
      )}
      {phase === 1 && !advancedUnit && !guide && !study && ex.caution && <p>{inherited(ex.caution)}</p>}
    </>
  );
  const tutorDoNow =
    introActive && stepGuide ? (
      <>
        <p>{stepGuide.listen}</p>
        <p>{stepGuide.practice}</p>
        <p className="muted">Después: {stepGuide.next}</p>
      </>
    ) : (
      <>
        {tutorTask}
        {studyGuide}
        {!foundationOpen && (
          <>
            <div className="controls demo-controls">
              <button
                className="primary"
                onClick={() => {
                  setAuto(true);
                  setPlayed(true);
                  setReplay((n) => n + 1);
                  remember("demo");
                }}
              >
                <span aria-hidden="true">▶</span> Demostrar
              </button>
              <button
                onClick={() => {
                  setAuto(false);
                  setPlayed(false);
                }}
              >
                Modo práctica
              </button>
            </div>
            <p className="muted">
              {played
                ? "Escúchala otra vez si quieres. Después te toca a ti, más despacio."
                : "Mira y escucha una vuelta. Después toca a tu ritmo."}{" "}
              Selecciona un compás para repetirlo en bucle.
            </p>
            <label className="check">
              <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Reproducir
              al cambiar de ejemplo
            </label>
          </>
        )}
      </>
    );
  const changes = [
    activeTexture !== "original" && "Textura: " + textureLabels[activeTexture],
    variation !== "original" && "Variante: " + (modes.find(([id]) => id === variation)?.[1] ?? variation),
    effectivePlan !== "original" && "Progresión: " + (plans[plan]?.label ?? plan),
    muted.length > 0 && "Voces en silencio: " + muted.map((v) => voiceLabels[v].toLowerCase()).join(", "),
  ].filter((x): x is string => !!x);
  const tutorQuestion = introActive
    ? stepQuestions[chapter]?.[intro] && localizeStep(stepQuestions[chapter][intro], tonic)
    : advancedUnit?.question && !study
      ? instruction(advancedUnit.question)
      : (guide?.check ?? "¿Dónde descansa la frase? ¿Qué acorde suena en ese momento?");
  const tutorExplanation =
    introActive || foundationOpen ? undefined : (
      <>
        {advancedUnit?.answer && !study && (
          <p>
            <strong>{instruction(advancedUnit.answer)}</strong>
          </p>
        )}
        <p>{theory}</p>
        {!workshop && !study && practiceSource.intention && <p>{ofExample(practiceSource.intention)}</p>}
        {resource === "designed" && effectivePlan !== "original" && tonic !== 0 && (
          <p className="hint">
            Las notas nombradas en la explicación corresponden al modelo en Do; el diagrama y la
            interpretación muestran la tonalidad transportada.
          </p>
        )}
      </>
    );
  const exampleCount = advancedUnit ? advancedUnit.examples.length : !guides ? level.examples.length : 1;
  const tutorSuggestions =
    foundationOpen || setup
      ? []
      : suggestFor({
          chapter,
          phase,
          introStep: introActive ? intro : undefined,
          mode,
          plan,
          resource,
          delta: tonic,
          root: 0,
          skip,
          examples: hasPhases && !songStage ? exampleCount : 1,
          example: exampleIndex,
          variantsAvailable: effectivePlan === "original" && hasPhases,
          texture: activeTexture,
          texturesAvailable,
          separable: !!guides && hasPhases,
          versions:
            !study && !advancedUnit && !guides && hasPhases && phase !== 3
              ? keys.map((k) => ({ key: k, title: inherited(ex.variants[k].title) }))
              : undefined,
          version: key,
          firstCadence: { id: cadenceStudies[0].id, label: cadenceStudies[0].label },
          tried,
        });
  const tutorExamples =
    !introActive &&
    !foundationOpen &&
    ((advancedUnit && !songStage) ||
      offered ||
      (!advancedUnit && !guides && phase !== 3) ||
      (phase === 3 && chapter !== "cadences")) ? (
      <section>
        <h3>Otros ejemplos</h3>
        {advancedUnit && !songStage && (
          <div className="example-list" role="group" aria-label="Ejemplos">
            {advancedUnit.examples.map((e, i) => (
              <button
                key={e.title}
                className={exampleIndex === i ? "selected" : ""}
                aria-pressed={exampleIndex === i}
                onClick={() => {
                  setExampleIndex(i);
                  if (workshop) selectPhase(i);
                  else setPhase(0);
                  setPlan("original");
                  setAuto(true);
                  setReplay((n) => n + 1);
                }}
              >
                {localStudy(e.title, offsetTo(tonic, e.root))}
              </button>
            ))}
          </div>
        )}
        {offered && (
          <div className="example-list" role="group" aria-label="Extensión del ejemplo">
            {(
              [
                // The workshops already list their short examples above.
                ...(advancedUnit ? [] : [[0, "Ejemplo breve"] as const]),
                [STUDY, "Pieza final · " + localStudy(offered.title, offsetTo(tonic, offered.root))],
              ] as const
            ).map(([index, label]) => {
              const selected = (index === STUDY) === (exampleIndex === STUDY);
              return (
                <button
                  key={index}
                  className={selected ? "selected" : ""}
                  aria-pressed={selected}
                  onClick={() => {
                    setExampleIndex(index);
                    // In a workshop the study gathers the four stages.
                    setPhase(workshop ? 3 : 0);
                    setTexture("original");
                    setMuted([]);
                    setVariation("original");
                    setPlan("original");
                    setAuto(true);
                    setReplay((n) => n + 1);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
        {!study && !advancedUnit && !guides && phase !== 3 && (
          <div className="stack">
            <label>
              Ejemplo
              <select
                value={exampleIndex}
                onChange={(e) => {
                  setExampleIndex(+e.target.value);
                  setVariantKey("");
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
            </label>
            <label>
              Versión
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
                    {inherited(ex.variants[k].title)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {songStage && (
          <label className="stack">
            Canción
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
          </label>
        )}
      </section>
    ) : null;
  if (finale && closing.length)
    return (
      <div className="lesson-view">
        <header className="improv-head">
          <button className="ghost" onClick={() => setFinale(false)}>
            <span aria-hidden="true">←</span> Volver a la lección
          </button>
          <h1>
            <small>Pieza final</small> {title}
          </h1>
          {lessonSteps}
        </header>
        <Karaoke
          key={routeSignature}
          pieces={closing}
          min={userMin}
          max={userMax}
          strings={userStrings}
          tonic={tonic}
          onTonic={setTonic}
          onNext={nextLesson}
          nextLabel={nextLessonLabel ? "Siguiente: " + nextLessonLabel : "Terminar recorrido"}
        />
      </div>
    );
  if (improv)
    return (
      <div className="lesson-view">
        <header className="improv-head">
          <button className="ghost" onClick={() => setImprov(false)}>
            <span aria-hidden="true">←</span> Volver a la lección
          </button>
          <h1>
            <small>Improvisación</small> {title}
          </h1>
          {lessonSteps}
        </header>
        <Improvisation
          chapter={chapter}
          lesson={shown ?? undefined}
          bar={setup && <LayerBar setup={setup} onChange={changeSetup} />}
          challenge={instruction(play)}
          tonic={tonic}
          onTonic={setTonic}
          min={min}
          max={max}
          onRegion={(a, b) => {
            setMin(a);
            setMax(b);
          }}
          strings={strings}
          onStrings={setStrings}
        />
      </div>
    );
  return (
    <div className="lesson-view">
      <nav className="breadcrumb" aria-label="Ruta">
        <ol>
          <li>
            <button className="link" onClick={goHome}>
              Aprender
            </button>
          </li>
          {block && <li>{blockLabel}</li>}
          <li aria-current="page">{courseChapter?.title ?? chapterLabels[chapter]}</li>
        </ol>
      </nav>
      <header className="lesson-head">
        <div>
          <p className="eyebrow">
            {block && block.n > 0 ? block.title + " · " : ""}
            {position}
          </p>
          <h1>{title}</h1>
          {lede && <p className="lede">{lede}</p>}
        </div>
        <div className="lesson-actions">
          <Narrator parts={narration} signature={(lessonId ?? chapter + unit) + ":" + intro + ":" + phase} />
          {lessonSteps}
          {lessonTools[units[unit]] && (
            <button
              onClick={() => {
                const target = lessonTools[units[unit]];
                if (target.tool) {
                  requestTool(target.tool);
                  onLab();
                } else {
                  // The circle opens on what the lesson is about: modes, or progressions walking home.
                  if (target.map === "circle")
                    try {
                      localStorage.setItem(
                        "fretlab.pref.maps.circle",
                        JSON.stringify(
                          units[unit] === "Del modo más claro al más oscuro" ? "modes" : "progressions",
                        ),
                      );
                    } catch {}
                  openReference({ tab: "maps", view: target.map, root: tonic });
                }
              }}
            >
              {lessonTools[units[unit]].label} <span aria-hidden="true">→</span>
            </button>
          )}
          <button onClick={() => onLab()}>
            Explorar en Playground <span aria-hidden="true">→</span>
          </button>
        </div>
      </header>
      <Workbench
        className="lesson-workbench"
        leftLabel="recorrido"
        rightLabel="explicación"
        storageKey="fretlab.lesson.columns"
        defaultSizes={[250, 340]}
        maxRatio={0.27}
        left={
          <>
            <nav className="route" aria-label="Recorrido del capítulo">
              <p className="eyebrow">Capítulo {courseChapter ? chapterNumber(courseChapter.id) : ""}</p>
              <h2>{courseChapter?.title ?? chapterLabels[chapter]}</h2>
              {courseChapter && <p className="muted route-question">{courseChapter.question}</p>}
              <div className="route-progress">
                <span
                  className="progress"
                  role="img"
                  aria-label={"Progreso: " + progress.completed + " de " + progress.total}
                >
                  <span
                    className="progress-fill"
                    style={{
                      width: Math.round((progress.completed / Math.max(1, progress.total)) * 100) + "%",
                    }}
                  />
                </span>
                <small>
                  {progress.completed} de {progress.total} completadas
                </small>
              </div>
              {routeIds.length > 8 && (
                <input
                  className="course-search route-filter"
                  type="search"
                  aria-label="Filtrar lecciones"
                  placeholder="Filtrar lecciones…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              )}
              <ol className="route-list">
                {routeIds.map(
                  (id, i) =>
                    titleOf(id).toLowerCase().includes(query.toLowerCase()) && [
                      routeItem(
                        titleOf(id),
                        i,
                        id === lessonId,
                        stateOf(log, id) === "completed" || stateOf(log, id) === "assessed",
                        () => goLesson(id),
                      ),
                      id === lessonId && hasPhases && (
                        <li key={id + ":subunits"} className="route-subunits">
                          <ol>
                            {phases.map((p, k) => (
                              <li key={p}>
                                <button
                                  className={"route-subunit" + (phase === k ? " current" : "")}
                                  aria-current={phase === k ? "step" : undefined}
                                  onClick={() => selectPhase(k)}
                                >
                                  <span aria-hidden="true">
                                    {i + 1}.{k + 1}
                                  </span>{" "}
                                  {subunitNames[k]} · {subunitTitle(k)}
                                </button>
                              </li>
                            ))}
                          </ol>
                        </li>
                      ),
                    ],
                )}
              </ol>
              {courseChapter?.revisits && (
                <>
                  <h3>Volver con lo nuevo</h3>
                  <ol className="route-list">
                    {courseChapter.revisits.map((r, j) =>
                      routeItem(
                        titleOf(r.lesson) + " · " + r.purpose,
                        routeIds.length + j,
                        false,
                        false,
                        () => goLesson(r.lesson),
                      ),
                    )}
                  </ol>
                </>
              )}
              {chapter === "repertoire" && (
                // Your own pieces join the songs of the course: what you imported in your library.
                <section className="route-library" aria-label="De tu biblioteca">
                  <h3>De tu biblioteca</h3>
                  {mine.length ? (
                    <ol className="route-list" start={units.length + 1}>
                      {mine.map((p, j) =>
                        routeItem(p.title, units.length + j, false, false, () => onJam(mainTrack(p))),
                      )}
                    </ol>
                  ) : (
                    <p className="muted">
                      Importa tus Guitar Pro en Mi biblioteca y aparecerán aquí, junto a las canciones del
                      curso.
                    </p>
                  )}
                </section>
              )}
              <button className="link back-home" onClick={goHome}>
                <span aria-hidden="true">←</span> Ver todo el temario
              </button>
            </nav>
            {!setup && settings}
          </>
        }
        center={
          <>
            {introActive ? (
              <section className="lesson-card" aria-label="Contenido del paso">
                <p className="lesson-text">
                  {stepGuide?.explain ?? "Escucha y busca cada sonido dentro de la escala."}
                </p>
                {intro === 0 ? (
                  <>
                    <ConceptDiagram kind={chapter as "thirds" | "triads" | "sevenths"} root={tonic} />
                    <details
                      className="region-settings listen-toggle"
                      open={listenOpen}
                      onToggle={(e) => {
                        const open = (e.currentTarget as HTMLDetailsElement).open;
                        setListenOpen(open);
                        if (open) remember("listen");
                      }}
                    >
                      <summary>Escuchar y ver en el instrumento</summary>
                      {regionBar}
                      {result.material && <Instrument key={result.material.id} material={result.material} />}
                    </details>
                  </>
                ) : (
                  <>
                    {regionBar}
                    <ScaleFoundations
                      key={chapter + ":" + intro}
                      tonic={tonic}
                      onTonic={setTonic}
                      initialKind={foundationKind}
                      fixedKind={foundationKind}
                      initialVoices={chapter === "triads" ? 3 : 4}
                      onSave={onSave}
                      onJam={onJam}
                      externalRegion={{ min, max, register, strings, skip }}
                    />
                  </>
                )}
                {moreAbout}
                {lessonNav}
              </section>
            ) : foundationOpen ? (
              <section className="lesson-card" aria-label="Fundamentos de la lección">
                <div className="example-head">
                  <div>
                    <p className="eyebrow">Repaso</p>
                    <h2>Fundamentos de esta lección</h2>
                  </div>
                  <button onClick={() => setFoundationOpen(false)}>
                    <span aria-hidden="true">←</span> Volver al ejemplo
                  </button>
                </div>
                {regionBar}
                <ScaleFoundations
                  key={chapter}
                  tonic={tonic}
                  onTonic={setTonic}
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
              </section>
            ) : (
              <section className="lesson-card" aria-label="Ejemplo musical">
                <div className="lesson-bar">
                  <div className="focus-switch" role="group" aria-label="Vista de la lección">
                    {focusViews.map(([id, label, help]) => (
                      <button key={id} title={help} aria-pressed={focus === id} onClick={() => setFocus(id)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="example-head">
                  <div>
                    {!practising && (
                      <p className="eyebrow">{phase === 3 && hasPhases ? "Aplicación" : "Escucha y toca"}</p>
                    )}
                    <h2>{ofExample(practiceSource.title)}</h2>
                    {result.material && (
                      <p className="meta">
                        <span className="pill">
                          {Math.ceil(
                            result.material.score.durationTicks / (480 * result.material.score.beatsPerBar),
                          )}{" "}
                          compases
                        </span>
                        <span className="pill">
                          Trastes {min}–{max}
                          {leaving.length > 0
                            ? " · " + leaving.length + (leaving.length === 1 ? " nota fuera" : " notas fuera")
                            : ""}
                        </span>
                        <span className="pill">Tonalidad {spellIn(tonic, tonic)}</span>
                        {result.material.fingering && result.material.fingering.span > 3 ? (
                          <span
                            className="pill pill-warn"
                            title="La mano abre más de un dedo por traste en algún momento"
                          >
                            Postura extendida · {result.material.fingering.span + 1} trastes
                          </span>
                        ) : (
                          <span className="pill">Postura compacta</span>
                        )}
                      </p>
                    )}
                  </div>
                  {!practising && !setup && (
                    <button onClick={() => setFoundationOpen(true)}>Repasar fundamentos</button>
                  )}
                  {result.material?.fingering?.adapted && (
                    <p className="meta revoice-note" role="status">
                      En esta tonalidad y región, algún bend o ligado no cabe en la mano. Esas notas se pulsan
                      y la melodía se conserva.
                    </p>
                  )}
                  {result.material?.fingering?.revoiced.length ? (
                    <p className="meta revoice-note" role="status">
                      Algunos acordes se tocan en otra disposición que la escrita para que quepan en la mano o
                      en la región elegida: {result.material.fingering.revoiced.join(" ")}
                    </p>
                  ) : null}
                </div>
                {preferred && !setup && (
                  <p className="hint">
                    {preferred === routeStrings
                      ? preferred.length === 1
                        ? "Este ejemplo recorre la tercera cuerda. La selección general se conserva."
                        : "Formas sobre las cuerdas 3, 2 y 1. La selección general se conserva."
                      : "Ruta adaptada a tus cuerdas. Para la digitación del estudio, habilita " +
                        preferred.join(", ") +
                        "."}
                  </p>
                )}
                {welcomeChoices}
                {practising && (
                  <div className="practice-brief">
                    {!(narrow && passage) && tutorExamples}
                    {changes.length > 0 && (
                      <p className="practice-changes" role="status">
                        {changes.join(" · ")}{" "}
                        <button className="link" onClick={() => setFocus("analysis")}>
                          Cambiar en Analizar
                        </button>
                      </p>
                    )}
                  </div>
                )}
                {!practising && texturesAvailable && (
                  <TextureControls
                    texture={texture}
                    onTexture={(t) => {
                      setTexture(t);
                      setMuted([]);
                      setAuto(false);
                    }}
                    custom={customTexture}
                    onCustom={setCustomTexture}
                    voices={presentVoices}
                    muted={muted}
                    onMuted={setMuted}
                    report={result.report}
                  />
                )}
                {regionBar}
                {subunits}
                {result.material ? (
                  <Instrument
                    key={shown!.id + ":" + auto + ":" + replay}
                    material={shown!}
                    compact
                    demonstrate
                    autoPlay={auto}
                    workshop={hasPhases && !songStage && !passage}
                    repeat={!!passage}
                    panelKey={"guided." + chapter}
                    focus={focus}
                    circle={circleChapters.includes(chapter)}
                  />
                ) : (
                  <FingeringProblem
                    diagnosis={"diagnosis" in result ? result.diagnosis : undefined}
                    fallback={result.error}
                    onFix={applyFix}
                  />
                )}
                {!practising && (
                  <>
                    {(chapter === "phrasing" ||
                      chapter === "development" ||
                      chapter === "solos" ||
                      chapter === "pent") && <RhythmDiagram example={practiceSource} />}
                    {chapter === "modes" && <ScaleComparison root={tonic} />}
                    {(chapter === "voice" ||
                      chapter === "harmony" ||
                      chapter === "timing" ||
                      chapter === "cadences" ||
                      chapter === "interchange" ||
                      chapter === "chromatic" ||
                      chapter === "sevenths" ||
                      effectivePlan !== "original") && (
                      <ResolutionDiagram
                        key={practiceSource.title + ":" + JSON.stringify(progEdits)}
                        tonic={tonic}
                        harmony={practiceSource.chords.map((h) => ({ ...h, root: pc(h.root + delta) }))}
                      />
                    )}
                    {showDegrees && (
                      <details className="region-settings degree-toggle">
                        <summary>Grados por quintas y por terceras</summary>
                        <DegreeMap tonic={tonic} onTonic={setTonic} />
                      </details>
                    )}
                    {!setup && (
                      <div className="change-example">
                        <h3>Cambia el ejemplo</h3>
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
                            keyRoot={tonic}
                            designed={effectivePlan === "original" || resource === "designed"}
                            onChange={(e) => setEdits((old) => ({ ...old, [progKey]: e }))}
                          />
                        )}
                        <details className="region-settings">
                          <summary>Variantes del ejemplo original</summary>
                          <div className="controls">
                            {modes.map(([v, n]) => (
                              <button
                                key={v}
                                className={mode === v ? "selected" : ""}
                                aria-pressed={mode === v}
                                onClick={() => {
                                  setVariation(v);
                                  setTexture("original");
                                  setMuted([]);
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
                      </div>
                    )}
                  </>
                )}
                {layerLesson && (
                  <p className="muted layer-credit">
                    El recorrido por capas, las tres progresiones y el trabajo en las tres cuerdas agudas se
                    inspiran en{" "}
                    <a href="http://www.pedrobellora.com.ar" target="_blank" rel="noreferrer">
                      Armonía en Capas
                    </a>
                    , de Pedro Bellora. Los textos y los ejemplos son propios.
                  </p>
                )}
                {chapter === "interchange" && (
                  <details className="more-about" key={"borrow:" + focus} open={!practising}>
                    <summary>Mapa de acordes prestados y sus escalas</summary>
                    <BorrowMap
                      key={unit}
                      root={tonic}
                      unit={unit}
                      onStudy={(u) => goLesson(lessonAt("interchange", u)?.id)}
                    />
                  </details>
                )}
                {result.material && (
                  <div className="controls secondary-actions">
                    <button onClick={() => onSave(result.material!)}>Guardar interpretación</button>
                    <button onClick={() => onLab({ ...result.material!, lesson: lessonContext() })}>
                      Abrir ejemplo en Playground
                    </button>
                    <button onClick={() => onJam(result.material!)}>Abrir en FretJam</button>
                  </div>
                )}
                {lessonNav}
              </section>
            )}
          </>
        }
        right={
          practising ? (
            // The explanation lives here; the centre is for the neck, the score and the buttons that vary them.
            <div className="lesson-explain">
              {lessonCard}
              {welcomeExplain}
              {opening && (
                <section className="lesson-explain-block">
                  <h3>De qué va esta lección</h3>
                  <LessonOpening opening={opening} write={instruction} />
                  {idea && <p>{instruction(idea)}</p>}
                </section>
              )}
              {tutorTask && (
                <section className="practice-task">
                  <h3>Ahora tú{hasPhases ? " · " + subunitNames[phase] : ""}</h3>
                  {tutorTask}
                </section>
              )}
              {studyGuide}
              {moreAbout}
              <button className="link" onClick={() => setFocus("analysis")}>
                Ver el tutor y el análisis →
              </button>
            </div>
          ) : (
            <div className="lesson-explain">
              {lessonCard}
              <Tutor
                key={routeSignature}
                eyebrow={
                  "Tutor" +
                  (hasPhases ? " · " + subunitNames[phase] : onIntroStep ? " · Paso " + (intro + 1) : "")
                }
                title={
                  introActive
                    ? "Escucha y observa"
                    : !hasPhases
                      ? "Escucha y observa"
                      : phase === 3 && chapter === "cadences"
                        ? "Aplica el recurso en el laboratorio"
                        : phaseGuides[phase].title
                }
                seeing={tutorSeeing}
                change={change}
                onDismissChange={() => setChange(null)}
                doNow={tutorDoNow}
                question={tutorQuestion}
                explanation={tutorExplanation}
                revealFirst={!introActive && hasPhases && phase === 0}
                suggestions={tutorSuggestions}
                onSuggest={applySuggestion}
                tried={[
                  ...new Set(
                    tried
                      .map((id) =>
                        id.startsWith("version:")
                          ? "Versión " + inherited(ex.variants[id.slice(8)]?.title ?? "")
                          : id === "example:" + STUDY
                            ? "Pieza final"
                            : id.startsWith("example:") && advancedUnit
                              ? "Ejemplo " + instruction(advancedUnit.examples[+id.slice(8)]?.title ?? "")
                              : triedLabel(id, 0),
                      )
                      .filter((x): x is string => !!x),
                  ),
                ]}
                examples={tutorExamples}
                footer={
                  <p className="pilot-note">
                    El registro indica práctica declarada, no evaluación de tu ejecución.
                  </p>
                }
              />
              {!setup && practiceSource.chords.length > 0 && (
                <ResourcePanel
                  harmony={practiceSource.chords.map((h) => ({ ...h, root: pc(h.root + delta) }))}
                  tonic={tonic}
                  minor={courseChapter?.block === 4}
                />
              )}
              {lesson?.routes.includes("oido") && !setup && (
                <EarTraining
                  key={lessonId}
                  lesson={
                    lesson.principles.includes("intervalos")
                      ? "thirds"
                      : lesson.principles.includes("terceras") && (courseChapter?.block ?? 9) <= 2
                        ? "triads"
                        : "function"
                  }
                  root={tonic}
                  allowed={[3, 6] as Interval[]}
                  onPassed={() => mark("assessed")}
                />
              )}
              {moreAbout}
            </div>
          )
        }
      />
    </div>
  );
}

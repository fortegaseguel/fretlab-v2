import { useTonic } from "./tonic";
import { useState } from "react";
import { usePreference } from "./preferences";
import { HarmonyMaps } from "./components/HarmonyMaps";
import { ChordLibrary } from "./components/ChordLibrary";
import { ScaleReference } from "./components/ScaleReference";
import { ConceptList } from "./components/ReferencePanel";
import { useHistoryPlace } from "./history";
import { scaleOptions } from "./scale-foundations";
import type { Material } from "./session";
import { difficulty, levelName } from "./difficulty";
const skills = [
  {
    id: "navigation",
    title: "Rutas y posiciones",
    chapter: "navigation",
    requires: ["triads"],
    concept: "CAGED, arpegios en una cuerda, diagonales y enlaces entre posiciones.",
  },
  {
    id: "development",
    title: "Desarrollo melódico y ritmo",
    chapter: "development",
    requires: ["phrasing"],
    concept: "Secuencias, enclosures y desplazamiento de acentos sobre una base.",
  },
  {
    id: "chromatic",
    title: "Cromatismos y disminuidos de paso",
    chapter: "chromatic",
    requires: ["phrasing", "sevenths"],
    concept: "Notas de paso, aproximaciones, enclosures y acordes disminuidos entre dos acordes.",
  },
  {
    id: "colors",
    title: "Escalas sobre el dominante",
    chapter: "colors",
    requires: ["modes"],
    concept: "Menores paralelas, frigio dominante, lidio dominante y escala alterada.",
  },
  {
    id: "timing",
    title: "El momento de resolver",
    chapter: "timing",
    requires: ["cadences"],
    concept: "Anticipaciones, retardos, cadencia rota y resolución en menor.",
  },
  {
    id: "harmony",
    title: "Estructuras superiores y voicings",
    chapter: "harmony",
    requires: ["sevenths"],
    concept: "Tríadas sobre dominantes, disminuidos, sustitución tritonal, drop 2 y drop 3.",
  },
  {
    id: "solos",
    title: "Del motivo al solo",
    chapter: "solos",
    requires: ["language"],
    concept: "Desarrollo de un solo, diálogo de blues y funk y rearmonización de una melodía.",
  },

  {
    id: "layers",
    title: "Por capas",
    chapter: "layers",
    requires: [],
    concept: "Fundamental, tercera y quinta sobre tres progresiones, en cinco zonas del mástil.",
  },
  {
    id: "intervals",
    title: "Intervalos y segunda voz",
    chapter: "thirds",
    requires: [],
    concept: "Distancias, cualidades, inversiones y movimiento de voces.",
  },
  {
    id: "triads",
    title: "Tríadas e inversiones",
    chapter: "triads",
    requires: ["intervals"],
    concept: "Construcción por terceras, cualidades, disposición y armonización.",
  },
  {
    id: "pent",
    title: "Pentatónica contextual",
    chapter: "pent",
    requires: ["intervals"],
    concept: "Motivos, notas objetivo y color sobre acordes.",
  },
  {
    id: "voice",
    title: "Conducción de voces",
    chapter: "voice",
    requires: ["intervals", "triads"],
    concept: "Notas comunes, movimiento contrario y resolución.",
  },
  {
    id: "sevenths",
    title: "Tétradas y arpegios",
    chapter: "sevenths",
    requires: ["triads", "voice"],
    concept: "Séptimas, extensiones y notas guía.",
  },
  {
    id: "cadences",
    title: "Cuatro progresiones de referencia",
    chapter: "cadences",
    requires: ["voice", "triads"],
    concept: "I–IV–V7–I, i–V7–i y las dos cadencias ii–V–I.",
  },
  {
    id: "modes",
    title: "Modos y escalas madres",
    chapter: "modes",
    requires: ["triads", "sevenths"],
    concept: "Colecciones, grados, funciones y colores.",
  },
  {
    id: "phrasing",
    title: "Construcción de frases",
    chapter: "phrasing",
    requires: ["pent", "voice"],
    concept: "Aproximaciones, enclosures, ritmo y motivos.",
  },
  {
    id: "styles",
    title: "Lenguaje estilístico",
    chapter: "styles",
    requires: ["phrasing", "sevenths"],
    concept: "Blues, neo soul y aplicación armónica.",
  },
  {
    id: "language",
    title: "Armonía avanzada",
    chapter: "original",
    requires: ["modes", "sevenths", "phrasing"],
    concept: "Dominantes secundarios, alterados y sustituciones.",
  },
  {
    id: "interchange",
    title: "Intercambio modal",
    chapter: "interchange",
    requires: ["modes", "cadences"],
    concept: "Acordes prestados del modo paralelo y sus escalas.",
  },
  {
    id: "repertoire",
    title: "Aplicación al repertorio",
    chapter: "repertoire",
    requires: ["voice", "phrasing"],
    concept: "Melodía, acompañamiento y arreglos propios.",
  },
];
const sections = [
  ["skills", "Mapa de habilidades"],
  ["chords", "Biblioteca de acordes"],
  ["scales", "Escalas y su origen"],
  ["maps", "Mapas armónicos"],
  ["concepts", "Conceptos"],
] as const;
export function Atlas({
  onOpen,
  onSave,
  onJam,
}: {
  onOpen: (chapter: string) => void;
  onSave: (m: Material) => void;
  onJam: (m: Material) => void;
}) {
  const [section, setSection] = usePreference<string>("atlas.section", "skills"),
    [tonic, setTonic] = useTonic(),
    [root, setRoot] = useState(tonic),
    [scale, setScale] = usePreference("atlas.scale", scaleOptions[0].id);
  const choose = (n: number) => {
    setTonic(n);
    setRoot(n);
  };
  useHistoryPlace("atlas", section, setSection);
  const [status, setStatus] = usePreference<Record<string, string>>("atlas", {}),
    [filter, setFilter] = useState(""),
    [order, setOrder] = usePreference<"difficulty" | "name">("atlas.order", "difficulty");
  const sorter =
    <T,>(name: (x: T) => string, chapter: (x: T) => string | undefined) =>
    (a: T, b: T) =>
      order === "name"
        ? name(a).localeCompare(name(b), "es")
        : difficulty(chapter(a)) - difficulty(chapter(b)) || name(a).localeCompare(name(b), "es");
  return (
    <>
      <div className="eyebrow">ATLAS / MAPA DE CONOCIMIENTO</div>
      <h1>Lenguaje musical</h1>
      <div className="labnav">
        {sections.map(([id, label]) => (
          <button
            key={id}
            className={section === id ? "selected" : ""}
            aria-pressed={section === id}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {(section === "skills" || section === "concepts") && (
        <div className="reference-tabs atlas-order" role="group" aria-label="Ordenar">
          <span>Ordenar</span>
          <button aria-pressed={order === "difficulty"} onClick={() => setOrder("difficulty")}>
            De más fácil a más difícil
          </button>
          <button aria-pressed={order === "name"} onClick={() => setOrder("name")}>
            Por nombre
          </button>
        </div>
      )}
      {section === "chords" ? (
        <ChordLibrary
          root={root}
          onRoot={choose}
          scale={scale}
          onScale={setScale}
          onSave={onSave}
          onJam={onJam}
          onScaleInfo={() => setSection("scales")}
        />
      ) : section === "scales" ? (
        <ScaleReference
          root={root}
          onRoot={setRoot}
          onKey={choose}
          scale={scale}
          onScale={setScale}
          onChords={() => setSection("chords")}
        />
      ) : section === "maps" ? (
        <HarmonyMaps root={root} onRoot={choose} />
      ) : section === "concepts" ? (
        <ConceptList root={root} onChapter={onOpen} order={order} />
      ) : (
        <>
          <p>
            Recorre las relaciones entre recursos. Los estados son declarados por ti: no son resultados de
            evaluaciones.
          </p>
          <input
            className="course-search"
            placeholder="Buscar habilidad"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div className="atlas-grid">
            {skills
              .filter((s) => (s.title + " " + s.concept).toLowerCase().includes(filter.toLowerCase()))
              .sort(
                sorter(
                  (s) => s.title,
                  (s) => s.chapter,
                ),
              )
              .map((s) => (
                <article className="atlas-card" key={s.id}>
                  <small>
                    {levelName(s.chapter).toUpperCase()} · {s.requires.length ? "DESARROLLO" : "FUNDAMENTO"}
                  </small>
                  <h2>{s.title}</h2>
                  <p>{s.concept}</p>
                  <div className="atlas-deps">
                    {s.requires.map((id) => (
                      <span key={id}>{skills.find((x) => x.id === id)?.title}</span>
                    ))}
                  </div>
                  <label>
                    Estado{" "}
                    <select
                      value={status[s.id] ?? "pending"}
                      onChange={(e) => setStatus((old) => ({ ...old, [s.id]: e.target.value }))}
                    >
                      <option value="pending">Por explorar</option>
                      <option value="practice">En práctica</option>
                      <option value="known">Comprendido (declarado)</option>
                    </select>
                  </label>
                  <button className="primary" onClick={() => onOpen(s.chapter)}>
                    Explorar habilidad
                  </button>
                </article>
              ))}
          </div>
        </>
      )}
    </>
  );
}

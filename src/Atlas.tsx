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
import { difficulty } from "./difficulty";
import { CourseMap } from "./components/CourseMap";
import { DegreeMap } from "./components/DegreeMap";
import { PrincipleNote } from "./components/LessonCard";
import { openLessonById } from "./lesson-finder";
import { chaptersOf, placeName } from "./pedagogy/sequence";
import { routeById, routeLessons, routes } from "./pedagogy/routes";
import { principles } from "./pedagogy/grammar";
import { readProgress, stateLabels, stateOf } from "./pedagogy/progress";
import { titleOf } from "./pedagogy/titles";
import type { RouteId } from "./pedagogy/model";
import { localStudy } from "./workshops";
const sections = [
  ["course", "Mapa del curso"],
  ["degrees", "Grados y quintas"],
  ["grammar", "Gramática"],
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
  const [section, setSection] = usePreference<string>("atlas.section", "course"),
    [tonic, setTonic] = useTonic(),
    [root, setRoot] = useState(tonic),
    [scale, setScale] = usePreference("atlas.scale", scaleOptions[0].id);
  const choose = (n: number) => {
    setTonic(n);
    setRoot(n);
  };
  useHistoryPlace("atlas", section, setSection);
  const [route, setRoute] = useState<RouteId>("mastil"),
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
      {section === "concepts" && (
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
      ) : section === "degrees" ? (
        <DegreeMap tonic={root} onTonic={choose} />
      ) : section === "grammar" ? (
        <>
          <p>
            Diez principios que el curso usa para pensar la música. Son heurísticas, no leyes: cada uno dice
            cuándo sirve y hasta dónde vale. En las lecciones aparecen de uno en uno, donde hacen falta.
          </p>
          <div className="grammar-list">
            {principles.map((p) => (
              <PrincipleNote
                key={p.id}
                principle={p}
                write={(t) => localStudy(t, root)}
                onOpen={openLessonById}
                delta={root}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <p>
            Siete bloques de izquierda a derecha y ocho rutas que los cruzan. Pulsa un bloque para empezarlo o
            una ruta para ver sus lecciones. El progreso es el que registran las lecciones.
          </p>
          <CourseMap
            log={readProgress()}
            onBlock={(n) => openLessonById(chaptersOf(n)[0].lessons[0])}
            onRoute={setRoute}
          />
          <div className="chip-row" role="group" aria-label="Rutas">
            {routes.map((r) => (
              <button
                key={r.id}
                className="chip"
                aria-pressed={route === r.id}
                onClick={() => setRoute(r.id)}
              >
                {r.title}
              </button>
            ))}
          </div>
          <section className="atlas-route">
            <h2>{routeById(route).title}</h2>
            <p className="muted">
              <strong>{routeById(route).question}</strong> {routeById(route).description}
            </p>
            <ol className="lesson-list">
              {routeLessons(route).map((id) => {
                const state = stateOf(readProgress(), id);
                return (
                  <li key={id}>
                    <button className="lesson-row" onClick={() => openLessonById(id)}>
                      <span className={"lesson-state state-" + (state ?? "new")} aria-hidden="true" />
                      <span className="lesson-row-text">
                        <strong>{titleOf(id)}</strong>
                        <span>{placeName(id)}</span>
                      </span>
                      <span className="muted lesson-row-state">{state ? stateLabels[state] : ""}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </>
  );
}

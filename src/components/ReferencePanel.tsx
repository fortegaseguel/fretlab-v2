import { useEffect, useRef, useState } from "react";
import { concepts } from "../concepts";
import { usePreference } from "../preferences";
import { onReference } from "../reference";
import { scaleById } from "../scale-lore";
import { noteName } from "../music";
import { localStudy } from "../workshops";
import { BorrowMap } from "./BorrowMap";
import { ChordLibrary } from "./ChordLibrary";
import { difficulty, levelName } from "../difficulty";
import { HarmonyMaps, type MapView } from "./HarmonyMaps";
import { ScaleReference } from "./ScaleReference";
import { borrowWords, conceptLessons, lessonsAbout, OPEN_LESSON, scaleLessons } from "../lesson-finder";
import { TryLesson } from "./TryLesson";

const tabs = [
  ["scales", "Escalas y su origen"],
  ["chords", "Acordes"],
  ["borrow", "Acordes prestados"],
  ["maps", "Mapas armónicos"],
  ["concepts", "Conceptos"],
] as const;
type Tab = (typeof tabs)[number][0];

export function ConceptList({
  root,
  selected,
  onChapter,
  order,
}: {
  root: number;
  selected?: string;
  onChapter?: (chapter: string) => void;
  /** In the Atlas, easier first or by name; elsewhere as written. */
  order?: "difficulty" | "name";
}) {
  const [query, setQuery] = useState("");
  const plain = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const list = concepts
    .filter((c) => plain(c.name + " " + c.what).includes(plain(query)))
    .sort((a, b) =>
      order === "name"
        ? a.name.localeCompare(b.name, "es")
        : order === "difficulty"
          ? difficulty(a.chapter) - difficulty(b.chapter)
          : 0,
    );
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected) box.current?.querySelector("#concept-" + selected)?.scrollIntoView({ block: "start" });
  }, [selected]);
  return (
    <div className="reference-body" ref={box}>
      <input
        className="course-search"
        type="search"
        aria-label="Buscar un concepto"
        placeholder="Buscar un concepto"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p className="muted">Los ejemplos están en {noteName(root)}.</p>
      {list.map((c) => (
        <details key={c.id} id={"concept-" + c.id} className="concept" open={c.id === selected || undefined}>
          <summary>
            {c.name}
            {order && levelName(c.chapter) && (
              <small className="concept-level"> · {levelName(c.chapter)}</small>
            )}
          </summary>
          <p>{localStudy(c.what, root)}</p>
          <p>{localStudy(c.how, root)}</p>
          <p className="concept-example">{localStudy(c.example, root)}</p>
          <TryLesson lessons={conceptLessons(c)} />
          {c.chapter && onChapter && (
            <button className="link" onClick={() => onChapter(c.chapter!)}>
              Ir al capítulo que lo desarrolla
            </button>
          )}
        </details>
      ))}
      {!list.length && <p role="status">No hay conceptos con ese nombre.</p>}
    </div>
  );
}

/** Consultation over any space. It never changes the lesson underneath. */
export function ReferencePanel({ onChapter }: { onChapter: (chapter: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [tab, setTab] = useState<Tab>("scales"),
    [concept, setConcept] = useState<string>(),
    [map, setMap] = useState<MapView>(),
    [root, setRoot] = usePreference("reference.root", 0),
    [scale, setScale] = usePreference("reference.scale", scaleById("").id);
  // A lesson opened from here closes the consultation.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener(OPEN_LESSON, close);
    return () => window.removeEventListener(OPEN_LESSON, close);
  }, []);
  useEffect(
    () =>
      onReference((r) => {
        setTab(r.tab);
        if (r.root !== undefined) setRoot(r.root);
        if (r.tab === "concepts") setConcept(r.concept);
        if (r.tab === "maps") setMap(r.view);
        else if ("scale" in r && r.scale) setScale(r.scale);
        setOpen(true);
      }),
    [setRoot, setScale],
  );
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      className="reference-panel"
      aria-label="Consulta"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
    >
      {open && (
        <div className="reference-content">
          <header>
            <div className="reference-tabs" role="group" aria-label="Qué consultar">
              {tabs.map(([id, label]) => (
                <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            <button aria-label="Cerrar la consulta" onClick={() => setOpen(false)}>
              Cerrar
            </button>
          </header>
          {tab === "scales" ? (
            <ScaleReference
              root={root}
              onRoot={setRoot}
              scale={scale}
              onScale={setScale}
              onChords={() => setTab("chords")}
            />
          ) : tab === "chords" ? (
            <>
              <ChordLibrary
                root={root}
                onRoot={setRoot}
                scale={scale}
                onScale={setScale}
                onScaleInfo={() => setTab("scales")}
              />
              <TryLesson lessons={scaleLessons(scaleById(scale).name)} />
            </>
          ) : tab === "maps" ? (
            <HarmonyMaps key={map} root={root} onRoot={setRoot} view={map} />
          ) : tab === "borrow" ? (
            <>
              <BorrowMap root={root} onRoot={setRoot} />
              <TryLesson lessons={lessonsAbout(borrowWords)} />
              <p>
                <button
                  className="link"
                  onClick={() => {
                    setOpen(false);
                    onChapter("interchange");
                  }}
                >
                  Ir al capítulo de intercambio modal
                </button>
              </p>
            </>
          ) : (
            <ConceptList
              key={concept}
              root={root}
              selected={concept}
              onChapter={(c) => {
                setOpen(false);
                onChapter(c);
              }}
            />
          )}
        </div>
      )}
    </dialog>
  );
}

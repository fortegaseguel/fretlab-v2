import { readTonic } from "./tonic";
import { Atlas } from "./Atlas";
import { chapterOrder } from "./curriculum";
import { usePreference } from "./preferences";
import { useHistoryPlace } from "./history";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ReferencePanel } from "./components/ReferencePanel";
import { openReference } from "./reference";
import { startAccount } from "./account";
import { NewsBell } from "./components/NewsBell";
import { OPEN_LESSON } from "./lesson-finder";
import { AccountMenu, GuestQuestion, LoginDialog } from "./components/AccountMenu";
import type { ResumePoint } from "./components/CourseHome";
import { Guided } from "./Guided";
import { Home } from "./Home";
import { TextSize } from "./components/TextSize";
import { startZoom } from "./zoom";
import { Playground } from "./Playground";
import { Jam } from "./Jam";
import { Library } from "./Library";
import { saveMaterial, type Material } from "./session";
import "./style.css";
import "./design-tokens.css";
import "./studio-refinement.css";
import "./components/instrument.css";
import "./learn.css";
import "./components/fretboard.css";
const spaces = [
  ["study", "Aprender"],
  ["playground", "Playground"],
  ["jam", "FretJam"],
  ["atlas", "Atlas"],
  ["library", "Mi biblioteca"],
];
const readResume = () => {
  try {
    const r = JSON.parse(localStorage.getItem("fretlab.pref.guided.resume") || "null") as ResumePoint | null;
    return r && chapterOrder.includes(r.chapter) ? r : null;
  } catch {
    return null;
  }
};
const loginNotice =
  {
    error: "No se completó la entrada con Google. Prueba otra vez.",
    cancelled: "No has entrado con Google. Puedes seguir sin cuenta.",
  }[new URLSearchParams(window.location.search).get("login") ?? ""] ?? "";
function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("fretlab.theme") || "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fretlab.theme", theme);
  }, [theme]);
  const [space, setSpace] = usePreference("space", "study"),
    [material, setMaterial] = usePreference<Material | null>("active.material", null),
    [notice, setNotice] = useState(loginNotice),
    [labMaterial, setLabMaterial] = usePreference<Material | null>("lab.material", null);
  useHistoryPlace("space", space, setSpace);
  function save(m: Material) {
    try {
      saveMaterial(m);
      // The tracks of a Guitar Pro file arrive one by one: the notice names the piece.
      setNotice("Guardado: " + (m.piece && !m.parentId ? m.piece.title : m.title));
    } catch (e) {
      setNotice("No se pudo guardar: " + String(e));
    }
  }
  function open(m: Material) {
    setMaterial(m);
    setSpace("jam");
  }
  const [visit, setVisit] = useState(0);
  const go = (id: string) => {
    setSpace(id);
    window.scrollTo({ top: 0 });
  };
  // Aprender, when already there, leads to the index of contents.
  // The open lesson stays available from its Continuar card.
  const goIndex = () => {
    localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("home"));
    setVisit((n) => n + 1);
    go("study");
  };
  const openChapter = (chapter: string) => {
    localStorage.setItem("fretlab.atlas.chapter", chapter);
    // Straight to the lesson: passing through the index would leave an extra step in the history.
    localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("lesson"));
    setVisit((n) => n + 1);
    go("study");
  };
  // «Probar en una lección», from Consulta, a lesson or the Playground: the course opens on it.
  useEffect(() => {
    const open = () => {
      setVisit((n) => n + 1);
      go("study");
      if (window.matchMedia("(max-width: 760px)").matches)
        window.setTimeout(
          () => document.querySelector(".lesson-card")?.scrollIntoView({ block: "start" }),
          700,
        );
    };
    window.addEventListener(OPEN_LESSON, open);
    return () => window.removeEventListener(OPEN_LESSON, open);
  });
  const visitSpace = (id: string) =>
    id === "study" && ["study", "home"].includes(space) ? goIndex() : go(id);
  return (
    <div className="shell studio-wide app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="topbar">
        <a
          className="wordmark"
          href="#"
          aria-label="FretLab, ir al inicio"
          aria-current={space === "home" ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
        >
          Fret<span>Lab</span>
        </a>
        <nav aria-label="Espacios">
          {spaces.map(([id, name]) => (
            <button
              key={id}
              className={space === id ? "navactive" : ""}
              aria-current={space === id ? "page" : undefined}
              onClick={() => visitSpace(id)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="topbar-tools">
          {material && space !== "jam" && (
            <button className="session-chip" onClick={() => go("jam")} title={material.title}>
              <span aria-hidden="true">▶</span> Seguir practicando
            </button>
          )}
          <button
            className="reference-open"
            onClick={() => openReference({ tab: "scales", root: readTonic() })}
          >
            Consulta
          </button>
          <NewsBell
            onChapter={openChapter}
            onLesson={() => {
              setVisit((n) => n + 1);
              go("study");
            }}
            onSpace={visitSpace}
          />
          <TextSize />
          <button
            className="theme-switch"
            role="switch"
            aria-checked={theme === "dark"}
            aria-label="Tema oscuro"
            title={theme === "dark" ? "Pasar a tema claro" : "Pasar a tema oscuro"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
            </svg>
            <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 14.3A9 9 0 0 1 9.7 3.2 9 9 0 1 0 20.8 14.3Z" />
            </svg>
          </button>
          <AccountMenu />
        </div>
      </header>
      <LoginDialog />
      <GuestQuestion onDone={() => setVisit((n) => n + 1)} />
      <ReferencePanel onChapter={openChapter} />
      <main id="contenido" tabIndex={-1}>
        {notice && (
          <div className="notice" role="status">
            {notice}
            <button aria-label="Cerrar aviso" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}
        <ErrorBoundary key={space} onHome={goIndex}>
          {space === "home" ? (
            <Home
              key={visit}
              theme={theme}
              resume={readResume()}
              onChapter={openChapter}
              onResume={() => {
                localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("lesson"));
                go("study");
              }}
              onSpace={visitSpace}
            />
          ) : space === "study" ? (
            <Guided
              key={visit}
              onSave={save}
              onJam={open}
              onLab={(m) => {
                setLabMaterial(m ?? null);
                setSpace("playground");
              }}
            />
          ) : space === "playground" ? (
            <Playground
              key={labMaterial?.id ?? "free"}
              initialMaterial={labMaterial}
              onCloseExample={() => setLabMaterial(null)}
              onStudy={() => setSpace("study")}
              onSave={save}
              onJam={open}
            />
          ) : space === "jam" ? (
            <Jam
              key={material?.id ?? "empty"}
              material={material}
              onSave={save}
              onLibrary={() => setSpace("library")}
            />
          ) : space === "atlas" ? (
            <Atlas onSave={save} onJam={open} onOpen={openChapter} />
          ) : (
            <Library onOpen={open} onSave={save} />
          )}
        </ErrorBoundary>
      </main>
      <nav className="bottomnav" aria-label="Espacios">
        {spaces.map(([id, label]) => (
          <button
            key={id}
            className={space === id ? "selected" : ""}
            aria-current={space === id ? "page" : undefined}
            onClick={() => visitSpace(id)}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
startZoom();
// Nothing is drawn before knowing whose practice is on this device.
void startAccount().then(() => {
  if (window.location.search) window.history.replaceState(window.history.state, "", window.location.pathname);
  // A new visit starts at the front page. Reloading, or going back, keeps the place.
  if (!window.history.state?.fretlab) localStorage.setItem("fretlab.pref.space", JSON.stringify("home"));
  createRoot(document.getElementById("root")!).render(<App />);
});

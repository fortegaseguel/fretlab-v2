import { Atlas } from "./Atlas";
import { usePreference } from "./preferences";
import { useHistoryPlace } from "./history";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ReferencePanel } from "./components/ReferencePanel";
import { openReference } from "./reference";
import { Guided } from "./Guided";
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
function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("fretlab.theme") || "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fretlab.theme", theme);
  }, [theme]);
  const [space, setSpace] = usePreference("space", "study"),
    [material, setMaterial] = usePreference<Material | null>("active.material", null),
    [notice, setNotice] = useState(""),
    [labMaterial, setLabMaterial] = usePreference<Material | null>("lab.material", null);
  useHistoryPlace("space", space, setSpace);
  function save(m: Material) {
    try {
      saveMaterial(m);
      setNotice("Guardado: " + m.title);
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
  // The logo, and Aprender when already there, lead to the index of contents.
  // The open lesson stays available from its Continuar card.
  const goIndex = () => {
    localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("home"));
    setVisit((n) => n + 1);
    go("study");
  };
  const visitSpace = (id: string) => (id === "study" && space === "study" ? goIndex() : go(id));
  return (
    <div className="shell studio-wide app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="topbar">
        <a
          className="wordmark"
          href="#"
          aria-label="FretLab, ir al índice de contenidos"
          onClick={(e) => {
            e.preventDefault();
            goIndex();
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
          <button className="reference-open" onClick={() => openReference({ tab: "scales" })}>
            Consulta
          </button>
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
        </div>
      </header>
      <ReferencePanel
        onChapter={(chapter) => {
          localStorage.setItem("fretlab.atlas.chapter", chapter);
          setVisit((n) => n + 1);
          go("study");
        }}
      />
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
          {space === "study" ? (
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
            <Atlas
              onSave={save}
              onJam={open}
              onOpen={(chapter) => {
                localStorage.setItem("fretlab.atlas.chapter", chapter);
                setSpace("study");
              }}
            />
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
createRoot(document.getElementById("root")!).render(<App />);

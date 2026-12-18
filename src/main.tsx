import { Atlas } from "./Atlas";
import { usePreference } from "./preferences";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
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
  const go = (id: string) => {
    setSpace(id);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="shell studio-wide app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="topbar">
        <a
          className="wordmark"
          href="#"
          aria-label="FretLab, ir a Aprender"
          onClick={(e) => {
            e.preventDefault();
            go("study");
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
              onClick={() => go(id)}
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
            className="theme-toggle"
            aria-pressed={theme === "light"}
            aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span aria-hidden="true">{theme === "dark" ? "☀" : "◐"}</span>
            <span className="theme-label">{theme === "dark" ? "Claro" : "Oscuro"}</span>
          </button>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>
        {notice && (
          <div className="notice" role="status">
            {notice}
            <button aria-label="Cerrar aviso" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}
        {space === "study" ? (
          <Guided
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
            onOpen={(chapter) => {
              localStorage.setItem("fretlab.atlas.chapter", chapter);
              setSpace("study");
            }}
          />
        ) : (
          <Library onOpen={open} onSave={save} />
        )}
      </main>
      <nav className="bottomnav" aria-label="Espacios">
        {spaces.map(([id, label]) => (
          <button
            key={id}
            className={space === id ? "selected" : ""}
            aria-current={space === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

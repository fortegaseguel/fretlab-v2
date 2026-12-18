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
  return (
    <div className="shell studio-wide">
      <header className="topbar">
        <a
          className="wordmark"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setSpace("study");
          }}
        >
          fretlab<span> / studio</span>
        </a>
        <nav>
          {spaces.map(([id, name]) => (
            <button key={id} className={space === id ? "navactive" : ""} onClick={() => setSpace(id)}>
              {name}
            </button>
          ))}
        </nav>
        <button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? "☀ Claro" : "◐ Oscuro"}
        </button>
      </header>
      <aside>
        <small>ESPACIOS MUSICALES</small>
        {spaces.map(([id, name], i) => (
          <button key={id} className={space === id ? "selected" : ""} onClick={() => setSpace(id)}>
            0{i + 1} &nbsp; {name}
          </button>
        ))}
        <div className="sidecard">
          <small>SESIÓN ACTIVA</small>
          <p>{material?.title ?? "Explora o abre un material"}</p>
          {material && <button onClick={() => setSpace("jam")}>Volver a practicar</button>}
        </div>
        <footer>Laboratorio musical · v1.1-dev</footer>
      </aside>
      <main>
        {notice && (
          <div className="notice" role="status">
            {notice}
            <button onClick={() => setNotice("")}>×</button>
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
      <div className="bottomnav">
        {spaces.map(([id, label]) => (
          <button key={id} className={space === id ? "selected" : ""} onClick={() => setSpace(id)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

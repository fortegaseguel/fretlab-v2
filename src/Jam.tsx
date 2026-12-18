import { Workbench } from "./components/Workbench";
import { useState } from "react";
import { Instrument } from "./components/Instrument";
import { simplify, transpose, type Material } from "./session";
export function Jam({
  material,
  onSave,
  onLibrary,
}: {
  material: Material | null;
  onSave: (m: Material) => void;
  onLibrary: () => void;
}) {
  const [versions, setVersions] = useState<Material[]>(material ? [material] : []),
    [index, setIndex] = useState(0),
    [error, setError] = useState("");
  const current = versions[index];
  function apply(fn: (m: Material) => Material) {
    if (!current) return;
    try {
      const next = fn(current);
      setVersions((v) => [...v, next]);
      setIndex(versions.length);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  if (!current)
    return (
      <>
        <div className="eyebrow">FRETJAM / INTERPRETACIÓN</div>
        <h1>Tu espacio de práctica.</h1>
        <p>Abre una pieza de tu biblioteca o envía un material desde Aprender o Playground.</p>
        <button onClick={onLibrary}>Abrir biblioteca</button>
      </>
    );
  return (
    <>
      <div className="eyebrow">FRETJAM / INTERPRETACIÓN</div>
      <h1>{current.title}</h1>
      <Workbench
        left={
          <>
            <h3>Versiones</h3>
            <div className="controls">
              {versions.map((v, i) => (
                <button key={v.id} className={index === i ? "selected" : ""} onClick={() => setIndex(i)}>
                  {i === 0 ? "Original" : "V" + i}
                </button>
              ))}
              <button onClick={() => setIndex(0)}>Restaurar original</button>
            </div>
            <h3>Transformaciones</h3>
            <p>Conserva el original y compara una variante antes de incorporarla a tu repertorio.</p>
            <div className="controls">
              <button onClick={() => apply(simplify)}>Aislar voz superior</button>
              {[-2, -1, 1, 2].map((n) => (
                <button key={n} onClick={() => apply((m) => transpose(m, n))}>
                  {n > 0 ? "+" : ""}
                  {n} semitonos
                </button>
              ))}
              <button onClick={() => onSave(current)}>Guardar versión</button>
            </div>
            {error && <p role="status">{error}</p>}
          </>
        }
        center={<Instrument key={current.id} material={current} />}
        right={
          <>
            <h3>Práctica</h3>
            <p>Selecciona un rango de compases, reduce el tempo y repite en bucle.</p>
            <p>Compara el original con las versiones derivadas antes de guardarlas.</p>
            <button onClick={onLibrary}>Abrir biblioteca</button>
          </>
        }
      />
    </>
  );
}

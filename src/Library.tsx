import { useState } from "react";
import { readLibrary, deleteMaterial, type Material } from "./session";
import { importGuitarPro } from "./importer";
export function Library({
  onOpen,
  onSave,
}: {
  onOpen: (m: Material) => void;
  onSave: (m: Material) => void;
}) {
  const [items, setItems] = useState(readLibrary),
    [status, setStatus] = useState("");
  async function load(f: File) {
    try {
      setStatus("Importando…");
      const materials = await importGuitarPro(f);
      for (const m of materials) onSave(m);
      setItems(readLibrary());
      setStatus(materials.length + " pistas importadas.");
    } catch (e) {
      setStatus(String(e));
    }
  }
  return (
    <>
      <div className="eyebrow">MI BIBLIOTECA / COLECCIÓN</div>
      <h1>Tu música.</h1>
      <p className="intro">Piezas, materiales de estudio y versiones creadas en el laboratorio.</p>
      <section>
        <h2>Importar Guitar Pro</h2>
        <input
          type="file"
          accept=".gp,.gp3,.gp4,.gp5,.gpx"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f);
          }}
        />
        <p role="status">{status}</p>
      </section>
      {[
        ["import", "Repertorio"],
        ["study", "Estudios y variantes"],
        ["playground", "Material del Playground"],
      ].map(([id, title]) => (
        <section key={id}>
          <h2>{title}</h2>
          {items.filter((x) => x.source === id).length === 0 ? (
            <p>Sin materiales todavía.</p>
          ) : (
            items
              .filter((x) => x.source === id)
              .map((m) => (
                <div key={m.id} className="library-row">
                  <div>
                    <strong>{m.title}</strong>
                    <p>
                      {m.score.events.length} notas · {m.score.tempo[0]?.bpm ?? 90} BPM
                    </p>
                  </div>
                  <button onClick={() => onOpen(m)}>Abrir en FretJam</button>
                  <button
                    onClick={() => {
                      if (confirm("¿Eliminar este material guardado?")) {
                        deleteMaterial(m.id);
                        setItems(readLibrary());
                      }
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              ))
          )}
        </section>
      ))}
    </>
  );
}

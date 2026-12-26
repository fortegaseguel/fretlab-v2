import { useState } from "react";
import { readLibrary, deleteMaterial, type Material } from "./session";
import { importGuitarPro } from "./importer";
import { groupPieces, mainTrack, type LibraryPiece } from "./pieces-of-library";

const guitarPro = /\.(gp|gp3|gp4|gp5|gpx)$/i;
export function Library({
  onOpen,
  onSave,
}: {
  onOpen: (m: Material) => void;
  onSave: (m: Material) => void;
}) {
  const [items, setItems] = useState(readLibrary),
    [status, setStatus] = useState("");
  /** Every Guitar Pro file of a selection or of a folder and its subfolders, one after another. */
  async function load(list: FileList | null) {
    const files = [...(list ?? [])]
      .filter((f) => guitarPro.test(f.name))
      .sort((a, b) => (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name, "es"));
    if (!files.length) {
      setStatus("No hay archivos de Guitar Pro (.gp, .gp3, .gp4, .gp5, .gpx) en lo que elegiste.");
      return;
    }
    let tracks = 0;
    const failed: string[] = [];
    for (const [i, f] of files.entries()) {
      setStatus(`Importando ${i + 1} de ${files.length}: ${f.name}`);
      try {
        const materials = await importGuitarPro(f);
        for (const m of materials) onSave(m);
        // Saving can fail silently when the browser runs out of room: stop there and say so.
        const kept = new Set(readLibrary().map((m) => m.id));
        if (materials.some((m) => !kept.has(m.id))) {
          setItems(readLibrary());
          setStatus(
            `Se llenó el espacio del navegador en «${f.name}». Se importaron ${i} de ${files.length} archivos (${tracks} pistas). Elimina materiales que no uses y carga el resto.`,
          );
          return;
        }
        tracks += materials.length;
      } catch {
        failed.push(f.name);
      }
    }
    setItems(readLibrary());
    setStatus(
      `${files.length - failed.length} de ${files.length} archivos importados (${tracks} pistas).` +
        (failed.length ? " No se pudieron leer: " + failed.join(", ") + "." : ""),
    );
  }
  return (
    <>
      <div className="eyebrow">MI BIBLIOTECA / COLECCIÓN</div>
      <h1>Tu música.</h1>
      <p className="intro">Piezas, materiales de estudio y versiones creadas en el laboratorio.</p>
      <section>
        <h2>Importar Guitar Pro</h2>
        <div className="library-import">
          <label className="button">
            Elegir archivos
            <input
              type="file"
              multiple
              accept=".gp,.gp3,.gp4,.gp5,.gpx"
              onChange={(e) => {
                void load(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          <label className="button">
            Elegir una carpeta
            <input
              type="file"
              // Chromium, Firefox and Safari read a whole folder, subfolders included.
              {...{ webkitdirectory: "", directory: "" }}
              onChange={(e) => {
                void load(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="muted">
          Con una carpeta se cargan todos los Guitar Pro que tenga, también los de sus subcarpetas.
        </p>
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
            groupPieces(items.filter((x) => x.source === id)).map((piece) => (
              <PieceRow
                key={piece.id}
                piece={piece}
                onOpen={onOpen}
                onDelete={() => {
                  const many = piece.tracks.length > 1;
                  if (
                    confirm(
                      many
                        ? `¿Eliminar «${piece.title}» con sus ${piece.tracks.length} pistas?`
                        : "¿Eliminar este material guardado?",
                    )
                  ) {
                    for (const t of piece.tracks) deleteMaterial(t.material.id);
                    setItems(readLibrary());
                  }
                }}
              />
            ))
          )}
        </section>
      ))}
    </>
  );
}

/** One piece: its tracks are a choice inside it, not separate rows. */
function PieceRow({
  piece,
  onOpen,
  onDelete,
}: {
  piece: LibraryPiece;
  onOpen: (m: Material) => void;
  onDelete: () => void;
}) {
  const [chosen, choose] = useState(() => mainTrack(piece).id);
  const current = piece.tracks.find((t) => t.material.id === chosen)?.material ?? mainTrack(piece);
  const many = piece.tracks.length > 1;
  return (
    <div className="library-row">
      <div>
        <strong>{many ? piece.title : current.title}</strong>
        <p>
          {many && piece.tracks.length + " pistas · "}
          {current.score.events.length} notas · {current.score.tempo[0]?.bpm ?? 90} BPM
        </p>
      </div>
      {many && (
        <label className="library-track">
          <span className="sr-only">Pista de {piece.title}</span>
          <select value={current.id} onChange={(e) => choose(e.target.value)}>
            {piece.tracks.map((t) => (
              <option key={t.material.id} value={t.material.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <button onClick={() => onOpen(current)}>Abrir en FretJam</button>
      <button onClick={onDelete}>Eliminar</button>
    </div>
  );
}

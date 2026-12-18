import { useMemo, useState } from "react";
import { readLibrary, type Material } from "../session";
import { realize, tuneExample, tunes } from "../guided-material";
import { importGuitarPro } from "../importer";
import { chordName, formulas } from "../harmonic-map";
import { noteName } from "../music";
import { Instrument } from "./Instrument";

export const challenges: Record<string, string> = {
  thirds: "Responde al motivo con una tercera. Repite la respuesta en sextas y compara el registro.",
  triads: "Elige dos notas de cada tríada y conecta los cambios con la inversión más cercana.",
  sevenths: "Alterna tercera y séptima. Deja un pulso libre antes de cada resolución.",
  pent: "Crea una pregunta con tres notas de la pentatónica y contéstala cambiando el ritmo.",
  phrasing: "Toca dos pulsos y deja dos en silencio. Desplaza el motivo una corchea en la repetición.",
  modes: "Mantén un motivo y cambia solo la nota característica del modo al repetir.",
  voice: "Sostén una nota común y mueve la otra voz por el camino más corto al siguiente acorde.",
  cadences: "Anticipa la tercera del acorde de llegada. Prueba después resolver en el primer pulso.",
  original: "Toma dos ataques del ejemplo, invierte su dirección y conserva el ritmo.",
  styles: "Alterna una respuesta a contratiempo con una frase que caiga en el pulso fuerte.",
  repertoire: "Conserva la primera y la última nota de la frase. Improvisa solo el centro.",
};

export function Improvisation({
  chapter,
  lesson,
  challenge,
}: {
  chapter: string;
  lesson?: Material;
  challenge?: string;
}) {
  const [files, setFiles] = useState(() => readLibrary().filter((m) => m.source === "import"));
  const [choice, choose] = useState(lesson?.harmony?.length ? "lesson" : "song:0");
  const [guide, setGuide] = useState(false);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const gp = choice.startsWith("file:");
  const base = useMemo(() => {
    if (choice === "lesson" && lesson) return lesson;
    if (gp) return files.find((f) => f.id === choice.slice(5))!;
    return realize(tuneExample(tunes[Number(choice.slice(5))]), 0, 12);
  }, [lesson, choice, files, gp]);
  const material = useMemo(
    () =>
      gp || guide
        ? base
        : {
            ...base,
            score: { ...base.score, events: base.score.events.map((e) => ({ ...e, muted: true })) },
          },
    [base, gp, guide],
  );
  async function upload(file: File) {
    try {
      setLoading(true);
      setStatus("Leyendo pistas…");
      const parts = await importGuitarPro(file);
      setFiles((old) => [...parts, ...old]);
      choose("file:" + parts[0].id);
      setStatus(
        parts.length === 1
          ? "1 pista disponible en esta sesión."
          : parts.length + " pistas disponibles en esta sesión.",
      );
    } catch (error) {
      setStatus(String(error));
    } finally {
      setLoading(false);
    }
  }
  const first = base.harmony?.[0];
  return (
    <section className="lesson-card music-lab">
      <h2>Improvisación final</h2>
      <p>{challenge ?? challenges[chapter]}</p>
      <div className="controls">
        <label>
          Base musical{" "}
          <select value={choice} onChange={(e) => choose(e.target.value)}>
            {!!lesson?.harmony?.length && <option value="lesson">Armonía de esta lección</option>}
            <optgroup label="Canciones">
              {tunes.map((t, i) => (
                <option key={i} value={"song:" + i}>
                  {t.title}
                </option>
              ))}
            </optgroup>
            {!!files.length && (
              <optgroup label="Pistas de Guitar Pro">
                {files.map((f) => (
                  <option key={f.id} value={"file:" + f.id}>
                    {f.title}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <label>
          Subir Guitar Pro{" "}
          <input
            type="file"
            disabled={loading}
            accept=".gp,.gpx,.gp3,.gp4,.gp5"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
        </label>
        {!gp && (
          <button aria-pressed={guide} onClick={() => setGuide(!guide)}>
            {guide ? "Silenciar ejemplo" : "Activar ejemplo con la base"}
          </button>
        )}
      </div>
      <p role="status">{status}</p>
      <p>
        {gp
          ? "Usa la pista seleccionada como base. Escucha el bajo antes de elegir tus notas."
          : "Elige dos compases en el reproductor. Escucha una vuelta y responde en la siguiente."}
        {first &&
          " Para entrar sobre " +
            chordName(first, base.root) +
            ", prueba " +
            formulas[first.quality].map((n) => noteName((n + first.root) % 12)).join(" · ") +
            "."}
      </p>
      <Instrument key={choice} material={material} improvising demonstrate={!gp} panelKey="improvisation" />
    </section>
  );
}

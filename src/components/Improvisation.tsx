import { useMemo, useState, type ReactNode } from "react";
import { readLibrary, type Material } from "../session";
import { realize, tuneExample, tunes } from "../guided-material";
import { importGuitarPro } from "../importer";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { chordOrigins, formation, spell } from "../theory";
import { scaleOptions } from "../scale-foundations";
import { RegionBar } from "./RegionBar";
import { Workbench } from "./Workbench";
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
  delta,
  onDelta,
  min,
  max,
  onRegion,
  strings,
  onStrings,
  bar,
}: {
  chapter: string;
  lesson?: Material;
  challenge?: string;
  /** The key, the frets and the strings are those of the lesson. */
  delta: number;
  onDelta: (delta: number) => void;
  min: number;
  max: number;
  onRegion: (min: number, max: number) => void;
  strings: number[];
  onStrings: (strings: number[]) => void;
  /** Controls of the lesson, in place of the region ones. */
  bar?: ReactNode;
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
    const tune = tuneExample(tunes[Number(choice.slice(5))]);
    const [a, b] = [Math.min(min, max), Math.max(min, max)];
    try {
      return realize(tune, a, b, { strings }, delta);
    } catch {
      return realize(tune, a, b, {}, delta);
    }
  }, [lesson, choice, files, gp, min, max, strings, delta]);
  // By layers, a song keeps the same restriction: the notes in play and the zone.
  const layer = gp ? undefined : lesson?.layer;
  const harmonyKey = JSON.stringify(base.harmony);
  const silence = useMemo(
    () => ({ harmony: base.harmony, score: { ...base.score, events: [] } }),
    [harmonyKey, base.score.durationTicks],
  );
  const material = useMemo(
    () =>
      layer
        ? // The accompaniment goes on while the student changes the layer or the zone.
          { ...base, layer, ...(guide ? {} : { ...silence, min, max }) }
        : gp || guide
          ? base
          : {
              ...base,
              score: { ...base.score, events: base.score.events.map((e) => ({ ...e, muted: true })) },
            },
    [base, gp, guide, layer, silence, min, max],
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
  const changes = useMemo(() => {
    const seen = new Map<string, HarmonySpan>();
    for (const h of base.harmony ?? []) {
      const name = chordName(h, base.root);
      if (!seen.has(name)) seen.set(name, h);
    }
    return [...seen].slice(0, 8);
  }, [base]);
  return (
    <Workbench
      className="improv-workbench"
      leftLabel="configuración"
      storageKey="fretlab.improvisation.columns"
      defaultSizes={[300, 280]}
      maxRatio={0.3}
      foldOnNarrow
      left={
        <section className="improv-setup">
          <h2>Tu tarea</h2>
          <p>{challenge ?? challenges[chapter] ?? challenges.phrasing}</p>
          <label>
            Base musical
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
          <label className="improv-upload">
            {loading ? "Leyendo…" : "Subir Guitar Pro"}
            <input
              className="sr-only"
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
          {status && <p role="status">{status}</p>}
          {!gp && (
            <label className="check">
              <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} /> Oír
              también el ejemplo
            </label>
          )}
          {changes.length > 0 && (
            <>
              <h3>{layer ? "Tus notas en cada acorde" : "Qué tocar en cada acorde"}</h3>
              <ul className="improv-chords">
                {changes.map(([name, h]) => {
                  const origin = chordOrigins(h, base.root)[0];
                  const scale =
                    origin && scaleOptions.find((s) => s.family === origin.family && s.name === origin.mode);
                  return (
                    <li key={name}>
                      <strong>{name}</strong>
                      <span>
                        {formation(h)
                          .slice(0, layer?.size)
                          .map((x) => x.note)
                          .join(" · ")}
                      </span>
                      {scale && !layer && (
                        <small>
                          {spell(h.root, 0, "1")} {scale.name.toLowerCase()}:{" "}
                          {scale.notes.map((n, i) => spell(h.root, n, String(i + 1))).join(" ")}
                        </small>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <p className="muted">
            {gp
              ? "La pista suena en su tonalidad original."
              : "Repite dos compases: en una vuelta escucha, en la siguiente responde."}
          </p>
        </section>
      }
      center={
        <section className="lesson-card improv-stage" aria-label="Instrumento para improvisar">
          {!gp && bar}
          {!gp && !bar && (
            <RegionBar
              min={min}
              max={max}
              onChange={onRegion}
              strings={strings}
              onStrings={onStrings}
              root={base.root}
              onRoot={(n) => onDelta((((delta + n - base.root) % 12) + 12) % 12)}
            />
          )}
          <Instrument
            key={choice + ":" + base.root + (bar ? "" : ":" + min + "-" + max)}
            material={material}
            improvising
            demonstrate={!gp}
            panelKey="improvisation"
            focus="practice"
          />
        </section>
      }
    />
  );
}

import { useMemo, useState, type ReactNode } from "react";
import { readLibrary, type Material } from "../session";
import { groupPieces, mainTrack } from "../pieces-of-library";
import { realize, tuneExample, tunes } from "../guided-material";
import { importGuitarPro } from "../importer";
import { chordName, type HarmonySpan } from "../harmonic-map";
import { chordOrigins, formation, spell } from "../theory";
import { scaleOptions } from "../scale-foundations";
import { RegionBar } from "./RegionBar";
import { Workbench } from "./Workbench";
import { offsetTo } from "../tonic";
import { Instrument } from "./Instrument";

export function Improvisation({
  chapter,
  lesson,
  challenge,
  tonic,
  onTonic,
  min,
  max,
  onRegion,
  strings,
  onStrings,
  bar,
}: {
  chapter: string;
  lesson?: Material;
  /** The rule of this lesson: it is easier to say something with few options. */
  challenge: string;
  /** The key, the frets and the strings are those of the lesson. */
  tonic: number;
  onTonic: (tonic: number) => void;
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
    const delta = offsetTo(tonic, tune.root);
    const [a, b] = [Math.min(min, max), Math.max(min, max)];
    try {
      return realize(tune, a, b, { strings }, delta);
    } catch {
      return realize(tune, a, b, {}, delta);
    }
  }, [lesson, choice, files, gp, min, max, strings, tonic]);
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
      choose(
        "file:" + mainTrack({ id: "", title: "", tracks: parts.map((m) => ({ name: "", material: m })) }).id,
      );
      setStatus(
        parts.length === 1
          ? "1 pista disponible en esta sesión."
          : "Una pieza con " + parts.length + " pistas en esta sesión: elige cuál practicar.",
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
          <p>{challenge}</p>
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
              {/* A Guitar Pro file is one piece: its tracks are chosen inside it. */}
              {groupPieces(files).map((p) => (
                <optgroup key={p.id} label={p.title}>
                  {p.tracks.map((t) => (
                    <option key={t.material.id} value={"file:" + t.material.id}>
                      {p.tracks.length > 1 ? t.name : t.material.title}
                    </option>
                  ))}
                </optgroup>
              ))}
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
              onRoot={onTonic}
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

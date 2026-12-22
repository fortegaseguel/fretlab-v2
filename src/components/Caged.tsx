import { useMemo, useState } from "react";
import {
  cagedNames,
  cagedOf,
  cagedShape,
  chordShapes,
  connect,
  dispositions,
  shapesMaterial,
  stringSet,
  travel,
  type Shape,
  type Texture,
} from "../chord-library";
import type { HarmonySpan } from "../harmonic-map";
import { chordName } from "../harmonic-map";
import { usePreference } from "../preferences";
import { tuning, type Material } from "../session";
import { chordDegrees, formation, pc } from "../theory";
import { rungs, scaleTriads, workshop, workshopRoutes, type RungId } from "../triad-workshop";
import { ChordDiagram } from "./ChordDiagram";
import { Fretboard } from "./Fretboard";
import { useChordSound } from "./useChordSound";

type Quality = "major" | "minor" | "dim" | "aug";
const qualities: [Quality, string, number[]][] = [
  ["major", "Mayor", [0, 4, 7]],
  ["minor", "Menor", [0, 3, 7]],
  ["dim", "Disminuida", [0, 3, 6]],
  ["aug", "Aumentada", [0, 4, 8]],
];
const views = [
  ["set", "Subir por un grupo de cuerdas"],
  ["zone", "Quedarse en una zona"],
  ["changes", "Taller en un set de cuerdas"],
  ["shapes", "Las cinco formas"],
] as const;
type View = (typeof views)[number][0];
const romans = ["I", "II", "III", "IV", "V", "VI", "VII"];
const inversion = ["Posición fundamental", "1ª inversión", "2ª inversión"];
const chordOf = (root: number, quality: Quality) => ({
  root: pc(root),
  quality: quality as HarmonySpan["quality"],
  intervals: qualities.find(([q]) => q === quality)![2],
  labels: chordDegrees[quality],
});
const nameOf = (root: number, quality: Quality, tonic?: number) =>
  chordName({ root: pc(root), quality, start: 0, end: 1, origin: "pedagogical" }, tonic);

/** Triads all over the neck: close and open, every inversion and string group, and how they connect. */
export function Caged({
  root,
  min,
  max,
  onMaterial,
}: {
  root: number;
  min: number;
  max: number;
  onMaterial: (m: Material) => void;
}) {
  const sound = useChordSound();
  const [view, setView] = usePreference<View>("triads.view", "set"),
    [quality, setQuality] = usePreference<Quality>("triads.quality", "major"),
    [layout, setLayout] = usePreference("triads.layout", "close"),
    [strings, setStrings] = usePreference("triads.strings", "3–2–1"),
    [texture, setTexture] = usePreference<Texture>("triads.texture", "both"),
    [plan, setPlan] = usePreference("triads.plan", "fourths"),
    [rung, setRung] = usePreference<RungId>("triads.rung", "root"),
    [form, setForm] = useState("E"),
    [picked, setPicked] = useState<string>(),
    [degree, setDegree] = useState<number>(),
    [touched, setTouched] = useState<{ string: number; fret: number }>();
  // Harmonizing the key: each degree of its scale gives the triad that is shown and played.
  const scale = scaleTriads(
    quality === "minor" || quality === "dim" ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11],
  ).slice(0, 7);
  const harmonize = (view === "set" || view === "zone") && degree !== undefined;
  const base = harmonize ? pc(root + scale[degree][0]) : root;
  const kind = harmonize ? scale[degree][1] : quality;
  const kinds = dispositions(3);
  const disposition = kinds.find((d) => d.id === layout) ?? kinds[0];
  const chord = chordOf(base, kind);
  const all = useMemo(
    () => chordShapes(chordOf(base, kind), disposition.drops, 0, 17),
    [base, kind, disposition],
  );
  const sets = useMemo(() => [...new Set(all.map(stringSet))].sort(), [all]);
  const set = sets.includes(strings) ? strings : sets[0];
  const inside = (s: Shape) => s.min >= min && s.max <= max;
  const plan$ = workshopRoutes.find((r) => r.id === plan) ?? workshopRoutes[0];
  const rung$ = rungs.find((r) => r.id === rung) ?? rungs[0];

  let route: { shape: Shape; chord: ReturnType<typeof chordOf>; title: string; note: string }[] = [];
  const describe = (s: Shape, c = chord) => inversion[s.bass] + " · forma " + cagedOf(s, c.root, c.intervals);
  if (view === "set")
    route = all
      .filter((s) => stringSet(s) === set && inside(s))
      .map((shape) => ({
        shape,
        chord,
        title: shape.min === shape.max ? "Traste " + shape.min : "Trastes " + shape.min + "–" + shape.max,
        note: describe(shape),
      }));
  if (view === "zone") {
    // One shape per string group, from the bass to the treble, around the same frets.
    const middle = (min + max) / 2;
    const perSet = [...sets]
      .reverse()
      .map((name) =>
        all
          .filter((s) => stringSet(s) === name && inside(s))
          .sort((a, b) => Math.abs((a.min + a.max) / 2 - middle) - Math.abs((b.min + b.max) / 2 - middle)),
      )
      .filter((l) => l.length);
    route = perSet.map(([shape]) => ({
      shape,
      chord,
      title: "Cuerdas " + stringSet(shape),
      note: describe(shape),
    }));
  }
  if (view === "changes")
    route = workshop(plan$.chords(quality), root, set, rung$.id, disposition.drops, min, max).map((st) => {
      const c = chordOf(st.root, st.quality);
      return {
        shape: st.shape,
        chord: c,
        title: nameOf(c.root, st.quality, root),
        note: describe(st.shape, c),
      };
    });
  // A note touched on the neck brings the shape that contains it.
  const reached = touched
    ? route.findIndex((r) =>
        r.shape.positions.some((p) => 6 - p.string === touched.string && p.fret === touched.fret),
      )
    : -1;
  const at = Math.max(0, reached >= 0 ? reached : route.findIndex((r, i) => i + r.shape.id === picked));
  const current = route[at] as (typeof route)[number] | undefined;
  const moved = route.slice(1).map((r, i) => {
    const before = route[i].shape.positions;
    const held = r.shape.positions.filter((p) => before.some((q) => q.midi === p.midi)).length;
    const most = Math.max(...r.shape.positions.map((p, j) => Math.abs(p.midi - before[j].midi)));
    return { held, most, total: travel(route[i].shape, r.shape) };
  });
  // The form an octave higher when it does not fit in the region the person chose.
  const octaves = ["C", "A", "G", "E", "D"].includes(form)
    ? [0, 12].map((o) => cagedShape(form, root, chord.intervals, o)).filter((p) => p.length)
    : [];
  const fits = (p: { fret: number }[]) => p.every((x) => x.fret >= min && x.fret <= max);
  const whole = octaves.find(fits) ?? octaves[0] ?? [];
  const notes = formation({ root: base, quality: kind, start: 0, end: 1, origin: "pedagogical" });
  const names = new Map(notes.map((n) => [pc(base + n.semitones), n.note]));
  const name = nameOf(base, kind, root);
  const frets = whole.map((p) => p.fret);
  const span = whole.length ? [Math.max(0, Math.min(...frets) - 1), Math.max(...frets, 4) + 1] : [0, 12];
  const showing =
    view === "shapes"
      ? whole
      : view === "changes" || !current
        ? (current?.shape.positions ?? [])
        : current.shape.positions;
  const shownChord = view === "changes" && current ? current.chord : chord;
  return (
    <div className="caged-tool">
      <h2>Tríadas por el mástil</h2>
      <div className="reference-tabs" role="group" aria-label="Qué trabajar">
        {views.map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="controls">
        {(view !== "changes" || plan$.group === "Ciclos") && (
          <label>
            Tríada
            <select value={quality} onChange={(e) => setQuality(e.target.value as Quality)}>
              {qualities.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        {view === "changes" && (
          <label>
            Recorrido
            <select value={plan$.id} onChange={(e) => setPlan(e.target.value)}>
              {(["Ciclos", "Campos armónicos", "Progresiones"] as const).map((group) => (
                <optgroup key={group} label={group}>
                  {workshopRoutes
                    .filter((r) => r.group === group)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        {view !== "shapes" && (
          <label>
            Disposición
            <select value={disposition.id} onChange={(e) => setLayout(e.target.value)}>
              {kinds.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {(view === "set" || view === "changes") && (
          <label>
            Cuerdas
            <select value={set} onChange={(e) => setStrings(e.target.value)}>
              {sets.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {(view === "set" || view === "zone") && (
        <div className="reference-tabs degree-tabs" role="group" aria-label="Armonizar la escala">
          <button aria-pressed={degree === undefined} onClick={() => setDegree(undefined)}>
            Solo {nameOf(root, quality, root)}
          </button>
          {scale.map(([offset, q], i) => (
            <button
              key={i}
              aria-pressed={degree === i}
              onClick={() => {
                setDegree(i);
                setTouched(undefined);
              }}
            >
              <small>{romans[i]}</small> {nameOf(pc(root + offset), q, root)}
            </button>
          ))}
        </div>
      )}
      {view === "changes" && (
        <div className="reference-tabs" role="group" aria-label="Peldaño">
          {rungs.map((r) => (
            <button key={r.id} aria-pressed={rung$.id === r.id} onClick={() => setRung(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      )}
      <p>
        {view === "set"
          ? "El mismo acorde, " +
            name +
            ", sube por las cuerdas " +
            set +
            ". El bajo recorre " +
            notes.map((n) => n.note).join(", ") +
            ": cada inversión empieza donde termina la anterior."
          : view === "zone"
            ? name +
              " entre los trastes " +
              min +
              " y " +
              max +
              ". La mano no viaja: cambia el grupo de cuerdas. Dos grupos vecinos comparten dos notas, y esa es la bisagra."
            : view === "changes"
              ? plan$.about + " " + rung$.about
              : "El acorde completo en cinco posiciones. Las tríadas de tres cuerdas son trozos de estas formas."}
        {view !== "shapes" && " " + disposition.about}
      </p>
      {view === "shapes" ? (
        <div className="reference-tabs" role="group" aria-label="Forma">
          {cagedNames.map((s) => (
            <button key={s} aria-pressed={form === s} onClick={() => setForm(s)}>
              Forma {s}
            </button>
          ))}
        </div>
      ) : route.length ? (
        <div className={view === "changes" ? "chord-row strip" : "chord-row"}>
          {route.map((r, i) => (
            <button
              key={i + r.shape.id}
              aria-pressed={at === i}
              onClick={() => {
                setPicked(i + r.shape.id);
                setTouched(undefined);
                sound(r.shape.positions.map((p) => p.midi));
              }}
            >
              <strong>{r.title}</strong>
              <ChordDiagram shape={r.shape} name={r.title} />
              <span>{r.note}</span>
              {i > 0 && view !== "set" && (
                <small>
                  {moved[i - 1].held
                    ? moved[i - 1].held + (moved[i - 1].held === 1 ? " nota se queda" : " notas se quedan")
                    : "Todas se mueven"}
                </small>
              )}
            </button>
          ))}
        </div>
      ) : (
        <p role="status">
          Aquí no hay un recorrido completo entre los trastes {min} y {max}. Amplía la región o cambia el
          grupo de cuerdas.
        </p>
      )}
      <Fretboard
        start={view === "shapes" && !fits(whole) ? Math.min(min, span[0]) : min}
        end={view === "shapes" && !fits(whole) ? Math.max(max, span[1]) : max}
        tuning={tuning}
        root={shownChord.root}
        notes={new Set(shownChord.intervals.map((n) => pc(n + shownChord.root)))}
        names={view === "changes" ? new Map() : names}
        chosenPositions={showing.map((p) => ({ string: 6 - p.string, fret: p.fret }))}
        active={[]}
        onNote={(midi, string, fret) => {
          // In the scale, the note becomes the chord built on it; outside it, it only sounds.
          const d =
            view === "set" || view === "zone" ? scale.findIndex(([o]) => pc(root + o) === pc(midi)) : -1;
          if (d < 0) return sound([midi]);
          setDegree(d);
          setTouched({ string, fret });
          const c = chordOf(pc(root + scale[d][0]), scale[d][1]);
          const shape = chordShapes(c, disposition.drops, 0, 17).find(
            (s) =>
              (view === "zone" || stringSet(s) === set) &&
              s.positions.some((p) => 6 - p.string === string && p.fret === fret),
          );
          sound(shape ? shape.positions.map((p) => p.midi) : [midi]);
        }}
      />
      {view === "shapes" ? (
        <div className="controls">
          <button className="primary" onClick={() => sound(whole.map((p) => p.midi).sort((a, b) => a - b))}>
            Oír la forma {form}
          </button>
        </div>
      ) : (
        <div className="controls">
          <label>
            Tocar
            <select value={texture} onChange={(e) => setTexture(e.target.value as Texture)}>
              <option value="both">Acorde y arpegio</option>
              <option value="block">Solo acordes</option>
              <option value="arpeggio">Solo arpegio</option>
            </select>
          </label>
          <button
            className="primary"
            disabled={!route.length}
            onClick={() =>
              onMaterial(
                shapesMaterial(
                  view === "changes"
                    ? plan$.label +
                        " en " +
                        nameOf(root, "major") +
                        " · cuerdas " +
                        set +
                        " · " +
                        rung$.label.slice(4)
                    : name + (view === "set" ? " · cuerdas " + set : " · trastes " + min + "–" + max),
                  root,
                  // There and back, so that the way down is practised as well.
                  view === "changes" ? route : [...route, ...route.slice(0, -1).reverse()],
                  texture,
                ),
              )
            }
          >
            Practicar este recorrido
          </button>
        </div>
      )}
    </div>
  );
}

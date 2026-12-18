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
  ["changes", "Cambiar de acorde sin saltar"],
  ["shapes", "Las cinco formas"],
] as const;
type View = (typeof views)[number][0];
const progressions: [string, string, [number, Quality][]][] = [
  [
    "145",
    "I – IV – V – I",
    [
      [0, "major"],
      [5, "major"],
      [7, "major"],
      [0, "major"],
    ],
  ],
  [
    "1645",
    "I – vi – IV – V",
    [
      [0, "major"],
      [9, "minor"],
      [5, "major"],
      [7, "major"],
    ],
  ],
  [
    "251",
    "ii – V – I – vi",
    [
      [2, "minor"],
      [7, "major"],
      [0, "major"],
      [9, "minor"],
    ],
  ],
  [
    "minor",
    "i – iv – V – i",
    [
      [0, "minor"],
      [5, "minor"],
      [7, "major"],
      [0, "minor"],
    ],
  ],
  [
    "modal",
    "i – ♭VII – ♭VI – V",
    [
      [0, "minor"],
      [10, "major"],
      [8, "major"],
      [7, "major"],
    ],
  ],
  [
    "passing",
    "I – ♯I° – ii – V",
    [
      [0, "major"],
      [1, "dim"],
      [2, "minor"],
      [7, "major"],
    ],
  ],
  [
    "diatonic",
    "I – ii – iii – IV – V – vi – vii° – I",
    [
      [0, "major"],
      [2, "minor"],
      [4, "minor"],
      [5, "major"],
      [7, "major"],
      [9, "minor"],
      [11, "dim"],
      [0, "major"],
    ],
  ],
];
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
    [plan, setPlan] = usePreference("triads.plan", "145"),
    [form, setForm] = useState("E"),
    [picked, setPicked] = useState<string>();
  const kinds = dispositions(3);
  const disposition = kinds.find((d) => d.id === layout) ?? kinds[0];
  const chord = chordOf(root, quality);
  const all = useMemo(() => {
    const list = chordShapes(chordOf(root, quality), disposition.drops, 0, 17);
    return list;
  }, [root, quality, disposition]);
  const sets = useMemo(() => [...new Set(all.map(stringSet))].sort(), [all]);
  const set = sets.includes(strings) ? strings : sets[0];
  const inside = (s: Shape) => s.min >= min && s.max <= max;
  const steps = progressions.find(([id]) => id === plan)![2];

  let route: { shape: Shape; chord: ReturnType<typeof chordOf>; title: string; note: string }[] = [];
  const describe = (s: Shape, c = chord) => inversion[s.bass] + " · forma " + cagedOf(s, c.root, c.intervals);
  if (view === "set")
    route = all
      .filter((s) => stringSet(s) === set)
      .map((shape) => ({
        shape,
        chord,
        title: "Trastes " + shape.min + "–" + shape.max,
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
  if (view === "changes") {
    const options = steps.map(([offset, q]) =>
      chordShapes(chordOf(root + offset, q), disposition.drops, min, max).filter((s) => stringSet(s) === set),
    );
    route = connect(options).map((shape, i) => {
      const c = chordOf(root + steps[i][0], steps[i][1]);
      return { shape, chord: c, title: nameOf(c.root, steps[i][1], root), note: describe(shape, c) };
    });
  }
  const at = Math.max(
    0,
    route.findIndex((r, i) => i + r.shape.id === picked),
  );
  const current = route[at] as (typeof route)[number] | undefined;
  const moved = route.slice(1).map((r, i) => {
    const before = route[i].shape.positions;
    const held = r.shape.positions.filter((p) => before.some((q) => q.midi === p.midi)).length;
    const most = Math.max(...r.shape.positions.map((p, j) => Math.abs(p.midi - before[j].midi)));
    return { held, most, total: travel(route[i].shape, r.shape) };
  });
  const whole = ["C", "A", "G", "E", "D"].includes(form)
    ? cagedShape(form, root, chord.intervals).length
      ? cagedShape(form, root, chord.intervals)
      : cagedShape(form, root, chord.intervals, 12)
    : [];
  const notes = formation({ root, quality, start: 0, end: 1, origin: "pedagogical" });
  const names = new Map(notes.map((n) => [pc(root + n.semitones), n.note]));
  const name = nameOf(root, quality);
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
        {view !== "changes" && (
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
            Progresión
            <select value={plan} onChange={(e) => setPlan(e.target.value)}>
              {progressions.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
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
              ? "Cada acorde usa la inversión más cercana a la anterior dentro de los trastes " +
                min +
                "–" +
                max +
                ". Mira qué nota se queda quieta antes de mover las otras."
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
        <div className="chord-row">
          {route.map((r, i) => (
            <button
              key={i + r.shape.id}
              aria-pressed={at === i}
              onClick={() => {
                setPicked(i + r.shape.id);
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
        start={view === "shapes" ? span[0] : view === "set" ? 0 : min}
        end={view === "shapes" ? span[1] : view === "set" ? 17 : max}
        tuning={tuning}
        root={shownChord.root}
        notes={new Set(shownChord.intervals.map((n) => pc(n + shownChord.root)))}
        names={view === "changes" ? new Map() : names}
        chosenPositions={showing.map((p) => ({ string: 6 - p.string, fret: p.fret }))}
        active={[]}
        onNote={(n) => sound([n])}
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
                    ? "Progresión en " + name + " · cuerdas " + set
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

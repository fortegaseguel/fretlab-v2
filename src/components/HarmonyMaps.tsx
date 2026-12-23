import { useEffect, useRef, useState } from "react";
import { chordShapes, type Shape } from "../chord-library";
import { chordName, formulas, spellIn } from "../harmonic-map";
import { circleProgressions, walkTo } from "../circle-path";
import { FifthsCircle } from "./FifthsCircle";
import {
  brightness,
  chordScales,
  circleDegrees,
  insideChords,
  overBass,
  parallelModes,
  scaleDegrees,
  scalePosition,
  voiceLeading,
  waysHome,
  type Inside,
} from "../harmony-maps";
import { usePreference } from "../preferences";
import { pc } from "../theory";
import { tuning } from "../session";
import { ChordDiagram } from "./ChordDiagram";
import { Fretboard } from "./Fretboard";
import { TryLesson } from "./TryLesson";
import { lessonsAbout, mapWords } from "../lesson-finder";
import { useChordSound } from "./useChordSound";

export const mapViews = [
  ["inside", "Acordes dentro de acordes"],
  ["scales", "Acorde → escala"],
  ["ways", "Caminos a casa"],
  ["circle", "Círculo en grados"],
  ["modes", "Modos paralelos"],
] as const;
export type MapView = (typeof mapViews)[number][0];

const name = (root: number, tonic: number) => spellIn(pc(root), tonic);
/** Close voicing around middle C, for listening. */
const voiced = (root: number, intervals: number[]) => intervals.map((n) => 48 + pc(root) + n);

/** Harmony at a glance: what sounds inside what, which scale fits, how to get home, and where it all lives. */
export function HarmonyMaps({
  root,
  onRoot,
  view: asked,
}: {
  root: number;
  onRoot: (n: number) => void;
  view?: MapView;
}) {
  const sound = useChordSound();
  const [stored, setStored] = usePreference<MapView>("maps.view", "inside");
  // A lesson may open a given map; after that the person chooses.
  const [view, setLocal] = useState<MapView>(asked ?? stored);
  const setView = (v: MapView) => {
    setLocal(v);
    setStored(v);
  };
  return (
    <div className="harmony-maps">
      <div className="controls">
        <label>
          Tonalidad
          <select value={root} onChange={(e) => onRoot(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {spellIn(i, i)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="reference-tabs" role="group" aria-label="Qué mapa">
        {mapViews.map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <TryLesson lessons={lessonsAbout(mapWords[view])} />
      {view === "inside" && <InsideView root={root} sound={sound} />}
      {view === "scales" && <ScalesView root={root} sound={sound} />}
      {view === "ways" && <WaysView root={root} sound={sound} />}
      {view === "circle" && <CircleView root={root} onRoot={onRoot} sound={sound} />}
      {view === "modes" && <ModesView root={root} sound={sound} />}
    </div>
  );
}
type Sound = ReturnType<typeof useChordSound>;

function InsideView({ root, sound }: { root: number; sound: Sound }) {
  const [family, setFamily] = usePreference<Inside["family"]>("maps.family", "Mayor");
  const families = [...new Set(insideChords.map((c) => c.family))];
  return (
    <>
      <p>
        Muchos acordes grandes son un acorde pequeño que ya sabes tocar, puesto sobre otro bajo. Si el bajista
        toca la fundamental, tú puedes tocar solo lo de arriba y el acorde grande suena igual.
      </p>
      <div className="reference-tabs degree-tabs" role="group" aria-label="Familia">
        {families.map((f) => (
          <button key={f} aria-pressed={family === f} onClick={() => setFamily(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="map-cards">
        {insideChords
          .filter((c) => c.family === family)
          .map((c) => {
            const upperRoot = pc(root + c.upper.offset);
            const upper = name(upperRoot, root) + c.upper.suffix;
            const shape: Shape | undefined = chordShapes(
              {
                root: upperRoot,
                intervals: c.upper.intervals,
                labels: overBass(
                  c.upper.intervals.map((n) => n + upperRoot),
                  root,
                ),
              },
              c.upper.intervals.length === 4 ? [2] : [],
              4,
              10,
            ).sort((a, b) => a.strings[0] - b.strings[0] || a.min - b.min)[0];
            return (
              <article key={c.result + c.upper.offset} className="map-card">
                <h3>
                  {upper} <span>sobre</span> {name(root, root)} <span>=</span> {name(root, root)}
                  {c.result}
                </h3>
                <p className="map-degrees">
                  {overBass(
                    c.upper.intervals.map((n) => n + upperRoot),
                    root,
                  ).join(" · ")}
                </p>
                {shape && <ChordDiagram shape={shape} name={upper} />}
                <p>{c.about}</p>
                <div className="controls">
                  <button onClick={() => sound(voiced(upperRoot, c.upper.intervals))}>Solo {upper}</button>
                  <button
                    className="primary"
                    onClick={() => sound([36 + pc(root), ...voiced(upperRoot, c.upper.intervals)])}
                  >
                    Con el bajo
                  </button>
                </div>
              </article>
            );
          })}
      </div>
    </>
  );
}

function ScalesView({ root, sound }: { root: number; sound: Sound }) {
  const [picked, setPicked] = useState({ row: 0, scale: 0 });
  const [anchor, setAnchor] = usePreference<0 | 1>("maps.scale-anchor", 0);
  const row = chordScales[picked.row] ?? chordScales[0];
  const scale = row.scales[picked.scale] ?? row.scales[0];
  const place = scalePosition(root, scale.notes, tuning, anchor);
  const degrees = scaleDegrees(scale.notes);
  const chordName = name(root, root) + (row.suffix.startsWith("/") ? "/" + name(root + 4, root) : row.suffix);
  return (
    <>
      <p>
        Una o dos escalas por acorde, y de dónde salen. No es una regla: es el punto de partida que suena
        seguro. Elige una escala: suena sobre su acorde y la ves digitada en una posición.
      </p>
      <div className="scale-fingering">
        <div className="controls">
          <strong>
            {name(root, root)} {scale.name.toLowerCase()} <span>sobre {chordName}</span>
          </strong>
          <div className="reference-tabs" role="group" aria-label="Posición">
            <button aria-pressed={anchor === 0} onClick={() => setAnchor(0)}>
              Fundamental en la 6.ª
            </button>
            <button aria-pressed={anchor === 1} onClick={() => setAnchor(1)}>
              Fundamental en la 5.ª
            </button>
          </div>
          <button
            onClick={() =>
              sound(
                [...place.positions, ...place.positions.slice(0, -1).reverse()].map((p) => p.midi),
                "line",
              )
            }
          >
            Oír la posición
          </button>
        </div>
        <Fretboard
          start={place.min}
          end={place.max}
          tuning={tuning}
          root={pc(root)}
          notes={new Set(scale.notes.map((n) => pc(root + n)))}
          names={
            new Map(
              scale.notes.map((n, i) => [pc(root + n), spellIn(pc(root + n), root) + " · " + degrees[i]]),
            )
          }
          chosenPositions={place.positions.map((p) => ({ string: p.string, fret: p.fret }))}
          active={[]}
          onNote={(midi) => sound([midi])}
        />
      </div>
      <table className="map-table">
        <thead>
          <tr>
            <th>Acorde</th>
            <th>Escala</th>
            <th>Cómo suena</th>
          </tr>
        </thead>
        <tbody>
          {chordScales.map((c, ri) => (
            <tr key={c.suffix} className={picked.row === ri ? "picked" : ""}>
              <th scope="row">
                {name(root, root)}
                {c.suffix.startsWith("/") ? "/" + name(root + 4, root) : c.suffix}
              </th>
              <td>
                {c.scales.map((s, si) => (
                  <button
                    key={s.name}
                    className="link"
                    aria-pressed={picked.row === ri && picked.scale === si}
                    onClick={() => {
                      setPicked({ row: ri, scale: si });
                      sound([
                        voiced(root, c.intervals),
                        s.notes.map((n) => 60 + pc(root) + n).concat(72 + pc(root)),
                      ]);
                    }}
                  >
                    {name(root, root)} {s.name.toLowerCase()}
                    {s.from && <small> · {s.from}</small>}
                  </button>
                ))}
              </td>
              <td>{c.color}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function WaysView({ root, sound }: { root: number; sound: Sound }) {
  const [picked, setPicked] = useState(0);
  const target = [0, 4, 7, 11];
  const way = waysHome[picked];
  const notes = way.intervals.map(
    (n) => 60 + pc(root + way.offset) + (n % 12) - (pc(root + way.offset) > 6 ? 12 : 0),
  );
  const lines = voiceLeading(
    notes,
    target.map((n) => 60 + pc(root) + n),
  );
  const H = 34;
  return (
    <>
      <p>
        Muchos acordes llevan a {name(root, root)}maj7. Cambian el color del camino, no el destino. Elige uno:
        las flechas dicen a dónde va cada nota, casi siempre medio tono.
      </p>
      <div className="ways-map">
        <svg viewBox={`0 0 420 ${waysHome.length * H + 10}`} role="img" aria-label="Caminos hacia la tónica">
          {waysHome.map((w, i) => {
            const y = 20 + i * H;
            return (
              <g key={w.label} className={i === picked ? "on" : ""} onClick={() => setPicked(i)}>
                <rect x="4" y={y - 14} width="150" height="26" rx="13" />
                <text x="16" y={y + 4}>
                  {w.label} · {name(root + w.offset, root)}
                  {w.suffix}
                </text>
                <path
                  d={`M156 ${y} C 250 ${y}, 260 ${(waysHome.length * H) / 2}, 318 ${(waysHome.length * H) / 2 + 4}`}
                />
              </g>
            );
          })}
          <g className="home">
            <rect x="320" y={(waysHome.length * H) / 2 - 12} width="96" height="32" rx="16" />
            <text x="334" y={(waysHome.length * H) / 2 + 9}>
              {name(root, root)}maj7
            </text>
          </g>
        </svg>
        <div>
          <h3>
            {name(root + way.offset, root)}
            {way.suffix} → {name(root, root)}maj7
          </h3>
          <p>{way.about}</p>
          <ul className="voice-lines">
            {lines.map((l, i) => (
              <li key={i}>
                {name(l.from, root)} → {name(l.to, root)}{" "}
                <small>
                  {l.semitones === 0
                    ? "se queda"
                    : (l.semitones > 0 ? "sube " : "baja ") +
                      (Math.abs(l.semitones) === 1
                        ? "medio tono"
                        : Math.abs(l.semitones) === 2
                          ? "un tono"
                          : Math.abs(l.semitones) + " semitonos")}
                </small>
              </li>
            ))}
          </ul>
          <button className="primary" onClick={() => sound([notes, target.map((n) => 60 + pc(root) + n)])}>
            Oír el camino
          </button>
        </div>
      </div>
    </>
  );
}

function CircleView({ root, onRoot, sound }: { root: number; onRoot: (n: number) => void; sound: Sound }) {
  const [what, setWhat] = usePreference<"modes" | "progressions">("maps.circle", "modes");
  return (
    <>
      <div className="reference-tabs degree-tabs" role="group" aria-label="Qué ver en el círculo">
        <button aria-pressed={what === "modes"} onClick={() => setWhat("modes")}>
          Modos
        </button>
        <button aria-pressed={what === "progressions"} onClick={() => setWhat("progressions")}>
          Progresiones
        </button>
      </div>
      {what === "modes" ? (
        <ModeCircle root={root} sound={sound} />
      ) : (
        <ProgressionCircle root={root} onRoot={onRoot} sound={sound} />
      )}
    </>
  );
}

/** Famous progressions walking around the circle; the chord that sounds lights up. */
function ProgressionCircle({
  root,
  onRoot,
  sound,
}: {
  root: number;
  onRoot: (n: number) => void;
  sound: Sound;
}) {
  // Your own walk is kept in degrees, so it follows the key when the ring turns.
  const [walk, setWalk] = useState<number[]>([]);
  const own = walk.reduce((h, d) => walkTo(h, root, d), [] as ReturnType<typeof walkTo>);
  const all = [
    ...circleProgressions(root),
    {
      name: "Tu camino",
      text: walk.length
        ? "Toca otro punto para seguir caminando. La flecha te dice cuántos pasos das y hacia qué lado."
        : "Toca los puntos del círculo para armar tu propia progresión, acorde por acorde.",
      harmony: own,
    },
  ];
  const [which, setWhich] = usePreference("maps.circle-progression", 1);
  const p = all[which] ?? all[1];
  const [current, setCurrent] = useState<number | undefined>(undefined);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const play = (from = 0) => {
    timers.current.forEach(clearTimeout);
    timers.current = p.harmony.slice(from).map((h, i) =>
      window.setTimeout(() => {
        setCurrent(from + i);
        sound(voiced(h.root, formulas[h.quality]));
      }, i * 1100),
    );
    timers.current.push(
      window.setTimeout(() => setCurrent(undefined), (p.harmony.length - from) * 1100 + 400),
    );
  };
  return (
    <>
      <p>
        Cada acorde es un punto del círculo, en grados de la tonalidad. Un paso hacia la izquierda es una
        quinta abajo: la fuerza que lleva a casa. Elige una progresión y escucha cómo camina.
      </p>
      <div className="reference-tabs degree-tabs" role="group" aria-label="Progresión">
        {all.map((q, i) => (
          <button
            key={q.name}
            aria-pressed={i === which}
            onClick={() => {
              setWhich(i);
              setCurrent(undefined);
            }}
          >
            {q.name}
          </button>
        ))}
      </div>
      <FifthsCircle
        harmony={p.harmony}
        tonic={root}
        current={current}
        onChord={(i) => {
          setCurrent(i);
          sound(voiced(p.harmony[i].root, formulas[p.harmony[i].quality]));
        }}
        onTonic={onRoot}
        onPoint={
          p.name === "Tu camino"
            ? (d) => {
                const h = walkTo(own, root, d);
                setWalk([...walk, d]);
                setCurrent(h.length - 1);
                sound(voiced(h[h.length - 1].root, formulas[h[h.length - 1].quality]));
              }
            : undefined
        }
      />
      <p>{p.text}</p>
      <div className="controls">
        <button className="primary" onClick={() => play()}>
          Oír {p.name}
        </button>
        {p.name === "Tu camino" && walk.length > 0 && (
          <button
            onClick={() => {
              setWalk([]);
              setCurrent(undefined);
            }}
          >
            Empezar de nuevo
          </button>
        )}
        <span className="muted">{p.harmony.map((h) => chordName(h, root)).join(" – ")}</span>
      </div>
    </>
  );
}

function ModeCircle({ root, sound }: { root: number; sound: Sound }) {
  const [modeIndex, setMode] = usePreference("maps.mode", 1);
  const mode = brightness[modeIndex] ?? brightness[1];
  const R = 110,
    C = 140;
  const at = (i: number) => {
    const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
    return [C + R * Math.cos(a), C + R * Math.sin(a)];
  };
  const inside = circleDegrees.map((d, i) => ({ ...d, i })).filter((d) => mode.notes.includes(d.n));
  return (
    <>
      <p>
        El círculo de quintas sin memorizar armaduras: cada punto es una distancia desde casa. Hacia la
        derecha las notas son más claras (5, 2, 6, 3, 7, ♯4); hacia la izquierda, más oscuras (4, ♭7, ♭3, ♭6,
        ♭2). Cada modo es una figura: cuanto más gira hacia la derecha, más brilla.
      </p>
      <div className="reference-tabs degree-tabs" role="group" aria-label="Modo">
        {brightness.map((m, i) => (
          <button key={m.name} aria-pressed={modeIndex === i} onClick={() => setMode(i)}>
            {m.name}
          </button>
        ))}
      </div>
      <div className="circle-map">
        <svg viewBox="0 0 280 280" role="img" aria-label={"Círculo de quintas en grados · " + mode.name}>
          <polygon points={inside.map((d) => at(d.i).join(",")).join(" ")} />
          {circleDegrees.map((d, i) => {
            const [x, y] = at(i);
            const on = mode.notes.includes(d.n);
            return (
              <g
                key={d.n}
                className={(on ? "on" : "") + (i > 0 && i <= 6 ? " bright" : i > 6 ? " dark" : " home")}
                onClick={() => sound([60 + pc(root + d.n)])}
              >
                <circle cx={x} cy={y} r="19" />
                <text x={x} y={y - 2}>
                  {d.name}
                </text>
                <text x={x} y={y + 11} className="note">
                  {spellIn(pc(root + d.n), root)}
                </text>
              </g>
            );
          })}
        </svg>
        <div>
          <h3>
            {name(root, root)} {mode.name.toLowerCase()}
          </h3>
          <table className="map-table compact">
            <tbody>
              <tr>
                <th scope="row">Grados</th>
                {mode.notes.map((n) => (
                  <td key={n}>
                    {n === 6 && mode.notes.includes(1) ? "♭5" : circleDegrees.find((d) => d.n === n)!.name}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Notas</th>
                {mode.notes.map((n) => (
                  <td key={n}>{spellIn(pc(root + n), root)}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <button
            className="primary"
            onClick={() => sound(mode.notes.map((n) => 60 + pc(root) + n).concat(72 + pc(root)), "line")}
          >
            Oír {mode.name.toLowerCase()}
          </button>
        </div>
      </div>
    </>
  );
}

function ModesView({ root, sound }: { root: number; sound: Sound }) {
  const modes = parallelModes(root);
  return (
    <>
      <p>
        Los siete modos sobre la misma tónica, del más claro al más oscuro. La fila del jónico es tu tonalidad
        mayor; en las demás, lo marcado es lo que cambia. Esos acordes son los que puedes pedir prestados.
      </p>
      <div className="map-scroll">
        <table className="map-table modes">
          <tbody>
            {modes.map((m) => (
              <tr key={m.name} className={m.name === "Jónico" ? "home" : ""}>
                <th scope="row">{m.name}</th>
                {m.chords.map((c, i) => (
                  <td key={i} className={c.borrowed ? "borrowed" : ""}>
                    <button onClick={() => sound(voiced(c.root, c.intervals))}>
                      <small>{c.roman}</small>
                      {c.name}
                      {c.suffix}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

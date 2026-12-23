import { conceptsIn } from "../concepts";
import type { HarmonySpan } from "../harmonic-map";
import { chordName } from "../harmonic-map";
import { openReference } from "../reference";
import { scaleOptions } from "../scale-foundations";
import { scaleOrigin } from "../scale-lore";
import { chordOrigins } from "../theory";
import { conceptLessons, scaleLessons } from "../lesson-finder";
import { TryLesson } from "./TryLesson";

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    // The lessons name scales in both genders: frigio and frigia dominante.
    .replace(/(oni|ori|igi|idi|eoli|ocri)a\b/g, "$1o");
/** Scales named in the text of the lesson, longest name first so that «lidio dominante» wins. */
export function scalesIn(text: string) {
  let rest = plain(text);
  return [...scaleOptions]
    .sort((a, b) => b.name.length - a.name.length)
    .filter((s) => {
      const name = plain(s.name);
      if (!rest.includes(name)) return false;
      rest = rest.replaceAll(name, " ");
      return true;
    });
}

/** What else is worth knowing about this example, without leaving it. */
export function MoreAbout({
  text,
  root,
  harmony,
  here,
}: {
  text: string;
  root: number;
  harmony: HarmonySpan[];
  /** The lesson open now, left out of «Probar en otra lección». */
  here?: { chapter: string; unit: number };
}) {
  const ideas = conceptsIn(text);
  const named = scalesIn(text).slice(0, 4);
  const chords = [...new Map(harmony.map((h) => [chordName(h, root), h])).entries()].slice(0, 6);
  const rows = chords.flatMap(([name, h]) => {
    const all = chordOrigins(h, root);
    // A scale named by the lesson weighs more than the first one that fits.
    const origin =
      (h.quality === "dim7" && all.find((o) => o.degree === "VII")) ||
      all.find((o) => named.some((s) => s.name === o.mode && s.family === o.family)) ||
      all[0];
    const scale = origin && scaleOptions.find((s) => s.family === origin.family && s.name === origin.mode);
    return scale ? [{ name, h, scale, origin: scaleOrigin(h.root, scale.id) }] : [];
  });
  if (!ideas.length && !rows.length) return null;
  // Other lessons where the same scales and ideas are at work, the most fitting of each first.
  const seen = new Set<string>();
  const others = [...named.map((s) => scaleLessons(s.name, 3)), ...ideas.map((c) => conceptLessons(c, 3))]
    .flatMap((list) =>
      list.filter((l) => !(here && l.chapter === here.chapter && l.unit === here.unit)).slice(0, 2),
    )
    .filter((l) => !seen.has(l.chapter + l.unit) && seen.add(l.chapter + l.unit))
    .slice(0, 5);
  return (
    <details className="more-about">
      <summary>Más sobre esto</summary>
      {rows.length > 0 && (
        <>
          <h3>De dónde sale cada sonido</h3>
          <ul>
            {rows.map((r) => (
              <li key={r.name}>
                <strong>{r.name}</strong> <span>{r.origin.sentence}</span>{" "}
                <button
                  className="link"
                  onClick={() => openReference({ tab: "scales", scale: r.scale.id, root: r.h.root })}
                >
                  Ver escala
                </button>
                <button
                  className="link"
                  onClick={() => openReference({ tab: "chords", scale: r.scale.id, root: r.h.root })}
                >
                  Ver acordes
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {(ideas.length > 0 || named.length > 0) && (
        <>
          <h3>Para consultar</h3>
          <div className="controls">
            {named.map((s) => (
              <button
                key={s.id}
                onClick={() =>
                  openReference({
                    tab: "scales",
                    scale: s.id,
                    root: rows.find((r) => r.scale.id === s.id)?.h.root ?? root,
                  })
                }
              >
                {s.name}
              </button>
            ))}
            {ideas.some((c) => c.id === "interchange") && (
              <button onClick={() => openReference({ tab: "borrow", root })}>
                Mapa de acordes prestados
              </button>
            )}
            {ideas.map((c) => (
              <button key={c.id} onClick={() => openReference({ tab: "concepts", concept: c.id, root })}>
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}
      <TryLesson lessons={others} label="Probar en otra lección" />
    </details>
  );
}

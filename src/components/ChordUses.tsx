import {
  chordContext,
  oneNoteAway,
  roleHints,
  roleNames,
  voicePath,
  waysIn,
  type ChordUse,
  type OtherPlace,
  type Step,
} from "../chord-functions";
import type { LibraryChord, Sonority } from "../chord-library";

/** A short progression that can be heard. The chosen chord stands out. */
function Path({ path, onPlay }: { path: Step[]; onPlay: (chords: number[][]) => void }) {
  return (
    <button className="chord-path" onClick={() => onPlay(voicePath(path))} title="Escuchar la progresión">
      <span aria-hidden="true">▶</span>
      <span className="sr-only">Escuchar </span>
      {path.map((c, i) => (
        <span key={i} data-here={c.here || undefined}>
          {c.name}
        </span>
      ))}
    </button>
  );
}

/** What the chosen chord is for: in this scale, with the same notes from another centre, and outside. */
export function ChordUses({
  chord,
  use,
  sonority,
  scale,
  onPlay,
}: {
  chord: LibraryChord;
  use: ChordUse;
  sonority: Sonority;
  /** Pitch classes of the scale that is open. */
  scale: number[];
  onPlay: (chords: number[][]) => void;
}) {
  // Without its third the chord keeps the place of its degree, but not its notes.
  const open = ["sus4", "quartal"].includes(sonority.id);
  const { context, places } = chordContext(chord, sonority, scale);
  const others = places.filter((p) => p.outside || !use.key.startsWith(p.key));
  const groups: [string, string, OtherPlace[]][] = [
    [
      "Las mismas notas, otra casa",
      "Son las notas de tu escala, pero descansando en otro sitio. No tienes que aprender nada nuevo.",
      others.filter((p) => p.sameNotes && !p.outside),
    ],
    [
      "En otra tonalidad",
      "Aquí pertenece a una escala distinta. Te sirve para cambiar de tonalidad con él.",
      others.filter((p) => !p.sameNotes && !p.outside),
    ],
    [
      "Prestado, sustituto o de paso",
      "No es de la tonalidad. Entra un momento, da color y vuelve a casa.",
      others.filter((p) => p.outside),
    ],
  ];
  return (
    <section className="chord-uses" aria-label={"Para qué sirve " + chord.name}>
      <h3>Para qué sirve {chord.name}</h3>
      <p className="chord-role" role="status">
        <strong data-role={use.role}>{roleNames[use.role]}</strong> en {use.key}: {roleHints[use.role]}.
      </p>
      <p>
        {!open && use.what} {use.when}
        {use.next.length > 0 && <> Suele ir a {use.next.join(" o ")}.</>}
      </p>
      {use.mother && (
        <p>
          En {use.mother.key}, su escala madre, es el {use.mother.degree} grado:{" "}
          {roleNames[use.mother.role].toLowerCase()}. {!open && use.mother.what}
        </p>
      )}
      <p>{context}</p>
      {groups.map(
        ([title, about, list]) =>
          list.length > 0 && (
            <details key={title} open>
              <summary>{title}</summary>
              <p className="muted">{about}</p>
              <ul>
                {list.map((p) => (
                  <li key={p.degree + p.key + p.note}>
                    <strong>
                      {p.degree} de {p.key}
                    </strong>
                    <span>
                      {p.outside ?? roleNames[p.role]} · {p.note}
                      {p.written && " · se escribe " + p.written}
                    </span>
                    <Path path={p.path} onPlay={onPlay} />
                    <small>Improvisa con {p.scale}</small>
                  </li>
                ))}
              </ul>
            </details>
          ),
      )}
      {!open && (
        <>
          <Ways title={"Cómo llegar a " + chord.name + " desde fuera"} list={waysIn(chord)} onPlay={onPlay}>
            Pon uno de estos justo antes. No hace falta que estén en tu escala: la llegada los explica.
          </Ways>
          <Ways
            title="Cámbiale una nota y cambia de trabajo"
            list={oneNoteAway(chord).map((c) => ({ name: c.what, why: c.why, path: c.path }))}
            onPlay={onPlay}
          >
            Casi la misma forma en la mano, con otro destino.
          </Ways>
        </>
      )}
    </section>
  );
}
function Ways({
  title,
  list,
  children,
  onPlay,
}: {
  title: string;
  list: { name: string; why: string; path: Step[] }[];
  children: string;
  onPlay: (chords: number[][]) => void;
}) {
  if (!list.length) return null;
  return (
    <details open>
      <summary>{title}</summary>
      <p className="muted">{children}</p>
      <ul>
        {list.map((w) => (
          <li key={w.name}>
            <strong>{w.name}</strong>
            <span>{w.why}</span>
            <Path path={w.path} onPlay={onPlay} />
          </li>
        ))}
      </ul>
    </details>
  );
}

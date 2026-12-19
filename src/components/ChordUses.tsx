import { chordContext, roleHints, roleNames, type ChordUse } from "../chord-functions";
import type { LibraryChord, Sonority } from "../chord-library";

/** A short note on what the chosen chord is for, here and in other keys. */
export function ChordUses({
  chord,
  use,
  sonority,
}: {
  chord: LibraryChord;
  use: ChordUse;
  sonority: Sonority;
}) {
  const { context, places: all } = chordContext(chord, sonority);
  const places = all.filter((p) => !use.key.startsWith(p.key));
  // Without its third the chord keeps the place of its degree, but not its notes.
  const open = ["sus4", "quartal"].includes(sonority.id);
  return (
    <section className="chord-uses" aria-label={"Para qué sirve " + chord.name} aria-live="polite">
      <h3>Para qué sirve {chord.name}</h3>
      <p className="chord-role">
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
      {places.length > 0 && (
        <details open>
          <summary>Dónde más puedes usarlo</summary>
          <ul>
            {places.map((p) => (
              <li key={p.degree + p.key}>
                <strong>
                  {p.degree} de {p.key}
                </strong>
                <span>
                  {roleNames[p.role]} · {p.note}
                  {p.written && " · se escribe " + p.written}
                </span>
                <small>Improvisa con {p.scale}</small>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

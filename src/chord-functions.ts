import type { HarmonySpan } from "./harmonic-map";
import type { LibraryChord, Sonority } from "./chord-library";
import { scaleByName, scaleOrigin } from "./scale-lore";
import { pc, spell } from "./theory";

// What a chord is for: its function in the chosen key and the other places where it works.
export type Role = "tonic" | "subdominant" | "dominant" | "colour" | "support";
export const roleNames: Record<Role, string> = {
  tonic: "Tónica",
  subdominant: "Subdominante",
  dominant: "Dominante",
  colour: "Color del modo",
  support: "Apoyo",
};
export const roleHints: Record<Role, string> = {
  tonic: "descansa",
  subdominant: "se aleja y prepara",
  dominant: "crea tensión y pide volver",
  colour: "lleva la nota propia del modo",
  support: "mueve sin cambiar el centro",
};
type Job = {
  role: Role;
  what: string;
  when: string;
  /** Degrees where it usually goes, from 0. */
  next: number[];
};
const job = (role: Role, next: number[], what: string, when: string): Job => ({ role, next, what, when });
const families: Record<string, Job[]> = {
  mayor: [
    job(
      "tonic",
      [3, 1, 5],
      "Es la casa. La música sale de aquí y aquí descansa.",
      "Para empezar, para terminar o para respirar a mitad de camino.",
    ),
    job(
      "subdominant",
      [4],
      "Sale de casa y prepara el dominante.",
      "Es el primer paso del ii–V–I. Lo oirás en jazz, bossa, soul y mucho pop.",
    ),
    job(
      "tonic",
      [5, 3],
      "Comparte notas con la tónica. Descansa, pero no cierra.",
      "Para sustituir al I cuando no quieres que la frase termine, o para unir el I con el vi.",
    ),
    job(
      "subdominant",
      [4, 0],
      "Se aleja de casa sin prisa y abre el paisaje.",
      "Para entrar en un estribillo, preparar el V o volver directo al I, como en un «amén».",
    ),
    job(
      "dominant",
      [0, 5],
      "Es la tensión que pide volver. Tiene la sensible, a medio tono de la tónica.",
      "Justo antes de una llegada. Si en vez del I llega el vi, tienes una cadencia rota.",
    ),
    job(
      "tonic",
      [1, 3],
      "Es la cara menor de la casa: descansa con un poco de sombra.",
      "Para ocupar el sitio del I, empezar una canción melancólica o dirigirte al ii.",
    ),
    job(
      "dominant",
      [0],
      "Hace de V7 sin su fundamental: tiene las notas que más empujan.",
      "Para llegar al I con un bajo que sube medio tono.",
    ),
  ],
  "menor natural": [
    job(
      "tonic",
      [3, 5, 6],
      "Es la casa, en menor.",
      "Para empezar y terminar. También aguanta solo muchos compases en rock, soul o funk.",
    ),
    job(
      "subdominant",
      [4, 0],
      "Sale de casa con un punto de inquietud.",
      "Antes del dominante. Con un V mayor detrás, la cadencia empuja mucho más.",
    ),
    job(
      "tonic",
      [5, 6],
      "Es la casa luminosa: la tónica de la relativa mayor.",
      "Para abrir un estribillo sin salir de la tonalidad.",
    ),
    job(
      "subdominant",
      [0, 4],
      "Se aleja hacia lo oscuro y vuelve con facilidad.",
      "En blues menor, baladas y vueltas tranquilas a la tónica.",
    ),
    job(
      "dominant",
      [0, 5],
      "Ocupa el lugar del dominante, pero sin sensible empuja poco.",
      "Para una vuelta suave. Si quieres más tensión, hazlo mayor: es lo que aporta la menor armónica.",
    ),
    job(
      "subdominant",
      [6, 4],
      "Abre el espacio y sostiene bien una melodía quieta.",
      "En la subida ♭VI–♭VII–i del rock y la música de cine, o antes del V.",
    ),
    job(
      "dominant",
      [0, 2],
      "Empuja hacia la tónica subiendo un tono, sin sensible. También es el V del ♭III.",
      "En rock y pop para volver al i, o para pasar a la relativa mayor.",
    ),
  ],
  "menor armónica": [
    job(
      "tonic",
      [3, 1],
      "Es la casa, con una séptima que la deja inquieta.",
      "Para un final con misterio o una voz que baja desde la tónica.",
    ),
    job(
      "subdominant",
      [4],
      "Sale de casa y anuncia que la llegada será menor.",
      "Es el iiø del ii–V–i menor, en jazz, bolero y tango.",
    ),
    job(
      "dominant",
      [0, 5],
      "Tiene la sensible y comparte notas con el V. Se queda suspendido y quiere moverse.",
      "De paso hacia el i o el ♭VI. Dura poco y se nota mucho.",
    ),
    job(
      "subdominant",
      [4, 0],
      "Se aleja y deja el camino listo para el dominante.",
      "Antes del V, o directo al i para una vuelta más suave.",
    ),
    job(
      "dominant",
      [0, 5],
      "Es un dominante mayor en una tonalidad menor: ahí nace la tensión.",
      "En cualquier cadencia que termine en menor. Admite bien la ♭9.",
    ),
    job(
      "subdominant",
      [4, 1],
      "Baja al V por medio tono, y esa bajada es su gracia.",
      "Antes del dominante, o en su lugar cuando la cadencia no quiere cerrar.",
    ),
    job(
      "dominant",
      [0],
      "Hace de V7♭9 sin su fundamental. Casi todas sus notas quieren moverse.",
      "Medio tono por debajo de la tónica, justo antes de llegar.",
    ),
  ],
  "menor melódica": [
    job(
      "tonic",
      [3, 1],
      "Es una casa menor más clara, con sexta y séptima mayores.",
      "Como tónica menor en jazz, sobre todo al final de un tema.",
    ),
    job(
      "subdominant",
      [4],
      "Prepara el dominante con un color más suave que el iiø.",
      "En un ii–V que va a menor sin anunciarlo demasiado.",
    ),
    job(
      "dominant",
      [0],
      "Contiene la sensible y flota sobre una quinta aumentada.",
      "De paso hacia el i, o como acorde brillante que no quiere cerrar.",
    ),
    job(
      "subdominant",
      [4, 0],
      "Se aleja de casa. En jazz toma color de dominante y admite una ♯11 que brilla.",
      "En vamps menores y como dominante que no resuelve una quinta abajo.",
    ),
    job(
      "dominant",
      [0],
      "Empuja a la tónica menor con una novena natural, más dulce.",
      "Antes del i, cuando la ♭9 te parezca demasiado dramática.",
    ),
    job(
      "tonic",
      [1, 3],
      "Es una tónica disfrazada: comparte notas con el i con sexta.",
      "Para alargar la tónica mientras el bajo se mueve, o camino del ii.",
    ),
    job(
      "dominant",
      [0],
      "Tiene las notas que empujan del V, sin su fundamental.",
      "Medio tono por debajo de la tónica. Su escala, la alterada, se usa sobre dominantes.",
    ),
  ],
};

export type ChordUse = {
  role: Role;
  /** Key where the function is measured. */
  key: string;
  what: string;
  when: string;
  next: string[];
  /** Function of the same chord in the mother scale, for the modes. */
  mother?: { key: string; degree: string; role: Role; what: string; when: string };
};
const centred: Record<string, string> = {
  Jónico: "mayor",
  Eólico: "menor natural",
  "Menor armónica": "menor armónica",
  "Menor melódica": "menor melódica",
};
/** Function of every chord of a scale. The modes measure it by their own note, not by cadences. */
export function scaleUses(
  root: number,
  scaleId: string,
  chords: LibraryChord[],
  sonority: Sonority,
): ChordUse[] {
  const origin = scaleOrigin(root, scaleId);
  const family = centred[origin.scale.name];
  const key = origin.notes[0] + " " + origin.scale.name.toLowerCase();
  if (family)
    return families[family].map(({ role, what, when, next }) => ({
      role,
      key: origin.notes[0] + " " + family,
      what,
      when,
      next: next.map((i) => chords[i].name),
    }));
  const colour = Number(origin.color.replace(/\D/g, "")) - 1;
  const home = chords[0];
  return chords.map((c, i) => {
    const job = families[origin.family][(i + origin.position) % 7];
    const coloured = sonority.steps.some((s) => (i + s) % 7 === colour);
    const restless = home.intervals.length > 2 && origin.scale.notes[4] === 6;
    const own: Pick<ChordUse, "role" | "what" | "when"> = !i
      ? {
          role: "tonic",
          what: restless
            ? "Es el centro del modo, aunque su quinta disminuida no lo deja descansar."
            : "Es el centro del modo. Aquí descansa la frase.",
          when: "Vuelve a él a menudo y en pulso fuerte, para que no suene a su escala madre.",
        }
      : coloured
        ? {
            role: "colour",
            what: "Lleva " + origin.notes[colour] + ", la nota que distingue a este modo.",
            when: "Altérnalo con " + home.name + " en un vamp y oirás el color enseguida.",
          }
        : {
            role: "support",
            what: "No tiene " + origin.notes[colour] + ", la nota propia del modo.",
            when: "Para moverte entre la tónica y los acordes de color. Úsalo de paso.",
          };
    return {
      ...own,
      key,
      next: i ? [home.name] : [],
      mother: {
        key: origin.tonicName + " " + origin.family,
        degree: degrees[(i + origin.position) % 7],
        role: job.role,
        what: job.what,
        when: job.when,
      },
    };
  });
}
const degrees = ["I", "II", "III", "IV", "V", "VI", "VII"];

// ---- The same chord in other keys ----
type Place = {
  degree: string;
  /** Semitones from the tonic of that key up to the chord. */
  above: number;
  mode: "mayor" | "menor";
  role: Role;
  /** Modes that fit, from the root of the chord. The first one that holds every note is shown. */
  scales: string[];
  note: string;
};
const place = (
  degree: string,
  above: number,
  mode: Place["mode"],
  role: Role,
  scales: string[],
  note: string,
): Place => ({ degree, above, mode, role, scales, note });
const majorPlaces = [
  place("I", 0, "mayor", "tonic", ["Jónico", "Lidio"], "reposo"),
  place("IV", 5, "mayor", "subdominant", ["Lidio"], "sale de casa"),
  place("♭III", 3, "menor", "tonic", ["Jónico"], "la relativa mayor"),
  place("♭VI", 8, "menor", "subdominant", ["Lidio"], "también prestado en mayor"),
];
const minorPlaces = [
  place("i", 0, "menor", "tonic", ["Eólico", "Dórico", "Menor melódica"], "reposo"),
  place("ii", 2, "mayor", "subdominant", ["Dórico"], "prepara el V"),
  place("iii", 4, "mayor", "tonic", ["Frigio"], "sustituye al I"),
  place("vi", 9, "mayor", "tonic", ["Eólico"], "la relativa menor"),
  place("iv", 5, "menor", "subdominant", ["Dórico"], "también prestado en mayor"),
];
const dominantPlaces = [
  place("V", 7, "mayor", "dominant", ["Mixolidio"], "resuelve en el I"),
  place(
    "V",
    7,
    "menor",
    "dominant",
    ["Frigio dominante", "Mixolidio ♭6", "Alterada"],
    "resuelve en un acorde menor",
  ),
];
const places: Record<string, Place[]> = {
  major: [
    ...majorPlaces,
    ...dominantPlaces,
    place("♭VII", 10, "menor", "dominant", ["Mixolidio"], "vuelve al i subiendo un tono"),
  ],
  maj7: majorPlaces,
  minor: minorPlaces,
  m7: minorPlaces,
  "7": [
    ...dominantPlaces,
    place("♭II", 1, "mayor", "dominant", ["Lidio dominante"], "sustituto tritonal del V7"),
    place("♭VII", 10, "mayor", "dominant", ["Lidio dominante"], "la puerta de atrás hacia el I"),
    place("I", 0, "mayor", "tonic", ["Mixolidio"], "la tónica del blues"),
    place("IV", 5, "mayor", "subdominant", ["Lidio dominante", "Mixolidio"], "el IV del blues"),
  ],
  m7b5: [
    place(
      "iiø",
      2,
      "menor",
      "subdominant",
      ["Locrio", "Locrio ♮2", "Locrio ♮6"],
      "prepara el V de un tono menor",
    ),
    place("viiø", 11, "mayor", "dominant", ["Locrio"], "un V7 con novena, sin fundamental"),
    place("viø", 9, "menor", "tonic", ["Locrio ♮2"], "la tónica con su sexta en el bajo"),
  ],
  dim: [
    place("vii°", 11, "mayor", "dominant", ["Locrio"], "un V7 sin fundamental"),
    place("vii°", 11, "menor", "dominant", ["Ultralocrio", "Alterada"], "un V7 sin fundamental"),
    place("ii°", 2, "menor", "subdominant", ["Locrio", "Locrio ♮2", "Locrio ♮6"], "prepara el V"),
  ],
  dim7: [place("vii°7", 11, "menor", "dominant", ["Ultralocrio"], "un V7♭9 sin fundamental")],
  mMaj7: [place("i", 0, "menor", "tonic", ["Menor melódica", "Menor armónica"], "tónica con misterio")],
  aug: [
    place("♭III+", 3, "menor", "dominant", ["Jónico aumentado", "Lidio aumentado"], "de paso hacia el i"),
    place("V+", 7, "menor", "dominant", ["Mixolidio ♭6", "Frigio dominante"], "la quinta sube y empuja"),
  ],
  "maj7♯5": [
    place("♭III+", 3, "menor", "dominant", ["Jónico aumentado", "Lidio aumentado"], "de paso hacia el i"),
  ],
};
const contexts: Record<string, string> = {
  major: "El acorde más abierto y neutro. Vale para casi todo: folk, pop, rock y clásica.",
  maj7: "Suena a calma con brillo. Muy de bossa, balada, neo soul y jazz.",
  minor: "Directo y recogido. Funciona en rock, folk, pop y blues menor.",
  m7: "Menor, pero relajado. Es el acorde de los vamps de funk y soul, y de los ii–V.",
  "7": "Tensión que empuja, o color fijo. En jazz resuelve; en blues y funk puede quedarse todo el compás.",
  m7b5: "Inquieto y delicado. Aparece en cadencias menores de jazz, bossa y bolero.",
  dim: "Inestable y breve. Mejor de paso que de reposo.",
  dim7: "Tensión de ida y vuelta. Une acordes por medio tono en gospel, choro, jazz antiguo y canción. La misma forma vale cada tres trastes.",
  mMaj7: "Menor con intriga. Suena a cine negro, a tango y a final de jazz.",
  aug: "Suspenso puro. Dura un compás o menos y casi siempre lleva a otro acorde.",
  "maj7♯5": "Brillante y sin suelo. Para un momento de sorpresa en jazz y fusión.",
};
const open: Record<string, string> = {
  sus4: "Como no tiene tercera, no dice si es mayor o menor. Sobre el V retrasa la tensión: la cuarta baja a la tercera cuando quieras resolver. En pop y rock también se queda sin resolver.",
  quartal:
    "Como está hecho de cuartas, no marca una función por sí solo: la decide el bajo. Va muy bien en vamps modales, funk y fusión, moviendo la forma por la escala.",
};
const majorKeys = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
  minorKeys = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
/** Second name of the keys that have two usable signatures. */
const otherMajor: Record<number, string> = { 1: "C♯", 6: "G♭", 11: "C♭" },
  otherMinor: Record<number, string> = { 3: "D♯", 8: "A♭", 10: "A♯" };
const rootOf = (name: string) => name.match(/^[A-G][♯♭]*/)![0];

export type OtherPlace = {
  degree: string;
  key: string;
  tonic: number;
  role: Role;
  note: string;
  /** Mode that holds every note of the chord, with its own root. */
  scale: string;
  scaleId: string;
  /** Name of the chord in that key, when it is written differently. */
  written?: string;
};
// The only chord of these scales without a playable quality of its own. Its fifth may be left out.
const kindOf = (chord: LibraryChord) => chord.quality ?? "maj7♯5";
/** General character of the chord and the keys where it has a function. */
export function chordContext(chord: LibraryChord, sonority: Sonority) {
  if (open[sonority.id]) return { context: open[sonority.id], places: [] as OtherPlace[] };
  const kind = kindOf(chord);
  const found = (places[kind] ?? []).flatMap((p): OtherPlace[] => {
    // A ninth or a thirteenth closes some doors: the whole chord has to fit.
    const scale = p.scales
      .map((name) => scaleByName(name)!)
      .find((s) => chord.intervals.every((n) => s.notes.includes(pc(n))));
    if (!scale) return [];
    const tonic = pc(chord.root - p.above);
    const usual = (p.mode === "mayor" ? majorKeys : minorKeys)[tonic];
    const step =
      1 + ["I", "II", "III", "IV", "V", "VI", "VII"].indexOf(p.degree.replace(/[^IVX]/gi, "").toUpperCase());
    // Of the two names of a key, the one that writes the chord as the student is reading it.
    const read = rootOf(chord.name);
    const written = (key: string) => spell(tonic, p.above, String(step), key);
    const names = [usual, (p.mode === "mayor" ? otherMajor : otherMinor)[tonic]].filter(
      (n) => n && written(n).length < 3,
    );
    const name = names.find((n) => written(n) === read) ?? names[0] ?? usual;
    // Where the strict name needs a double accidental, the one already on screen is kept.
    const own = written(name).length < 3 ? written(name) : read;
    return [
      {
        degree: p.degree,
        key: name + " " + p.mode,
        tonic,
        role: p.role,
        note: p.note,
        scale: own + " " + scale.name.toLowerCase(),
        scaleId: scale.id,
        written: own === read ? undefined : own + chord.name.slice(read.length),
      },
    ];
  });
  return { context: contexts[kind], places: found };
}

/** What each inversion is good for, by the degree in the bass. */
export const bassUse = (label: string) =>
  ({
    "1": "El apoyo más firme. Para empezar, terminar o marcar el cambio de acorde.",
    "3": "Más ligera. Une bajos que se mueven por grados y deja la frase abierta.",
    "5": "Estable a medias. Buena de paso, sobre un bajo fijo o justo antes de la cadencia.",
    "7": "Pide movimiento: su bajo suele bajar un paso hasta el acorde siguiente.",
    "9": "Color puro. Mejor con alguien que toque la fundamental.",
    "4": "Suspendida desde abajo. El bajo puede bajar a la tercera cuando quieras resolver.",
    "13": "Muy abierta. Mejor con un bajo que aclare el acorde.",
  })[label.replace(/[♭♯]/g, "")];

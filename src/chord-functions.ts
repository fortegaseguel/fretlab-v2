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
  /** A progression with the chord in its place: X is the chord, the rest is degree:quality. */
  path: string;
  /** It comes from outside the key and goes back to it. */
  outside?: string;
};
const place = (
  degree: string,
  above: number,
  mode: Place["mode"],
  role: Role,
  scales: string[],
  path: string,
  note: string,
  outside?: string,
): Place => ({ degree, above, mode, role, scales, path, note, outside });
const BORROWED = "Prestado",
  SECONDARY = "Dominante secundario",
  SUBSTITUTE = "Sustituto",
  PASSING = "De paso";
const majorPlaces = [
  place("I", 0, "mayor", "tonic", ["Jónico", "Lidio"], "2:m7 5:7 X", "llegada y reposo"),
  place("IV", 5, "mayor", "subdominant", ["Lidio"], "1:maj7 X 5:7 1:maj7", "sale de casa"),
  place("♭III", 3, "menor", "tonic", ["Jónico"], "1:m7 X 4:m7 5:7", "la relativa mayor"),
  place("♭VI", 8, "menor", "subdominant", ["Lidio"], "1:m7 X 5:7 1:m7", "baja medio tono hasta el V"),
  place(
    "♭VI",
    8,
    "mayor",
    "subdominant",
    ["Lidio"],
    "1:maj7 X 5:7 1:maj7",
    "una sombra menor antes de volver al I",
    BORROWED,
  ),
  place(
    "♭III",
    3,
    "mayor",
    "subdominant",
    ["Lidio", "Jónico"],
    "1:maj7 X 4:maj7 1:maj7",
    "color de rock y soul camino del IV",
    BORROWED,
  ),
  place(
    "♭II",
    1,
    "mayor",
    "subdominant",
    ["Lidio"],
    "4:maj7 X 1:maj7",
    "cae medio tono hasta el I",
    BORROWED,
  ),
];
const minorPlaces = [
  place("ii", 2, "mayor", "subdominant", ["Dórico"], "X 5:7 1:maj7", "prepara el V y vuelve a un I mayor"),
  place("i", 0, "menor", "tonic", ["Eólico", "Dórico", "Menor melódica"], "2:m7♭5 5:7 X", "llegada y reposo"),
  place("vi", 9, "mayor", "tonic", ["Eólico"], "1:maj7 X 2:m7 5:7", "la relativa menor"),
  place("iii", 4, "mayor", "tonic", ["Frigio"], "X 6:m7 2:m7 5:7", "ocupa el sitio del I"),
  place("iv", 5, "menor", "subdominant", ["Dórico"], "1:m7 X 5:7 1:m7", "se aleja antes del V"),
  place(
    "iv",
    5,
    "mayor",
    "subdominant",
    ["Dórico"],
    "4:maj7 X 1:maj7",
    "el IV se oscurece y vuelve al I",
    BORROWED,
  ),
  place("v", 7, "mayor", "subdominant", ["Dórico"], "X 1:7 4:maj7", "prepara un viaje al IV", BORROWED),
];
const dominantPlaces = [
  place("V", 7, "mayor", "dominant", ["Mixolidio"], "2:m7 X 1:maj7", "resuelve en el I"),
  place(
    "V",
    7,
    "menor",
    "dominant",
    ["Frigio dominante", "Mixolidio ♭6", "Alterada"],
    "2:m7♭5 X 1:m7",
    "resuelve en un acorde menor",
  ),
];
const secondary = [
  place(
    "V del V",
    2,
    "mayor",
    "dominant",
    ["Mixolidio", "Lidio dominante"],
    "X 5:7 1:maj7",
    "empuja al V, y el V al I",
    SECONDARY,
  ),
  place(
    "V del ii",
    9,
    "mayor",
    "dominant",
    ["Mixolidio ♭6", "Frigio dominante"],
    "1:maj7 X 2:m7 5:7",
    "da impulso a un ii–V",
    SECONDARY,
  ),
  place(
    "V del vi",
    4,
    "mayor",
    "dominant",
    ["Frigio dominante"],
    "1:maj7 X 6:m7",
    "ilumina la llegada a la relativa menor",
    SECONDARY,
  ),
];
const places: Record<string, Place[]> = {
  major: [
    ...majorPlaces,
    ...dominantPlaces,
    place(
      "♭VII",
      10,
      "menor",
      "dominant",
      ["Mixolidio"],
      "1:m7 6b:maj7 X 1:m7",
      "vuelve al i subiendo un tono",
    ),
    place(
      "♭VII",
      10,
      "mayor",
      "subdominant",
      ["Lidio", "Mixolidio"],
      "X 4:maj7 1:maj7",
      "la vuelta de mil canciones de rock",
      BORROWED,
    ),
    ...secondary,
  ],
  maj7: majorPlaces,
  minor: minorPlaces,
  m7: minorPlaces,
  "7": [
    ...dominantPlaces,
    place("I", 0, "mayor", "tonic", ["Mixolidio"], "X 4:7 X", "la tónica del blues"),
    place("IV", 5, "mayor", "subdominant", ["Lidio dominante", "Mixolidio"], "1:7 X 1:7", "el IV del blues"),
    ...secondary,
    place(
      "♭II",
      1,
      "mayor",
      "dominant",
      ["Lidio dominante"],
      "2:m7 X 1:maj7",
      "ocupa el sitio del V7 y baja medio tono",
      SUBSTITUTE,
    ),
    place(
      "♭VII",
      10,
      "mayor",
      "dominant",
      ["Lidio dominante"],
      "4:m7 X 1:maj7",
      "la puerta de atrás: sube un tono hasta el I",
      BORROWED,
    ),
    place(
      "♭VI",
      8,
      "mayor",
      "subdominant",
      ["Lidio dominante"],
      "1:maj7 X 5:7 1:maj7",
      "se apoya medio tono encima del V",
      SUBSTITUTE,
    ),
  ],
  m7b5: [
    place(
      "iiø",
      2,
      "menor",
      "subdominant",
      ["Locrio", "Locrio ♮2", "Locrio ♮6"],
      "X 5:7 1:m7",
      "prepara el V de un tono menor",
    ),
    place(
      "viiø",
      11,
      "mayor",
      "dominant",
      ["Locrio"],
      "4:maj7 X 1:maj7",
      "un V7 con novena, sin fundamental",
    ),
    place(
      "viø",
      9,
      "menor",
      "tonic",
      ["Locrio ♮2"],
      "1:m7 X 2:m7♭5 5:7",
      "la tónica con su sexta en el bajo",
    ),
    place(
      "iiø",
      2,
      "mayor",
      "subdominant",
      ["Locrio", "Locrio ♮2", "Locrio ♮6"],
      "X 5:7 1:maj7",
      "anuncia menor y sorprende llegando a mayor",
      BORROWED,
    ),
    place(
      "♯ivø",
      6,
      "mayor",
      "subdominant",
      ["Locrio", "Locrio ♮2"],
      "X 4:m7 1:maj7",
      "empieza una bajada por medios tonos hacia el I",
      PASSING,
    ),
  ],
  dim: [
    place("vii°", 11, "mayor", "dominant", ["Locrio"], "4:maj7 X 1:maj7", "un V7 sin fundamental"),
    place(
      "vii°",
      11,
      "menor",
      "dominant",
      ["Ultralocrio", "Alterada"],
      "4:m7 X 1:m7",
      "un V7 sin fundamental",
    ),
    place(
      "ii°",
      2,
      "menor",
      "subdominant",
      ["Locrio", "Locrio ♮2", "Locrio ♮6"],
      "X 5:7 1:m7",
      "prepara el V",
    ),
    place(
      "♯i°",
      1,
      "mayor",
      "dominant",
      ["Ultralocrio", "Alterada"],
      "1:maj7 X 2:m7",
      "une el I y el ii por medio tono",
      PASSING,
    ),
  ],
  dim7: [
    place("vii°7", 11, "menor", "dominant", ["Ultralocrio"], "4:m7 X 1:m7", "un V7♭9 sin fundamental"),
    place(
      "vii°7",
      11,
      "mayor",
      "dominant",
      ["Ultralocrio"],
      "4:m7 X 1:maj7",
      "la misma tensión, con llegada luminosa",
      BORROWED,
    ),
    place(
      "♯i°7",
      1,
      "mayor",
      "dominant",
      ["Ultralocrio"],
      "1:maj7 X 2:m7 5:7",
      "une el I y el ii por medio tono",
      PASSING,
    ),
    place(
      "♯iv°7",
      6,
      "mayor",
      "dominant",
      ["Ultralocrio"],
      "4:maj7 X 1:maj7",
      "sube del IV y vuelve al I",
      PASSING,
    ),
  ],
  mMaj7: [
    place(
      "i",
      0,
      "menor",
      "tonic",
      ["Menor melódica", "Menor armónica"],
      "2:m7♭5 5:7 X",
      "tónica con misterio",
    ),
    place(
      "i",
      0,
      "menor",
      "tonic",
      ["Menor melódica", "Menor armónica"],
      "1:m X 1:m7 4:7",
      "una voz baja por medios tonos mientras el bajo espera",
      PASSING,
    ),
    place(
      "iv",
      5,
      "mayor",
      "subdominant",
      ["Menor melódica"],
      "4:maj7 X 1:maj7",
      "el IV se oscurece y vuelve al I",
      BORROWED,
    ),
  ],
  aug: [
    place(
      "V+",
      7,
      "menor",
      "dominant",
      ["Mixolidio ♭6", "Frigio dominante"],
      "4:m7 X 1:m7",
      "la quinta sube y empuja",
    ),
    place(
      "♭III+",
      3,
      "menor",
      "dominant",
      ["Jónico aumentado", "Lidio aumentado"],
      "1:m7 X 6b:maj7",
      "de paso hacia el ♭VI",
    ),
    place(
      "V+",
      7,
      "mayor",
      "dominant",
      ["Mixolidio ♭6"],
      "2:m7 X 1:maj7",
      "el V con más ganas de llegar al I",
      BORROWED,
    ),
    place(
      "I+",
      0,
      "mayor",
      "tonic",
      ["Lidio aumentado", "Mixolidio ♭6"],
      "1: X 4:",
      "la quinta sube por medio tono hacia el IV",
      PASSING,
    ),
  ],
  "maj7♯5": [
    place(
      "♭III+",
      3,
      "menor",
      "dominant",
      ["Jónico aumentado", "Lidio aumentado"],
      "X 6b:maj7 5:7 1:m7",
      "de paso hacia el ♭VI",
    ),
    place(
      "I+",
      0,
      "mayor",
      "tonic",
      ["Lidio aumentado"],
      "5:7 X 1:maj7",
      "retrasa la llegada: la quinta baja después",
      PASSING,
    ),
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
  /** How it comes from outside, when it does. */
  outside?: string;
  /** The scale that was open has exactly these notes. */
  sameNotes: boolean;
  path: Step[];
};
/** One chord of a short progression. */
export type Step = { name: string; root: number; intervals: number[]; here?: boolean };
const qualities: Record<string, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  "7": [0, 4, 7, 10],
  "m7♭5": [0, 3, 6, 10],
  "°7": [0, 3, 6, 9],
};
const simple: Record<string, string> = { maj7: "", m7: "m", "m7♭5": "dim" };
const steps = [0, 2, 4, 5, 7, 9, 11];
/** Where the strict name needs a double accidental, the everyday one. */
const tidy = (name: string, pitch: number) => (name.length < 3 ? name : majorKeys[pc(pitch)]);
/** Outside a key, the plain name: B and not C♭. */
const everyday = (name: string, pitch: number) =>
  /^(E♯|B♯|C♭|F♭)$/.test(name) ? majorKeys[pc(pitch)] : tidy(name, pitch);
function chordAt(tonic: number, key: string, degree: string, quality: string): Step {
  const n = Number(degree[0]);
  const above = steps[n - 1] - (degree.endsWith("b") ? 1 : 0);
  return {
    name: tidy(spell(tonic, above, String(n), key), tonic + above) + quality,
    root: pc(tonic + above),
    intervals: qualities[quality],
  };
}
// The only chord of these scales without a playable quality of its own. Its fifth may be left out.
const kindOf = (chord: LibraryChord) => chord.quality ?? "maj7♯5";
/** General character of the chord and the keys where it has a function. */
export function chordContext(chord: LibraryChord, sonority: Sonority, around?: number[]) {
  if (open[sonority.id]) return { context: open[sonority.id], places: [] as OtherPlace[] };
  const kind = kindOf(chord);
  const triads = chord.intervals.every((n) => n < 9);
  const here: Step = { name: chord.name, root: chord.root, intervals: chord.intervals, here: true };
  const found = (places[kind] ?? []).flatMap((p): OtherPlace[] => {
    // A ninth or a thirteenth closes some doors: the whole chord has to fit.
    const scale = p.scales
      .map((name) => scaleByName(name)!)
      .find((s) => chord.intervals.every((n) => s.notes.includes(pc(n))));
    if (!scale) return [];
    const tonic = pc(chord.root - p.above);
    const usual = (p.mode === "mayor" ? majorKeys : minorKeys)[tonic];
    // «V del ii» is written as the sixth degree of the key: A7 in C.
    const step =
      ({ "V del V": 2, "V del vi": 3, "V del ii": 6 } as Record<string, number>)[p.degree] ??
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
        outside: p.outside,
        sameNotes:
          !!around && around.length === 7 && scale.notes.every((n) => around.includes(pc(chord.root + n))),
        path: p.path.split(" ").map((step) => {
          if (step === "X") return { ...here, name: own + chord.name.slice(read.length) };
          const [degree, quality] = step.split(":");
          return chordAt(tonic, name, degree, triads ? (simple[quality] ?? quality) : quality);
        }),
      },
    ];
  });
  return { context: contexts[kind], places: found };
}

/** Chords from outside the key that lead to this one. Nothing for the chords that are themselves a push. */
export function waysIn(chord: LibraryChord): { name: string; why: string; path: Step[] }[] {
  const kind = kindOf(chord);
  if (["dim", "dim7", "aug", "m7b5", "maj7♯5"].includes(kind)) return [];
  const read = rootOf(chord.name);
  const at = (above: number, degree: string, quality: string): Step => ({
    name: everyday(spell(chord.root, above, degree, read), chord.root + above) + quality,
    root: pc(chord.root + above),
    intervals: qualities[quality],
  });
  const here: Step = { name: chord.name, root: chord.root, intervals: chord.intervals, here: true };
  const minor = ["minor", "m7", "mMaj7"].includes(kind);
  const list: [string, string, Step[]][] = [
    ["Su dominante", "Baja una quinta. Es el empujón más claro.", [at(7, "5", "7")]],
    ["Su ii–V", "El mismo empujón, con carrerilla.", [at(2, "2", minor ? "m7♭5" : "m7"), at(7, "5", "7")]],
    [
      "Su sustituto tritonal",
      "Baja medio tono y comparte tercera y séptima con el dominante.",
      [at(1, "2", "7")],
    ],
    ["Un disminuido", "Sube medio tono. Va bien cuando el bajo camina.", [at(11, "7", "°7")]],
  ];
  return list.map(([name, why, path]) => ({ name, why, path: [...path, here] }));
}

type Change = {
  what: string;
  /** Root of the result over the old one, its degree and its quality. */
  to: [number, string, string];
  why: string;
  /** Where it goes: semitones over the old root, degree and quality. */
  goes: [number, string, string][];
};
const toMajorOrMinor = "Ahora es un dominante. Vuelve a un I mayor o menor, una quinta más abajo.";
const changes: Record<string, Change[]> = {
  major: [{ what: "Añádele la séptima menor", to: [0, "1", "7"], why: toMajorOrMinor, goes: [[5, "4", ""]] }],
  maj7: [
    { what: "Baja la séptima medio tono", to: [0, "1", "7"], why: toMajorOrMinor, goes: [[5, "4", "maj7"]] },
    {
      what: "Sube solo la fundamental medio tono",
      to: [1, "1", "m7♭5"],
      why: "Es un iiø que abre la puerta a un tono menor.",
      goes: [
        [6, "4", "7"],
        [11, "7", "m7"],
      ],
    },
  ],
  minor: [
    {
      what: "Sube la tercera y añade la séptima menor",
      to: [0, "1", "7"],
      why: toMajorOrMinor,
      goes: [[5, "4", ""]],
    },
  ],
  m7: [
    { what: "Sube la tercera medio tono", to: [0, "1", "7"], why: toMajorOrMinor, goes: [[5, "4", "maj7"]] },
    {
      what: "Baja la quinta medio tono",
      to: [0, "1", "m7♭5"],
      why: "Es un iiø: la llegada se vuelve menor.",
      goes: [
        [5, "4", "7"],
        [10, "7", "m7"],
      ],
    },
  ],
  "7": [
    {
      what: "Sube solo la fundamental medio tono",
      to: [1, "1", "°7"],
      why: "Un disminuido que resuelve medio tono más arriba.",
      goes: [[2, "2", "m7"]],
    },
    {
      what: "Baja la tercera medio tono",
      to: [0, "1", "m7"],
      why: "Deja de empujar y pasa a preparar: es un ii.",
      goes: [
        [5, "4", "7"],
        [10, "7", "maj7"],
      ],
    },
  ],
  m7b5: [
    {
      what: "Baja la séptima medio tono",
      to: [0, "1", "°7"],
      why: "Un disminuido que resuelve medio tono más arriba.",
      goes: [[1, "2", "m7"]],
    },
    {
      what: "Pon una tercera mayor por debajo",
      to: [8, "6", "7"],
      why: "Era la parte de arriba de un dominante con novena.",
      goes: [[1, "2", "maj7"]],
    },
  ],
  dim: [
    {
      what: "Pon una tercera mayor por debajo",
      to: [8, "6", "7"],
      why: "Era la parte de arriba de un dominante.",
      goes: [[1, "2", ""]],
    },
  ],
  dim7: [
    {
      what: "Baja solo la fundamental medio tono",
      to: [11, "1", "7"],
      why: "Aparece un dominante. Prueba con las otras tres notas: sale uno distinto cada vez.",
      goes: [[4, "4", "maj7"]],
    },
  ],
  mMaj7: [
    {
      what: "Baja la séptima medio tono",
      to: [0, "1", "m7"],
      why: "La voz sigue bajando y el acorde pasa a preparar: es un ii.",
      goes: [
        [5, "4", "7"],
        [10, "7", "maj7"],
      ],
    },
  ],
  aug: [
    {
      what: "Sube la quinta medio tono más",
      to: [9, "6", "m"],
      why: "Llega a la relativa menor sin mover las otras dos notas.",
      goes: [[2, "2", "m"]],
    },
  ],
  "maj7♯5": [
    {
      what: "Baja la quinta medio tono",
      to: [0, "1", "maj7"],
      why: "La tensión se suelta y queda un acorde de reposo.",
      goes: [[5, "4", "maj7"]],
    },
  ],
};
/** One small change that turns the chord into another with a different job. */
export function oneNoteAway(chord: LibraryChord): { what: string; why: string; path: Step[] }[] {
  const read = rootOf(chord.name);
  const at = ([above, degree, quality]: [number, string, string]): Step => ({
    name: everyday(spell(chord.root, above, degree, read), chord.root + above) + quality,
    root: pc(chord.root + above),
    intervals: qualities[quality],
  });
  const here: Step = { name: chord.name, root: chord.root, intervals: chord.intervals, here: true };
  return changes[kindOf(chord)].map((c) => ({
    what: c.what,
    why: c.why,
    path: [here, at(c.to), ...c.goes.map(at)],
  }));
}

/** Simple accompaniment voices: a low root and the rest near the previous chord. */
export function voicePath(path: Pick<Step, "root" | "intervals">[]): number[][] {
  let centre = 60;
  return path.map(({ root, intervals }) => {
    const bass = 40 + pc(root - 4);
    const upper = [...new Set(intervals.map((n) => pc(root + n)))]
      .filter((p) => p !== pc(root) || intervals.length < 4)
      .map((p) => centre - 6 + pc(p - (centre - 6)))
      .sort((a, b) => a - b);
    centre = Math.round(Math.max(57, Math.min(64, upper.reduce((a, b) => a + b, 0) / upper.length)));
    return [bass, ...upper.filter((n) => n > bass)];
  });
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

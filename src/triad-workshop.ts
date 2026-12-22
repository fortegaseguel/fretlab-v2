import { chordShapes, connect, stringSet, travel, type Shape } from "./chord-library";
import { chordDegrees, pc } from "./theory";

export type TriadQuality = "major" | "minor" | "dim" | "aug";
export const triadIntervals: Record<TriadQuality, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
};
/** Offset from the key and quality of each chord. */
export type Step = [offset: number, quality: TriadQuality];
export type WorkshopRoute = {
  id: string;
  label: string;
  group: "Ciclos" | "Campos armónicos" | "Progresiones";
  /** Chords of the route; cycles take the quality the person chose. */
  chords: (quality: TriadQuality) => Step[];
  about: string;
};

const qualityOf = (third: number, fifth: number): TriadQuality =>
  third === 4 ? (fifth === 8 ? "aug" : "major") : fifth === 6 ? "dim" : "minor";
/** The triads of a scale, from the first degree back to it. */
export function scaleTriads(scale: number[]): Step[] {
  const at = (i: number) => scale[i % 7] + (i >= 7 ? 12 : 0);
  const chords = scale.map((n, i): Step => [n, qualityOf(at(i + 2) - n, at(i + 4) - n)]);
  return [...chords, chords[0]];
}
const field = (id: string, label: string, scale: number[], about: string): WorkshopRoute => ({
  id,
  label,
  group: "Campos armónicos",
  chords: () => scaleTriads(scale),
  about,
});
const fixed = (id: string, label: string, chords: Step[], about: string): WorkshopRoute => ({
  id,
  label,
  group: "Progresiones",
  chords: () => chords,
  about,
});

export const workshopRoutes: WorkshopRoute[] = [
  {
    id: "fourths",
    label: "Ciclo de cuartas · las doce",
    group: "Ciclos",
    chords: (q) => Array.from({ length: 13 }, (_, i): Step => [pc(i * 5), q]),
    about:
      "Cada acorde está una cuarta por encima del anterior, como en tantas canciones. En doce pasos pasas por todas las tonalidades y vuelves a casa.",
  },
  {
    id: "fifths",
    label: "Ciclo de quintas · las doce",
    group: "Ciclos",
    chords: (q) => Array.from({ length: 13 }, (_, i): Step => [pc(i * 7), q]),
    about:
      "El mismo viaje al revés: cada acorde una quinta más arriba. Suena a alejarse; el de cuartas suena a volver.",
  },
  field(
    "major",
    "Escala mayor",
    [0, 2, 4, 5, 7, 9, 11],
    "Las siete tríadas de la escala mayor: tres mayores, tres menores y una disminuida. Es el mapa de casi todo el pop.",
  ),
  field(
    "minor",
    "Menor natural",
    [0, 2, 3, 5, 7, 8, 10],
    "Las mismas tríadas que la mayor relativa, pero empezando en el sexto grado. La casa ahora es menor.",
  ),
  field(
    "harmonic",
    "Menor armónica",
    [0, 2, 3, 5, 7, 8, 11],
    "La séptima sube medio tono: el V se vuelve mayor y aparece una tríada aumentada en el III.",
  ),
  field(
    "dorian",
    "Dórico",
    [0, 2, 3, 5, 7, 9, 10],
    "Menor con la sexta mayor: el IV es mayor, y ese acorde es todo el color del dórico.",
  ),
  field(
    "mixolydian",
    "Mixolidio",
    [0, 2, 4, 5, 7, 9, 10],
    "Mayor con la séptima menor: aparece el ♭VII mayor, el acorde del rock y del blues.",
  ),
  fixed(
    "145",
    "I – IV – V – I",
    [
      [0, "major"],
      [5, "major"],
      [7, "major"],
      [0, "major"],
    ],
    "La vuelta más tocada del mundo. Tres acordes que comparten una nota de dos en dos.",
  ),
  fixed(
    "1645",
    "I – vi – IV – V",
    [
      [0, "major"],
      [9, "minor"],
      [5, "major"],
      [7, "major"],
    ],
    "La progresión de los cincuenta y de medio pop actual. Del I al vi solo cambia una nota.",
  ),
  fixed(
    "1564",
    "I – V – vi – IV",
    [
      [0, "major"],
      [7, "major"],
      [9, "minor"],
      [5, "major"],
    ],
    "La misma familia en otro orden. Pruébala sobre cualquier canción que conozcas con estos acordes.",
  ),
  fixed(
    "251",
    "ii – V – I – vi",
    [
      [2, "minor"],
      [7, "major"],
      [0, "major"],
      [9, "minor"],
    ],
    "El giro del jazz con tríadas. Cada acorde está una quinta por debajo del anterior.",
  ),
  fixed(
    "minor",
    "i – iv – V – i",
    [
      [0, "minor"],
      [5, "minor"],
      [7, "major"],
      [0, "minor"],
    ],
    "En menor, el V mayor trae la sensible: medio tono que empuja hacia la tónica.",
  ),
  fixed(
    "modal",
    "i – ♭VII – ♭VI – V",
    [
      [0, "minor"],
      [10, "major"],
      [8, "major"],
      [7, "major"],
    ],
    "La bajada andaluza. El bajo cae paso a paso y los acordes van en paralelo.",
  ),
  fixed(
    "mixo",
    "I – ♭VII – IV – I",
    [
      [0, "major"],
      [10, "major"],
      [5, "major"],
      [0, "major"],
    ],
    "El ♭VII prestado del mixolidio. Suena a rock y no pide resolver.",
  ),
  fixed(
    "passing",
    "I – ♯I° – ii – V",
    [
      [0, "major"],
      [1, "dim"],
      [2, "minor"],
      [7, "major"],
    ],
    "Un disminuido de paso entre el I y el ii: el bajo sube por semitonos.",
  ),
];

/** The four rungs: each inversion alone, then all of them together. */
export const rungs = [
  {
    id: "root",
    label: "1 · Fundamental",
    bass: 0,
    about:
      "Primero, todos en posición fundamental: la fundamental siempre abajo. La mano salta, y está bien; así aprendes dónde vive cada acorde en estas cuerdas.",
  },
  {
    id: "first",
    label: "2 · Primera inversión",
    bass: 1,
    about:
      "Ahora todos con la tercera abajo. Es el mismo acorde con otro dibujo; la fundamental queda arriba y se oye más clara.",
  },
  {
    id: "second",
    label: "3 · Segunda inversión",
    bass: 2,
    about: "Ahora con la quinta abajo. Es el dibujo que más se olvida, y por eso vale la pena repetirlo.",
  },
  {
    id: "combine",
    label: "4 · Combinar",
    bass: undefined,
    about:
      "Ahora mezcla las tres. Desde el primer acorde, elige siempre el más cercano y mueve lo mínimo. Mira la nota que se queda quieta: es la bisagra entre los dos acordes. Cuando te salga, tócalo con la banda y luego llévalo a una canción que ya toques, sin salir de estas cuerdas.",
  },
] as const;
export type RungId = (typeof rungs)[number]["id"];

export type Station = { shape: Shape; root: number; quality: TriadQuality; held: number };
/**
 * The shapes of a route on one string set. Each chord takes a shape between the frets the person
 * chose when there is one, otherwise anywhere up to fret 15, and the whole route moves as little as possible.
 */
export function workshop(
  steps: Step[],
  key: number,
  set: string,
  rung: RungId,
  drops: number[],
  min: number,
  max: number,
): Station[] {
  const bass = rungs.find((r) => r.id === rung)!.bass;
  const options = steps.map(([offset, quality]) => {
    const chord = {
      root: pc(key + offset),
      intervals: triadIntervals[quality],
      labels: chordDegrees[quality],
    };
    const all = chordShapes(chord, drops, 0, 15).filter(
      (s) => stringSet(s) === set && (bass === undefined || s.bass === bass),
    );
    const near = all.filter((s) => s.min >= min && s.max <= max);
    return near.length ? near : all;
  });
  const shapes = connect(options);
  return shapes.map((shape, i) => ({
    shape,
    root: pc(key + steps[i][0]),
    quality: steps[i][1],
    held: i
      ? shape.positions.filter((p) => shapes[i - 1].positions.some((q) => q.midi === p.midi)).length
      : 0,
  }));
}
/** Total movement of a route, as the library measures it. */
export const routeTravel = (route: Station[]) =>
  route.slice(1).reduce((sum, s, i) => sum + travel(route[i].shape, s.shape), 0);

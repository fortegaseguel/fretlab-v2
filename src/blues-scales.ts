// The five- and six-note scales of rock, blues and soul. They are not modes of a seven-note scale,
// so they live apart from the families of the Atlas, with their own origin and their blue note.
export type BluesScale = {
  id: string;
  name: string;
  notes: number[];
  degrees: string[];
  /** Index of the blue note, the one that rubs on purpose. */
  blue?: number;
  origin: string;
  chords: string;
  use: string;
};
export const bluesScales: BluesScale[] = [
  {
    id: "pent-minor",
    name: "Pentatónica menor",
    notes: [0, 3, 5, 7, 10],
    degrees: ["1", "♭3", "4", "5", "♭7"],
    origin: "Es la menor natural sin la 2 ni la ♭6. Sin semitonos, ninguna nota roza con otra.",
    chords: "m7, y el 7 de todo el blues",
    use: "Acordes menores, rock y el blues entero. Sobre el I7 del blues su ♭3 roza con la tercera del acorde: ese roce es el blues.",
  },
  {
    id: "pent-major",
    name: "Pentatónica mayor",
    notes: [0, 2, 4, 7, 9],
    degrees: ["1", "2", "3", "5", "6"],
    origin:
      "Es la mayor sin la 4 ni la 7. Tiene las mismas notas que la pentatónica menor de su relativa, tres trastes más abajo.",
    chords: "maj7, 6, y el I7 del blues",
    use: "Acordes mayores y el I del blues, sobre todo en country, soul y pop. Sobre el IV7 su 3 choca con la séptima del acorde.",
  },
  {
    id: "blues-minor",
    name: "Blues menor",
    notes: [0, 3, 5, 6, 7, 10],
    degrees: ["1", "♭3", "4", "♭5", "5", "♭7"],
    blue: 3,
    origin: "La pentatónica menor con la ♭5 de paso entre la 4 y la 5.",
    chords: "7 y m7",
    use: "El blues y el rock. La ♭5 no se sostiene: sube a la 5 o baja a la 4.",
  },
  {
    id: "blues-major",
    name: "Blues mayor",
    notes: [0, 2, 3, 4, 7, 9],
    degrees: ["1", "2", "♭3", "3", "5", "6"],
    blue: 2,
    origin: "La pentatónica mayor con la ♭3, que casi siempre sube enseguida a la 3.",
    chords: "7 y 6 sobre el I",
    use: "El I del blues, el country y el soul. La ♭3 que sube a la 3 es el giro más reconocible del estilo.",
  },
];
export const bluesScaleById = (id: string) => bluesScales.find((s) => s.id === id) ?? bluesScales[0];

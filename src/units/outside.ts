import { dispositions } from "../chord-library";
import type { Pieces } from "../pieces/build";
import { inPosition, positionScales, scaleTetrads, type Tetrad } from "../position";
import { pc } from "../theory";
import { unit } from "./build";

// The scale harmonized in drop 3 and in harmonic minor, and the block «inside, outside and back».
// Each lesson goes at the end of the chapter where what it needs has already been taught.

const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const note = (midi: number) => names[pc(midi)] + (Math.floor(midi / 12) - 1);
const block = (midis: number[]) =>
  [...midis]
    .sort((a, b) => a - b)
    .map(note)
    .join("+");
const top = (midis: number[]) => note(Math.max(...midis));
/** The name of a tetrad as the studies write chords. */
const symbol = (t: Tetrad) =>
  t.name
    .replace("(maj7)", "Maj7")
    .replace("maj7♯5", "aug")
    .replace("°7", "dim7")
    .replace("♭", "b")
    .replace("♯", "#");
const drops = (id: string) => dispositions(4).find((d) => d.id === id)!.drops;

/** The seven chords of a scale in one place of the neck, by degree. */
function station(tetrads: Tetrad[], set: string, kind: string, min: number, max: number) {
  const route = inPosition(tetrads, set, drops(kind), min, max);
  const shape = (d: number) => route.find((s) => s.chord.degree === d)!.shape.positions.map((p) => p.midi);
  const chord = (d: number) => symbol(tetrads[d]);
  return { shape, chord };
}
type Station = ReturnType<typeof station>;
const pairs = ({ shape, chord }: Station, list: [number, number][]) =>
  list.map(([a, b]) => `${chord(a)} ${chord(b)} | ${block(shape(a))}:h ${block(shape(b))}:h`).join("; ");
const melodyDown = ({ shape, chord }: Station, list: [number, number][]) =>
  list
    .map(
      ([a, b]) =>
        `${chord(a)} ${chord(b)} | ${block(shape(a))}:q. ${top(shape(a))}:e ${block(shape(b))}:q. ${top(shape(b))}:e`,
    )
    .join("; ");
const song = ({ shape, chord }: Station, degrees: number[]) =>
  degrees
    .map((d) => `${chord(d)} | ${block(shape(d))}:q. ${block(shape(d))}:e r:q ${block(shape(d))}:q`)
    .join("; ");
/** Eight bars with the same shapes and different rhythms, as the final piece of a drop lesson. */
const dropPiece = ({ shape, chord }: Station, [a, b, c, d, e, f, g, h]: number[]) =>
  [
    `${chord(a)} | ${block(shape(a))}:h r:q ${top(shape(a))}:q`,
    `${chord(b)} | ${block(shape(b))}:q. ${block(shape(b))}:e r:h`,
    `${chord(c)} | r:e ${block(shape(c))}:q. ${block(shape(c))}:h`,
    `${chord(d)} | ${block(shape(d))}:q ${top(shape(d))} ${block(shape(d))}:h`,
    `${chord(e)} | ${block(shape(e))}:h r:q ${top(shape(e))}:q`,
    `${chord(f)} | ${block(shape(f))}:q. ${block(shape(f))}:e r:h`,
    `${chord(g)} ${chord(h)} | ${block(shape(g))}:q ${top(shape(g))} ${block(shape(h))}:q ${top(shape(h))}`,
    `${chord(a)} | ${block(shape(a))}:h. r:q`,
  ].join("; ");

const major = scaleTetrads(0, positionScales[0].notes);
const drop3 = station(major, "6–4–3–2", "drop3", 7, 12);
const harmonic = scaleTetrads(9, positionScales.find((s) => s.id === "harmonic")!.notes);
const minorDrop2 = station(harmonic, "4–3–2–1", "drop2", 5, 9);

export const outsideUnits: Record<string, ReturnType<typeof unit>[]> = {
  navigation: [
    unit(
      "Las tétradas de la escala en drop 3",
      "C ballad 72",
      "Drop 3 abre la tétrada cerrada bajando una octava la tercera voz contando desde arriba. El bajo queda en la sexta o en la quinta cuerda, separado por una cuerda vacía, y las otras tres voces van juntas arriba. Suena más ancho que el drop 2 y deja el bajo solo, como si tocaras con un bajista. Aquí la escala de {C} mayor da sus siete acordes con el bajo en la sexta cuerda, entre los trastes 7 y 12.",
      "¿Qué nota baja una octava cuando abres {C}–{E}–{G}–{B} en drop 3?",
      "{E}, la tercera voz contando desde arriba. Queda {E} en el bajo y {C}, {G} y {B} arriba: la primera inversión de {C}maj7.",
      "En el taller de tétradas, elige drop 3 y las cuerdas 6–4–3–2. Sube por los siete acordes y apaga la quinta cuerda con el dedo del bajo.",
      [
        "Subir por la escala en drop 3",
        "Dos acordes por compás. El bajo camina por la escala y arriba casi todo se mueve un paso.",
        pairs(drop3, [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 0],
        ]),
      ],
      [
        "Bajar y volver en drop 3",
        "De arriba abajo. La nota aguda suena sola un instante: es la melodía.",
        melodyDown(drop3, [
          [0, 6],
          [5, 4],
          [3, 2],
          [1, 0],
        ]),
      ],
      [
        "Una progresión con bajo propio",
        "{D}m7, {G}7, {C}maj7 y {A}m7. El bajo de la sexta cuerda hace de bajista.",
        song(drop3, [1, 4, 0, 5]),
      ],
    ),
    unit(
      "Drop 2 en la menor armónica",
      "A latin 84",
      "La menor armónica también da siete tétradas, y no todas son conocidas: {A}m(maj7), {B}m7♭5, {C}maj7♯5, {D}m7, {E}7, {F}maj7 y {G#}°7. La sensible, {G#}, aparece en tres de ellas y le da al dominante {E}7 su empuje. En drop 2 y en las cuatro cuerdas agudas caben entre los trastes 5 y 9 sin mover la mano.",
      "¿Qué tres acordes de {A} menor armónica llevan {G#}?",
      "{E}7, {G#}°7 y {C}maj7♯5. Los tres piden volver a {A}.",
      "En el taller de tétradas, elige la menor armónica y drop 2. Toca {D}m7, {E}7 y {A}m(maj7) y escucha cómo {G#} sube a {A}.",
      [
        "Subir por la menor armónica",
        "Dos acordes por compás. Escucha los dos acordes raros: {C}maj7♯5 y {G#}°7.",
        pairs(minorDrop2, [
          [0, 1],
          [2, 3],
          [4, 5],
          [6, 0],
        ]),
      ],
      [
        "Bajar y volver a {A}",
        "De arriba abajo. La voz aguda pasa por {G#} antes de llegar a casa.",
        melodyDown(minorDrop2, [
          [0, 6],
          [5, 4],
          [3, 2],
          [1, 0],
        ]),
      ],
      [
        "Una cadencia menor",
        "{B}m7♭5, {E}7, {A}m(maj7) y {F}maj7: el ii–V–i de la menor y su VI.",
        song(minorDrop2, [1, 4, 0, 5]),
      ],
    ),
  ],
  chromatic: [
    unit(
      "Dentro, fuera y regreso",
      "D fusion 96",
      "Tocar fuera es salir a propósito de la tonalidad unos pulsos y volver. No es tocar notas al azar: sales con una idea que se reconoce, el oído la sigue aunque sus notas no sean de casa, y al final aterrizas en una nota del acorde en un pulso fuerte. La salida crea tensión y el regreso la resuelve. Sin regreso, la salida suena a error; con regreso, suena a decisión.",
      "¿Qué hace que una nota de fuera suene a decisión y no a error?",
      "Que salga con una idea reconocible y vuelva a una nota del acorde en un pulso fuerte. El oído perdona la salida si oye el regreso.",
      "Improvisa sobre {D}m7: dos compases dentro, uno fuera con el mismo motivo medio tono arriba y uno de vuelta en {F} o en {A}.",
      [
        "Dentro: la frase en casa",
        "Todo es {D} dórico. Apréndete el motivo del primer compás: es el que va a salir.",
        "Dm7 | D4:e F4 A4 C5 A4:q G4; Dm7 | F4:e E4 D4:q r:h; Dm7 | A4:e C5 D5 C5 A4:q F4; Dm7 | E4:h D4:q r",
      ],
      [
        "Fuera: el mismo motivo medio tono arriba",
        "El compás 2 repite la forma en {Eb}. El acorde no cambia: la tensión la pone la melodía.",
        "Dm7 | D4:e F4 A4 C5 A4:q r; Dm7 | Eb4:e Gb4 Bb4 Db5 Bb4:q r; Dm7 | Eb4:e Gb4 Bb4 Db5 C5:q A4; Dm7 | F4:h D4:q r",
      ],
      [
        "Regreso a tiempo",
        "Fuera solo en los pulsos 3 y 4, y de vuelta en el 1 del compás siguiente. Cuanto más corta la salida, más clara.",
        "Dm7 | A4:e G4 F4 E4 D4:q r; Dm7 | F4:e A4 C5:q Db5:e Bb4 Gb4:q; Dm7 | F4:h. r:q; Dm7 | D5:e C5 A4 F4 E4:q D4",
      ],
    ),
    unit(
      "Side-stepping: medio tono y de vuelta",
      "A fusion 100",
      "El side-stepping es la salida más sencilla: tocas la misma escala medio tono arriba o abajo durante uno o dos pulsos y vuelves. Sobre {A}m7, {A} dórico es casa; {Bb} dórico está fuera y {Ab} dórico también. Funciona porque la mano no cambia de forma: solo se mueve un traste. El oído oye la misma idea desplazada, y por eso la sigue.",
      "Si estás en {A} dórico, ¿qué notas usas al salir medio tono arriba?",
      "Las de {Bb} dórico: {Bb}, {C}, {Db}, {Eb}, {F}, {G} y {Ab}. Cinco no están en casa, y por eso se nota la salida.",
      "Toca una frase de un compás en {A} dórico, repítela un traste arriba y vuelve. Después, un traste abajo.",
      [
        "Arriba medio tono",
        "El compás 2 es el compás 1 un traste arriba. El 3 vuelve a casa por grados.",
        "Am7 | A4:e C5 E5 G5 E5:q r; Am7 | Bb4:e Db5 F5 Ab5 F5:q r; Am7 | A4:e C5 E5:q D5:e C5 A4:q; Am7 | E4:h r:h",
      ],
      [
        "Abajo medio tono",
        "Ahora la salida baja. Suena más oscura, y el regreso a {G} y {A} se siente como luz.",
        "Am7 | E5:e D5 C5 A4 G4:q r; Am7 | Eb5:e Db5 B4 Ab4 Gb4:q r; Am7 | G4:e A4 C5:q E5:e D5 C5:q; Am7 | A4:h r:h",
      ],
      [
        "Dos pulsos fuera",
        "Dentro en la primera mitad, fuera en la segunda, y la llegada en el pulso 1.",
        "Am7 | A4:e B4 C5 E5 Bb4:e Db5 F5:q; Am7 | E5:h. r:q; Am7 | G4:e A4 C5 D5 Ab4:e B4 Eb5:q; Am7 | E5:q. D5:e C5:q A4",
      ],
    ),
    unit(
      "El motivo que sale y vuelve",
      "D swing 116",
      "Un motivo corto puede salir de la tonalidad trasladado entero: lo tocas sobre otra nota sin cambiar su forma. Si lo mueves por terceras menores, en tres pasos estás lejos y en el cuarto vuelves a la nota de partida. El oído reconoce la figura y acepta que sus notas cambien. Lo que no perdona es que la figura se deshaga: mantén el ritmo y la forma, y deja que las notas viajen.",
      "¿Por qué un motivo trasladado fuera suena coherente aunque sus notas no sean de la escala?",
      "Porque el oído reconoce la forma. Sigue la idea, no cada nota, y espera a que vuelva a casa.",
      "Inventa cuatro notas sobre {D}m7, tócalas desde {F}, desde {Ab} y desde {B}, y termina en {D} o en {F}.",
      [
        "El motivo en casa",
        "Cuatro corcheas y una nota larga. La figura es lo que vas a mover.",
        "Dm7 | D4:e E4 F4 A4 D5:h; Dm7 | C5:e A4 F4 E4 D4:h; Dm7 | F4:e G4 A4 C5 F5:h; Dm7 | E5:e C5 A4 G4 F4:q r",
      ],
      [
        "Subir por terceras menores",
        "Desde {D}, desde {F}, desde {Ab} y desde {B}. Al final, {F}: de vuelta en el acorde.",
        "Dm7 | D4:e E4 F4 A4 F4:e G4 Ab4 C5; Dm7 | Ab4:e Bb4 B4 Eb5 B4:e Db5 D5 F#5; Dm7 | F5:h D5:q r; Dm7 | A4:e F4 E4 D4 D4:h",
      ],
      [
        "Salir con ritmo, volver con calma",
        "La misma figura en tres sitios, siempre después de un silencio. El cuarto compás descansa en casa.",
        "Dm7 | r:q D5:e C5 A4:q F4; Dm7 | r:q Eb5:e Db5 Bb4:q Gb4; Dm7 | r:q E5:e D5 B4:q G4; Dm7 | F4:h. r:q",
      ],
    ),
  ],
  colors: [
    unit(
      "Pentatónica superpuesta",
      "C fusion 96",
      "Una pentatónica son cinco notas que la mano ya conoce, y por eso es la forma más fácil de llevar lejos. Sobre {G}7, la pentatónica de {Db} mayor da {Db}, {Eb}, {F}, {Ab} y {Bb}: la ♭5, la ♭13, la séptima, la ♭9 y la ♯9. Es casi la escala alterada, con una digitación que ya tienes. Tócala sobre el dominante y resuelve en {C}maj7: la salida dura un compás y la llegada lo explica todo.",
      "¿Qué tensiones de {G}7 hay en la pentatónica de {Db}?",
      "{Db} es la ♭5, {Eb} la ♭13, {Ab} la ♭9 y {Bb} la ♯9. {F}, la séptima, es la única nota del acorde.",
      "Toca la pentatónica de {D} menor sobre {D}m7 y, en el compás de {G}7, la misma forma desde {Db}. Resuelve siempre en {E} o en {C}.",
      [
        "La pentatónica de casa",
        "{D} menor pentatónica sobre todo el ii–V–I. Suena bien porque no sale nunca.",
        "Dm7 | D4:e F4 G4 A4 C5:q A4; G7 | B4:e D5 C5 A4 G4:h; Cmaj7 | E4:e G4 A4 C5 E5:h; Cmaj7 | D5:q C5 r:h",
      ],
      [
        "Un tritono más allá",
        "En el compás de {G}7, la pentatónica de {Db}. Baja por ella y cae en {E}.",
        "Dm7 | D4:e F4 G4 A4 C5:q A4; G7alt | Bb4:e Ab4 F4 Eb4 Db4:q F4; Cmaj7 | E4:h G4:q r; Cmaj7 | C5:h. r:q",
      ],
      [
        "Subir por la pentatónica lejana",
        "Ahora sube, y la nota más aguda, {Bb}, es la ♯9. Después, {G} y {E}: casa.",
        "Dm7 | A4:e C5 D5 F5 D5:q r; G7alt | Db5:e Eb5 F5 Ab5 Bb5:q Ab5; Cmaj7 | G5:h E5:q r; Cmaj7 | C5:h. r:q",
      ],
    ),
    unit(
      "Simetría para salir y volver",
      "C swing 116",
      "Las escalas simétricas repiten su forma, y eso las hace perfectas para salir. La disminuida semitono–tono sobre {G}7♭9 se repite cada tres trastes: cualquier figura vale tres trastes más arriba. La de tonos enteros, sobre un dominante con la quinta aumentada, se repite cada dos. Las dos suenan a camino, no a casa, así que viven en el compás del dominante y se resuelven al siguiente.",
      "¿Por qué la escala disminuida se repite cada tres trastes?",
      "Porque alterna semitono y tono, y ese par cabe cuatro veces en la octava. Cualquier forma que toques sirve tres trastes más arriba.",
      "Toca una figura de cuatro notas de la disminuida sobre {G}7♭9, súbela tres trastes, otra vez tres, y resuelve en {E} sobre {C}maj7.",
      [
        "Disminuida sobre el dominante",
        "Ocho notas en un compás: {G}, {Ab}, {Bb}, {B}, {Db}, {D}, {E} y {F}. Después, la casa.",
        "G7b9 | G4:e Ab4 Bb4 B4 Db5 D5 E5 F5; Cmaj7 | E5:h. r:q; G7b9 | F5:e E5 D5 Db5 B4 Bb4 Ab4 G4; Cmaj7 | G4:h. r:q",
      ],
      [
        "Tonos enteros",
        "Seis notas a un tono de distancia. Ninguna tira hacia un lado: por eso flotan y piden aterrizar.",
        "G7 | G4:e A4 B4 C#5 D#5:q F5; Cmaj7 | E5:h. r:q; G7 | F5:e D#5 C#5 B4 A4:q G4; Cmaj7 | E4:h. r:q",
      ],
      [
        "Una figura que se mueve sola",
        "La misma figura disminuida desde {Ab} y desde {F}, y la llegada en {E}.",
        "Dm7 | D5:e F5 E5 C5 A4:h; G7b9 | Ab4:e B4 Bb4 G4 F4:e Ab4 G4 E4; Cmaj7 | E4:h r:q G4; Cmaj7 | C5:h. r:q",
      ],
    ),
  ],
  harmony: [
    unit(
      "El ii–V que se escapa medio tono",
      "C swing 112",
      "En el capítulo de cromatismos deslizabas un acorde una corchea antes de su destino. Aquí sale la armonía entera: el ii–V de {C}, {D}m7 y {G}7, sube medio tono a {Eb}m7 y {Ab}7 durante un compás y vuelve. Es lo que hace un pianista para crear tensión en un vamp. La melodía puede seguir al acorde fuera o quedarse dentro y chocar a propósito, siempre que vuelvan juntos.",
      "¿Por qué {Eb}m7 entre dos {D}m7 no suena a error?",
      "Porque dura poco y vuelve. Todas las voces suben medio tono y bajan medio tono: es el cromatismo de paso hecho acorde.",
      "Toca el ii–V en drop 2, súbelo un traste un compás y vuelve. Después improvisa encima con side-stepping en el mismo compás.",
      [
        "Medio tono arriba en el mismo acorde",
        "{D}m7, {Eb}m7 y {D}m7. La mano sube un traste y baja: nada más.",
        "Dm7 | D3+A3+C4+F4:q. D3+A3+C4+F4:e r:h; Ebm7 | Eb3+Bb3+Db4+Gb4:q. Eb3+Bb3+Db4+Gb4:e r:h; Dm7 | D3+A3+C4+F4:q. D3+A3+C4+F4:e r:q D3+A3+C4+F4:q; Dm7 | D3+A3+C4+F4:h. r:q",
      ],
      [
        "El ii–V que se escapa",
        "El segundo compás es el primero un traste arriba. El cuarto llega a {C}maj7 desde dentro.",
        "Dm7 G7 | D3+A3+C4+F4:h G2+F3+B3+D4; Ebm7 Ab7 | Eb3+Bb3+Db4+Gb4:h Ab2+Gb3+C4+Eb4; Dm7 G7 | D3+A3+C4+F4:h G2+F3+B3+D4; Cmaj7 | C3+G3+B3+E4:h. r:q",
      ],
      [
        "Melodía encima del deslizamiento",
        "La melodía sube medio tono con el acorde y vuelve con él. Escucha que nunca choca.",
        "Dm7 | A4:e C5 D5 F5 E5:q D5; Ebm7 | Bb4:e Db5 Eb5 Gb5 F5:q Eb5; Dm7 | D5:h r:q A4; Dm7 | C5:h. r:q",
      ],
    ),
  ],
};

export const outsidePieces: Pieces = {
  navigation: {
    11: [
      "Drop 3 con bajo propio",
      "C ballad 72",
      "Toda la pieza con el bajo en la sexta cuerda. Deja que el bajo y la voz aguda se contesten.",
      dropPiece(drop3, [0, 5, 1, 4, 2, 5, 1, 4]),
    ],
    12: [
      "Tango en la menor armónica",
      "A latin 84",
      "Los siete acordes de la menor armónica en la misma zona. Acentúa {G#} cada vez que aparezca.",
      dropPiece(minorDrop2, [0, 3, 1, 4, 5, 2, 1, 4]),
    ],
  },
  chromatic: {
    11: [
      "Salir y volver",
      "D fusion 96",
      "Dos salidas medio tono arriba, cada una con su regreso. Antes de tocar, marca en qué pulso vuelves.",
      "Dm7 | D4:e F4 A4 C5 A4:q r; Dm7 | G4:e F4 E4:q D4:h; Dm7 | r:e Eb4:e Gb4 Bb4 Db5:q Bb4; Dm7 | A4:h. r:q; Dm7 | F4:q. A4:e C5:q D5; Dm7 | Eb5:e Db5 Bb4 Gb4 F4:h; Dm7 | E4:e F4 A4:q C5:q A4; Dm7 | D4:h r:h",
    ],
    12: [
      "Un traste de distancia",
      "A fusion 100",
      "La frase sale un traste arriba, otro abajo y siempre vuelve a {A} dórico. La mano no cambia de forma.",
      "Am7 | A4:e C5 E5 G5 E5:q r; Am7 | Bb4:e Db5 F5:q Ab5:h; Am7 | G5:q. E5:e D5:q C5; Am7 | A4:h r:h; Am7 | r:e E5:e D5 C5 Ab4:q Eb5; Am7 | E5:h. r:q; Am7 | C5:e D5 E5:q Bb4:e Db5 F5:q; Am7 | E5:q A4:h r:q",
    ],
    13: [
      "La figura viajera",
      "D swing 116",
      "La misma figura sale por terceras menores, cruza el dominante y aterriza en {C}. Mantén el ritmo aunque las notas se alejen.",
      "Dm7 | D4:e E4 F4 A4 D5:h; Dm7 | r:q F4:e G4 Ab4 C5 Ab4:q; Dm7 | Bb4:e B4 Eb5 B4 Db5:q D5; Dm7 | F5:h. r:q; G7 | r:e G4:e A4 B4 D5:q B4; G7 | Ab4:e Bb4 B4 Eb5 Db5:h; Cmaj7 | C5:q. B4:e G4:q E4; Cmaj7 | C4:h r:h",
    ],
  },
  colors: {
    10: [
      "Cinco notas lejos",
      "C fusion 96",
      "Cada {G}7 trae la pentatónica de {Db}. Cada {C}maj7 la resuelve. Toca las salidas con la misma calma que las llegadas.",
      "Dm7 | D4:e F4 G4 A4 C5:q r; G7alt | Db5:e Bb4 Ab4 F4 Eb4:h; Cmaj7 | E4:q. G4:e B4:q r; Cmaj7 | C5:h. r:q; Dm7 | A4:e C5 D5:q F5:e D5 C5:q; G7alt | Bb4:q Ab4 F4:e Db4 Eb4:q; Cmaj7 | E4:h r:q G4; Cmaj7 | C5:h. r:q",
    ],
    11: [
      "Puentes simétricos",
      "C swing 116",
      "Un dominante con la disminuida, otro con tonos enteros. Los dos son puentes: lo que importa es la orilla de llegada.",
      "Dm7 | F4:e A4 C5 E5 D5:h; G7b9 | Db5:e B4 Bb4 Ab4 G4:q F4; Cmaj7 | E4:h. r:q; Cmaj7 | r:e G4:e B4 D5 C5:h; Dm7 | A4:q. F4:e D4:q r; G7 | F4:e G4 A4 B4 C#5:q D#5; Cmaj7 | E5:h C5:q r; Cmaj7 | C5:h. r:q",
    ],
  },
  harmony: {
    12: [
      "El vamp que se escapa",
      "C swing 112",
      "Primero los acordes salen y vuelven; después la melodía hace el mismo viaje. Las dos veces, la casa es {C}maj7.",
      "Dm7 G7 | D3+A3+C4+F4:h G2+F3+B3+D4; Ebm7 Ab7 | Eb3+Bb3+Db4+Gb4:q. Eb3+Bb3+Db4+Gb4:e Ab2+Gb3+C4+Eb4:h; Dm7 G7 | r:q D3+A3+C4+F4:q G2+F3+B3+D4:h; Cmaj7 | C3+G3+B3+E4:h. r:q; Dm7 | A4:e C5 D5 F5 E5:q D5; Ebm7 | Bb4:e Db5 Eb5 Gb5 F5:h; Dm7 G7 | D5:q C5 B4:e A4 G4:q; Cmaj7 | E4:h r:h",
    ],
  },
};

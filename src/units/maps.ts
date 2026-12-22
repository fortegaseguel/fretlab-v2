import { chordShapes, connect, dispositions, stringSet } from "../chord-library";
import { arpeggio, enclose, inPosition, positionScales, scaleTetrads } from "../position";
import { tuning } from "../session";
import { pc } from "../theory";
import type { Pieces } from "../pieces/build";
import { unit } from "./build";

// Lessons that grew out of the tools of the neck and the harmony maps. Each one is added at the end
// of the chapter where what it needs has already been taught.

const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const note = (midi: number) => names[pc(midi)] + (Math.floor(midi / 12) - 1);
const block = (midis: number[]) =>
  [...midis]
    .sort((a, b) => a - b)
    .map(note)
    .join("+");
const top = (midis: number[]) => note(Math.max(...midis));

const drop2 = dispositions(4).find((d) => d.id === "drop2")!.drops;
const major = positionScales[0].notes;
const cMajor = scaleTetrads(0, major);
const position = inPosition(cMajor, "4–3–2–1", drop2, 7, 10);
const shapeOf = (degree: number) =>
  position.find((s) => s.chord.degree === degree)!.shape.positions.map((p) => p.midi);
const chord = (degree: number) => cMajor[degree].name.replace("♭", "b");

/** The seven chords of C major between frets 7 and 10, written from the shapes of the neck. */
const sevenUp = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 0],
]
  .map(([a, b]) => `${chord(a)} ${chord(b)} | ${block(shapeOf(a))}:h ${block(shapeOf(b))}:h`)
  .join("; ");
const sevenDown = [
  [0, 6],
  [5, 4],
  [3, 2],
  [1, 0],
]
  .map(
    ([a, b]) =>
      `${chord(a)} ${chord(b)} | ${block(shapeOf(a))}:q. ${top(shapeOf(a))}:e ${block(shapeOf(b))}:q. ${top(shapeOf(b))}:e`,
  )
  .join("; ");
const twoFive = [1, 4, 0, 5]
  .map((d) => `${chord(d)} | ${block(shapeOf(d))}:q. ${block(shapeOf(d))}:e r:q ${block(shapeOf(d))}:q`)
  .join("; ");

/** Arpeggios of the position: up and back down, and the same line with enclosures. */
const arp = (degree: number, min = 7, max = 10) =>
  arpeggio(cMajor[degree], tuning, min, max).map((n) => n.midi);
const eighths = (midis: number[]) => midis.map((m, i) => note(m) + (i ? "" : ":e")).join(" ");
const upDown = (degree: number) => {
  const line = arp(degree);
  const up = line.slice(0, 8),
    down = [...line].reverse().slice(0, 8);
  return [up, down];
};
const [cUp, cDown] = upDown(0);
const cmajArp = `Cmaj7 | ${eighths(cUp)}; Cmaj7 | ${eighths(cDown)}; Cmaj7 | ${eighths(cUp.slice(0, 4))} ${note(cUp[4])}:h; Cmaj7 | ${note(cDown[7])}:h. r:q`;
const dArp = arp(1),
  gArp = arp(4);
const twoChords = `Dm7 | ${eighths(dArp.slice(0, 8))}; Dm7 | ${eighths([...dArp].reverse().slice(0, 6))} r:q; G7 | ${eighths(gArp.slice(0, 8))}; G7 | ${eighths([...gArp].reverse().slice(0, 4))} ${note([...gArp].reverse()[4])}:h`;
const enclosed = enclose(arpeggio(cMajor[0], tuning, 7, 10), [...major], tuning, 7, 10).map((n) => n.midi);
const encLine = [
  `Cmaj7 | ${eighths(enclosed.slice(0, 6))} ${note(enclosed[6])}:q`,
  `Cmaj7 | ${eighths(enclosed.slice(7, 9))} ${note(enclosed[9])}:h r:q`,
  `Cmaj7 | ${eighths(enclosed.slice(10, 15))} ${note(enclosed[15] ?? enclosed[14])}:q.`,
  `Cmaj7 | ${note(enclosed.at(-1)!)}:h. r:q`,
].join("; ");

/** Upper chords over the bass: the shape the guitar plays, the chord that sounds. */
const upper = (root: number, intervals: number[], min = 5, max = 10) => {
  const options = chordShapes({ root, intervals, labels: intervals.map(String) }, drop2, min, max).filter(
    (s) => stringSet(s) === "4–3–2–1",
  );
  return options;
};
const route = (chords: [number, number[]][]) =>
  connect(chords.map(([r, i]) => upper(r, i))).map((s) => s.positions.map((p) => p.midi));
const m7 = [0, 3, 7, 10],
  maj7 = [0, 4, 7, 11],
  half = [0, 3, 6, 10];
// Em7 over C, Cmaj7 over A, Fmaj7 over D, Bm7♭5 over G.
const [emOverC, cOverA, fOverD, bOverG] = route([
  [4, m7],
  [0, maj7],
  [5, maj7],
  [11, half],
]);
const sameShape = emOverC;
const insideTake1 = `Cmaj7 | ${block(emOverC)}:h. r:q; Am7 | ${block(cOverA)}:h. r:q; Dm7 | ${block(fOverD)}:h. r:q; G7 | ${block(bOverG)}:h ${block(bOverG)}:q r`;
const insideTake2 = ["Cmaj7", "Am7", "G", "Em7"]
  .map((c) => `${c} | ${block(sameShape)}:q. ${block(sameShape)}:e r:q ${top(sameShape)}:q`)
  .join("; ");
const insideTake3 = `Cmaj7 | ${block(emOverC)}:q r:e ${top(emOverC)}:e ${block(emOverC)}:h; Am7 | ${block(cOverA)}:q r:e ${top(cOverA)}:e ${block(cOverA)}:h; Dm7 G7 | ${block(fOverD)}:q ${top(fOverD)} ${block(bOverG)}:q ${top(bOverG)}; Cmaj7 | ${block(emOverC)}:h. r:q`;

export const mapsUnits: Record<string, ReturnType<typeof unit>[]> = {
  sevenths: [
    unit(
      "Siete tétradas en una posición",
      "C ballad 72",
      "Hasta ahora cada tétrada tenía su propio sitio en el mástil. Aquí la mano se queda entre los trastes 7 y 10, y la escala de {C} mayor te da sus siete acordes: {C}maj7, {D}m7, {E}m7, {F}maj7, {G}7, {A}m7 y {B}m7♭5. No son siete formas para memorizar. Debajo de los dedos hay una sola escala, y cada acorde es esa escala tomada de tres en tres. Por eso, para pasar al siguiente, cada voz sube a su nota vecina.",
      "¿Por qué de {C}maj7 a {D}m7 se mueven las cuatro notas?",
      "Porque no comparten ninguna. Cada voz sube un paso de la escala, nunca salta: medio tono o un tono.",
      "En el taller de tétradas en posición, sube y baja por los siete sin levantar la mano de la zona. Luego cambia a la disposición shell y repítelo con tres notas.",
      [
        "Subir por la escala",
        "Dos acordes por compás. Escucha cómo cada voz da un paso y el color cambia sin moverte de sitio.",
        sevenUp,
      ],
      [
        "Bajar y volver",
        "Ahora de arriba abajo. La nota aguda de cada acorde suena sola un instante: es la melodía que forman.",
        sevenDown,
      ],
      [
        "Una progresión sin mover la mano",
        "{D}m7, {G}7, {C}maj7 y {A}m7 en la misma zona. Así suena una canción tocada con los acordes de una posición.",
        twoFive,
      ],
    ),
    unit(
      "El arpegio entero en una posición",
      "C ballad 76",
      "Un arpegio no tiene por qué ser una forma de cuatro notas. En una zona de cuatro trastes caben todas las notas de {C}maj7, de la cuerda grave a la aguda: más de dos octavas sin mover la mano. La regla es un dedo por traste, el índice en el primero. Cuando eso esté cómodo, rodea cada nota: primero la nota de la escala que está encima, después la de medio tono abajo, y entonces la nota del acorde. El ejercicio empieza a sonar a frase.",
      "¿Qué cambia cuando rodeas una nota del acorde antes de tocarla?",
      "Que llega con más fuerza. Las dos notas de alrededor crean una pequeña tensión y la nota del acorde la resuelve.",
      "En el taller, elige el arpegio en posición, súbelo y bájalo con el metrónomo lento y después activa «Rodear cada nota».",
      [
        "Todo el acorde, de abajo arriba",
        "Corcheas parejas, sin acentos. Escucha cómo el acorde sigue sonando aunque las notas vayan de una en una.",
        cmajArp,
      ],
      [
        "Dos acordes, la misma mano",
        "{D}m7 y {G}7 en la misma zona. Al cambiar de acorde, la mano no se mueve: cambian las notas que eliges.",
        twoChords,
      ],
      [
        "Rodear las notas",
        "Arriba, abajo y llegada. Cada grupo de tres termina en una nota de {C}maj7.",
        encLine,
      ],
    ),
  ],
  navigation: [
    unit(
      "Contar trastes entre cuerdas",
      "G pop 92",
      "¿Cuántos trastes hay de {G} a {B}? En la misma cuerda, cuatro. En la cuerda de al lado, uno menos de lo que esperas: las cuerdas están afinadas a una cuarta, así que cada vez que cruzas restas cinco. Hay una excepción, entre la tercera y la segunda cuerda: están a una tercera mayor, y ahí restas cuatro. Con esa regla y su excepción encuentras cualquier intervalo sin mirar un diagrama.",
      "Desde una nota de la cuarta cuerda, ¿dónde está su quinta en la tercera?",
      "Dos trastes más arriba. Una quinta son siete trastes, y al cruzar una cuerda restas cinco.",
      "Abre el taller de contar trastes. Elige la tercera mayor y toca una nota en cada cuerda: di dónde está antes de que el mástil te lo muestre. Después, haz el reto rápido.",
      [
        "Terceras con nombre",
        "Fundamental, tercera, quinta. La tercera casi siempre está en la cuerda de al lado, un traste más atrás.",
        "G | G3:q B3 D4:q B3; C | C4:q E4 G4:q E4; D | D4:q F#4 A4:q F#4; G | B3:q G3:q r:h",
      ],
      [
        "Quintas que cruzan",
        "La quinta, dos trastes más arriba en la cuerda de al lado. Y la octava, otra cuerda más allá.",
        "G | G3:e D4 G4:q D4:h; Em | E3:e B3 E4:q B3:h; C | C4:e G4 C5:q G4:h; D | D4:e A4 D5:q r:h",
      ],
      [
        "Sextas",
        "Una cuerda en medio y casi el mismo traste. La sexta suena dulce, y por eso tanta música la usa.",
        "G | B3:q G4:q. B3:e G4:q; C | C4:q A4:q. C4:e A4:q; D | D4:q B4:q. D4:e B4:q; G | D4:q B4:h r:q",
      ],
    ),
  ],
  modes: [
    unit(
      "Del modo más claro al más oscuro",
      "D fusion 88",
      "Los siete modos sobre la misma tónica se pueden ordenar como una luz que se apaga. Del lidio al jónico baja la cuarta; al mixolidio, la séptima; al dórico, la tercera; al eólico, la sexta; al frigio, la segunda; y al locrio, la quinta. Cada paso baja una sola nota. Es el círculo de quintas visto desde casa: las notas que están a la derecha brillan y las de la izquierda oscurecen.",
      "¿Qué nota cambia entre el mixolidio y el dórico?",
      "La tercera. Baja medio tono, y el acorde de la tónica pasa de mayor a menor.",
      "En Consulta, abre el círculo en grados y pasa de un modo al siguiente: mira qué punto se mueve. Después toca la pieza y nombra el modo de cada compás.",
      [
        "Lidio y jónico",
        "La misma frase dos veces. La primera con {G#}, la segunda con {G}: así se oye la cuarta que baja.",
        "Dmaj7 | D4:e E4 F#4 G#4 A4:h; Dmaj7 | G#4:q. F#4:e E4:h; Dmaj7 | D4:e E4 F#4 G4 A4:h; Dmaj7 | G4:q. F#4:e D4:h",
      ],
      [
        "Mixolidio y dórico",
        "Primero baja la séptima, a {C}. Después baja la tercera, a {F}. El acorde se oscurece en dos pasos.",
        "D7 | A4:e C5 B4 A4 F#4:h; D7 | C5:q. A4:e F#4:h; Dm7 | A4:e C5 B4 A4 F4:h; Dm7 | B4:q. A4:e F4:h",
      ],
      [
        "Eólico, frigio y locrio",
        "La sexta baja a {Bb}, la segunda a {Eb} y, al final, la quinta a {Ab}. Ya no hay suelo firme.",
        "Dm | A4:e Bb4 A4 F4 D4:h; Dm | Eb4:q. F4:e D4:h; Dm7b5 | Ab4:e F4 Eb4 C4 D4:h; Dm | D4:h. r:q",
      ],
    ),
  ],
  cadences: [
    unit(
      "Muchos caminos a casa",
      "C swing 112",
      "El dominante no es la única puerta para llegar a {C}maj7. El sustituto tritonal llega desde medio tono arriba. El ♭VII7 entra por detrás, con sabor a blues. El cuarto menor deja caer su tercera medio tono, y el disminuido baja sus cuatro notas a la vez. Cambian el color del camino, no el destino. Lo que tienen en común es que alguna nota llega a casa por medio tono.",
      "¿Qué nota de {Db}7 baja medio tono a la tercera de {C}maj7?",
      "Su tercera, {F}, que baja a {E}. La séptima, {Cb}, sube a {C}: es el mismo tritono que el de {G}7.",
      "En Consulta, abre «Caminos a casa» y escucha cada camino. Elige dos y toca la pieza parando en cada llegada.",
      [
        "El dominante y su sustituto",
        "{G}7 y {Db}7 llegan al mismo sitio. Fíjate en {F} que baja a {E}: está en los dos.",
        "G7 | B4:q. A4:e G4:q F4; Cmaj7 | E4:h. r:q; Db7 | F4:q. Ab4:e B4:q F4; Cmaj7 | E4:h C5:q r",
      ],
      [
        "La puerta de atrás y el cuarto menor",
        "{Bb}7 llega desde abajo; {F}m6 deja caer su {Ab} a {G}. Dos llegadas suaves, sin la sensible.",
        "Bb7 | D5:q. C5:e Bb4:q Ab4; Cmaj7 | G4:h. r:q; Fm6 | Ab4:q. F4:e D4:q Ab4; Cmaj7 | G4:h E4:q r",
      ],
      [
        "El disminuido que cae",
        "{B}°7 es un dominante sin fundamental. Sus notas caen medio tono a la casa.",
        "Bdim7 | D4:e F4 Ab4 B4 Ab4:h; Cmaj7 | G4:h. r:q; G7b9 | Ab4:q. F4:e D4:q B3; Cmaj7 | C4:h E4:q r",
      ],
    ),
  ],
  harmony: [
    unit(
      "Acordes dentro de acordes",
      "C ballad 72",
      "Quita la fundamental de {C}maj9 y quedan {E}, {G}, {B} y {D}: un {E}m7 que seguramente ya sabes tocar. Si el bajista toca {C}, tu {E}m7 suena a {C}maj9. Lo mismo pasa en todas las familias: {C}maj7 sobre {A} es {A}m9, {F}maj7 sobre {D} es {D}m9 y {B}m7♭5 sobre {G} es {G}9. Muchos acordes que parecen difíciles ya los tienes en las manos.",
      "Si tocas {E}m7 sobre un bajo en {A}, ¿qué acorde suena?",
      "{A}m11: la quinta, la séptima, la novena y la oncena de {A}. La misma forma cambia de nombre al cambiar el bajo.",
      "En Consulta, abre «Acordes dentro de acordes». Toca cada forma sola y después con el bajo. Luego toca la pieza sin la fundamental en ningún acorde.",
      [
        "Un ii–V–I con acordes de arriba",
        "Ningún acorde tiene su fundamental: la pone la banda. Escucha cómo suenan más grandes que lo que tocas.",
        insideTake1,
      ],
      [
        "La misma forma, otro bajo",
        "La guitarra no cambia de forma en todo el ejemplo. Cambia el bajo, y con él el nombre del acorde.",
        insideTake2,
      ],
      [
        "Arriba, una melodía",
        "La nota aguda de cada forma suena sola un instante. Es la melodía que los acordes llevan dentro.",
        insideTake3,
      ],
    ),
    unit(
      "Qué escala sobre cada acorde",
      "C fusion 90",
      "Cada acorde tiene una o dos escalas que le quedan seguras. Sobre un menor de paso, el dórico. Sobre un dominante que se tensa, la alterada. Sobre un mayor que flota, el lidio. Sobre el semidisminuido, el locrio con la novena natural. No es una regla: es un punto de partida que suena bien desde la primera nota. En Consulta tienes la tabla completa, con el color de cada una.",
      "¿Qué nota distingue el lidio del jónico sobre {C}maj7?",
      "La cuarta: {F#} en lugar de {F}. Es la que hace flotar el acorde.",
      "Abre la tabla «Acorde → escala» en Consulta. Escucha cada acorde con su escala y después toca la pieza diciendo la escala de cada compás.",
      [
        "Dórico sobre el menor",
        "Sobre {D}m7, la sexta mayor, {B}, abre el acorde. Apóyate en ella sin miedo.",
        "Dm7 | D4:e E4 F4 G4 A4:q B4; Dm7 | C5:q. B4:e A4:h; Dm7 | F4:e G4 A4 B4 C5:q A4; Dm7 | B4:h. r:q",
      ],
      [
        "Alterada sobre el dominante",
        "{G}7 con todas sus tensiones: {Ab}, {Bb}, {Db} y {Eb}. La resolución en {C}maj7 suena a alivio.",
        "G7alt | Ab4:e Bb4 B4 Db5 Eb5:q F5; Cmaj7 | E5:h. r:q; G7alt | F5:e Eb5 Db5 B4 Ab4:h; Cmaj7 | G4:h. r:q",
      ],
      [
        "Lidio sobre el mayor",
        "{F#} sobre {C}maj7. No la resuelvas: déjala sonar y escucha cómo el acorde se queda en el aire.",
        "Cmaj7 | E4:e F#4 G4 B4 A4:h; Cmaj7 | F#4:q. G4:e E4:h; Cmaj7 | B4:e A4 F#4 E4 D4:q E4; Cmaj7 | E4:h. r:q",
      ],
    ),
  ],
  interchange: [
    unit(
      "Siete modos, siete familias",
      "C pop 96",
      "Cada modo de {C} es una familia de siete acordes. El jónico es tu casa; los demás te prestan lo que tienen distinto. Del mixolidio sale {Bb}; del dórico, {F}7; del eólico, {Ab} y {F}m; del frigio, {Db}maj7; del lidio, {D}7; del locrio, {Gb}maj7. En Consulta está la tabla completa: lo marcado en cada fila es lo que puedes pedir prestado.",
      "¿De qué modo viene {Db}maj7 en la tonalidad de {C}?",
      "Del frigio: es el único modo de {C} con la segunda bajada, y su acorde sobre esa nota es mayor.",
      "Abre «Modos paralelos» en Consulta. Toca cada acorde marcado de una fila y vuelve siempre a {C}. Luego toca la pieza y nombra el modo de cada préstamo.",
      [
        "Del mixolidio y del eólico",
        "{Bb} y {Ab} entran desde abajo y oscurecen la casa sin salir de ella.",
        "C | E4:q G4:e C5 E5:h; Bb | D5:q. C5:e Bb4:h; Ab | C5:q Eb5:e C5 Ab4:h; C | G4:h. r:q",
      ],
      [
        "Del dórico y del frigio",
        "{F}7 trae el {Eb} del dórico; {Db}maj7, el medio tono del frigio.",
        "C | G4:e E4 C4:q E4:h; F7 | Eb4:q. F4:e A4:h; Dbmaj7 | F4:q Ab4:e C5 Db5:h; C | C5:h. r:q",
      ],
      [
        "Del lidio y del locrio",
        "{D}7 trae la luz del {F#}; {Gb}maj7, la sombra del locrio. Los dos vuelven a {C}.",
        "C | E4:e G4 B4:q A4:h; D7 | F#4:q. A4:e C5:h; Gbmaj7 | Bb4:q Db5:e F5 Db5:h; C | C5:h. r:q",
      ],
    ),
  ],
  solos: [
    unit(
      "Retratos: una pieza para cada color",
      "A ballad 70",
      "Un concepto se entiende de verdad cuando suena a algo. Aquí cada pieza es el retrato de un color. El semidisminuido, que siempre llega antes de un dominante y nunca se queda. El lidio, que flota y no quiere resolver. Y el ♭VI, que apaga la luz de un acorde mayor por un momento. Tócalas como si cada acorde fuera un personaje con su propio carácter.",
      "¿Por qué el semidisminuido casi nunca termina una pieza?",
      "Porque su quinta disminuida pide moverse. Suena a pregunta, y la respuesta suele ser un dominante y después la tónica.",
      "Toca cada retrato y escribe en una frase qué te dice ese acorde. Después inventa cuatro compases tuyos con el mismo personaje.",
      [
        "El semidisminuido que siempre llega antes",
        "{B}m7♭5 aparece, empuja hacia {E}7 y desaparece en {A} menor. Nunca se queda: es su manera de ser.",
        "Bm7b5 | D5:q. C5:e A4:q F4; E7b9 | G#4:h F4:q E4; Am | A4:h. r:q; Am | r:e C5:e E5:q D5:q C5; Bm7b5 | F5:q. D5:e B4:q A4; E7b9 | G#4:e B4 D5:q F5:h; Am | E5:q. C5:e A4:h; Am | A4:h. r:q",
      ],
      [
        "El lidio que flota",
        "{D#} sobre {A}maj7 y un acorde de {B} que no empuja a ningún sitio. Déjalo flotar.",
        "Amaj7 | E5:q. D#5:e C#5:h; B | D#5:e F#5 E5:q D#5:h; Amaj7 | C#5:q B4:e A4 G#4:h; B | F#4:h. r:q; Amaj7 | r:e E4:e A4:q C#5:q D#5; B | F#5:q. D#5:e B4:h; Amaj7 | G#4:e A4 C#5:q D#5:h; Amaj7 | E5:h. r:q",
      ],
      [
        "El ♭VI que oscurece",
        "{A} mayor y, de pronto, {F}maj7: la misma luz con una nube encima. Al final, {D}m6 y la casa otra vez.",
        "A | C#5:q. E5:e A4:h; Fmaj7 | C5:q. A4:e E4:h; A | E4:e A4 C#5:q B4:h; Fmaj7 | C5:h. r:q; A | r:e A4:e C#5:q E5:q C#5; Fmaj7 | E5:q. C5:e A4:q F4; Dm6 | F4:e A4 D5:q B4:h; A | A4:h. r:q",
      ],
    ),
  ],
};

/** Final pieces of the new lessons, written with the same shapes as their examples. */
const pieceSevenths = [
  `Cmaj7 | ${block(shapeOf(0))}:h r:q ${top(shapeOf(0))}:q`,
  `Am7 | ${block(shapeOf(5))}:q. ${block(shapeOf(5))}:e r:h`,
  `Dm7 | r:e ${block(shapeOf(1))}:q. ${block(shapeOf(1))}:h`,
  `G7 | ${block(shapeOf(4))}:q ${top(shapeOf(4))} ${block(shapeOf(4))}:h`,
  `Em7 | ${block(shapeOf(2))}:h r:q ${top(shapeOf(2))}:q`,
  `Am7 | ${block(shapeOf(5))}:q. ${block(shapeOf(5))}:e r:h`,
  `Dm7 G7 | ${block(shapeOf(1))}:q ${top(shapeOf(1))} ${block(shapeOf(4))}:q ${top(shapeOf(4))}`,
  `Cmaj7 | ${block(shapeOf(0))}:h. r:q`,
].join("; ");
const aArp = arp(5),
  fArp = arp(3);
const pieceArp = [
  `Cmaj7 | ${eighths(cUp.slice(0, 6))} ${note(cUp[6])}:q`,
  `Am7 | ${note(aArp[6])}:q. ${note(aArp[5])}:e ${note(aArp[4])}:h`,
  `Dm7 | ${eighths(dArp.slice(2, 6))} ${note(dArp[6])}:h`,
  `G7 | ${note(gArp[5])}:q ${note(gArp[4])}:e ${note(gArp[3])} ${note(gArp[2])}:h`,
  `Cmaj7 | r:e ${eighths(enclosed.slice(3, 6))} ${note(enclosed[6])}:h`,
  `Fmaj7 | ${note(fArp[4])}:q. ${note(fArp[5])}:e ${note(fArp[6])}:q r`,
  `Dm7 G7 | ${eighths(dArp.slice(4, 6))} ${note(dArp[6])}:q ${note(gArp[6])}:e ${note(gArp[5])} ${note(gArp[4])}:q`,
  `Cmaj7 | ${note(cDown[3])}:h. r:q`,
].join("; ");
const pieceInside = [
  `Cmaj7 | ${block(emOverC)}:h. r:q`,
  `Am7 | ${block(cOverA)}:q. ${top(cOverA)}:e ${block(cOverA)}:h`,
  `Dm7 | r:e ${block(fOverD)}:q. ${block(fOverD)}:h`,
  `G7 | ${block(bOverG)}:q ${top(bOverG)} ${block(bOverG)}:h`,
  `Cmaj7 | ${block(emOverC)}:h r:q ${top(emOverC)}:q`,
  `Am7 | ${block(sameShape)}:q. ${block(sameShape)}:e r:h`,
  `Dm7 G7 | ${block(fOverD)}:q ${top(fOverD)} ${block(bOverG)}:q ${top(bOverG)}`,
  `Cmaj7 | ${block(emOverC)}:h. r:q`,
].join("; ");

export const mapsPieces: Pieces = {
  sevenths: {
    6: [
      "Siete acordes, una mano",
      "C ballad 72",
      "Toda la pieza entre los trastes 7 y 10. Cuando cambies de acorde, piensa en la nota de arriba: es la melodía.",
      pieceSevenths,
    ],
    7: [
      "Arpegios que cantan",
      "C ballad 76",
      "Las notas de cada acorde, sin salir de la zona. A veces suben, a veces bajan y a veces se rodean antes de llegar.",
      pieceArp,
    ],
  },
  navigation: {
    10: [
      "Intervalos con nombre",
      "G pop 92",
      "Terceras, quintas y sextas. Antes de tocar cada salto, di cuántos trastes son y en qué cuerda cae.",
      "G | G3:q B3 D4:h; C | E4:e C4 G4:q E4:h; D | F#4:q. A4:e D4:h; G | B3:e D4 G4:q r:h; Em | E4:q G4 B4:q. G4:e; C | C5:q. A4:e E4:q C4; D | D4:e A4 F#4:q D4:q r; G | G4:h. r:q",
    ],
  },
  modes: {
    10: [
      "La luz se apaga",
      "D fusion 88",
      "Un compás por modo, del lidio al locrio. Cada vez baja una nota: escucha cuál es antes de mirar.",
      "Dmaj7 | F#4:e A4 G#4:q E4:h; Dmaj7 | r:e F#4:e G4:q E4:q. D4:e; D7 | A4:q C5:e B4 A4:h; Dm7 | F4:e A4 B4:q A4:h; Dm | r:q Bb4:e A4 F4:h; Dm | Eb4:q. D4:e F4:q D4; Dm7b5 | Ab4:h F4:q Eb4; Dm | D4:h. r:q",
    ],
  },
  cadences: {
    10: [
      "Cinco puertas, una casa",
      "C swing 112",
      "Cada dos compases, otro camino a {C}maj7. Detente en cada llegada y escucha la nota que resuelve.",
      "Cmaj7 | E4:q G4:e B4 C5:h; G7 | B4:q. A4:e G4:q F4; Cmaj7 | E4:h r:q G4; Db7 | Ab4:e F4 Eb4:q F4:h; Cmaj7 | E4:q. G4:e B4:q r; Fm6 | Ab4:h. F4:q; Cmaj7 | G4:e E4 C4:q r:h; Bb7 | D5:q C5:e Bb4 Ab4:h; Cmaj7 | G4:q. E4:e r:q C5; Cmaj7 | B4:e C5 r:q C5:h",
    ],
  },
  harmony: {
    10: [
      "Sin fundamental",
      "C ballad 72",
      "Ningún acorde tiene su fundamental. Tócala con la banda y escucha cómo el bajo completa lo que tú no tocas.",
      pieceInside,
    ],
    11: [
      "Seis acordes, seis escalas",
      "C fusion 90",
      "Dórico, alterada, lidio, locrio con la novena, frigio dominante y menor melódica. Una escala por compás.",
      "Dm7 | F4:e A4 B4:q C5:e A4 F4:q; G7alt | Ab4:q. Bb4:e B4:q Db5; Cmaj7 | E5:q F#5:e E5 B4:h; Bm7b5 | A4:e C#5 D5:q F4:h; E7b9 | G#4:q. F4:e E4:q D4; AmMaj7 | C5:e B4 G#4:q A4:h; Dm7 | r:q B4:e A4 F4:q D4; Cmaj7 | E4:h. r:q",
    ],
  },
  interchange: {
    14: [
      "Una tónica, siete casas",
      "C pop 96",
      "Cada compás trae un acorde de otro modo de {C}. La melodía se adapta a cada uno y siempre vuelve a casa.",
      "Cmaj7 | E4:q G4:e B4 C5:h; D7 | F#4:q. A4:e C5:q A4; Fm6 | Ab4:h F4:q D4; Bb7 | D4:e F4 Ab4:q G4:h; Abmaj7 | C5:q. Eb5:e G4:h; Dbmaj7 | F4:e Ab4 C5:q Db5:h; G7 | B4:q D5:e F5 D5:q B4; Cmaj7 | C5:h. r:q",
    ],
  },
};

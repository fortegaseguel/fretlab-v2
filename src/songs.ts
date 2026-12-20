import type { Example } from "./guided-material";
import { write } from "./units/build";

// Well-known melodies in the public domain, written in a register that leaves room for the voices
// below. Melody bars are separated by «;», chord bars by «|», and both have the same number of bars.
export type Song = {
  title: string;
  /** key, style, tempo and meter, as in `write`. */
  feel: string;
  theory: string;
  question: string;
  answer: string;
  challenge: string;
  /** What to listen for in the melody alone. */
  melody: string;
  notes: string;
  chords: string;
  /** The last stage: other chords under the same melody. */
  reharm: { title: string; intention: string; chords: string; notes?: string };
};
export const songs: Song[] = [
  {
    title: "Greensleeves · tradicional",
    feel: "E ballad 104 3",
    theory:
      "La melodía está en {E} menor, pero su compás 3 sube a {C#}. Esa nota no es de {E} menor natural: es la sexta mayor, el color dórico. En los finales aparece {D#}, la sensible de la menor armónica. Tres menores con la misma tónica en una sola canción: esto ya es intercambio modal, y tiene más de cuatro siglos.",
    question: "¿Qué nota distingue a {E} dórico de {E} menor natural y dónde está?",
    answer: "{C#}. Es la nota corta de los compases 3 y 11, rodeada por {B}.",
    challenge: "Toca el compás 3 con {C#} y con {C}. Decide cuál cuenta la historia que tú quieres.",
    melody: "Siente dos apoyos por compás, en el 1 y en el 2 y medio. La nota con puntillo respira.",
    notes:
      "r:h E4:q; G4:h A4:q; B4:q. C#5:e B4:q; A4:h F#4:q; D4:q. E4:e F#4:q; G4:h E4:q; E4:q. D#4:e E4:q; F#4:h D#4:q; B3:h E4:q; G4:h A4:q; B4:q. C#5:e B4:q; A4:h F#4:q; D4:q. E4:e F#4:q; G4:q. F#4:e E4:q; D#4:q. C#4:e D#4:q; E4:h.; E4:h.",
    chords: "Em | Em | Em | D | D | Em | C | B | B7 | Em | Em | D | D | Em | B7 | Em | Em",
    reharm: {
      title: "Con el IV mayor y final en mayor",
      intention:
        "{A} mayor viene de {E} dórico y acompaña a {C#} como tercera. El final cambia {G} por {G#}: es la tercera de picardía, un {E} mayor prestado para cerrar una pieza en menor.",
      chords: "Em | Em7 | A | D | Bm7 | Em7 | Cmaj7 | B | B7 | Em7 | A | D | Bm7 | Cmaj7 | B7 | E | E",
    },
  },
  {
    title: "When the Saints Go Marching In · tradicional",
    feel: "G swing 138",
    theory:
      "Toda la melodía cabe en cinco notas, de {G} a {D}. Cada frase empieza en el pulso 2: el silencio del 1 es parte del tema. La armonía espera casi ocho compases en {G} y solo entonces se mueve. Por eso la llegada de {C}, en el compás 12, suena tan grande.",
    question: "¿Sobre qué nota larga descansan las tres primeras frases?",
    answer: "Sobre {D}, la quinta de {G}. La cuarta frase la deja y baja hasta {A}.",
    challenge: "Contesta a cada nota larga con una frase tuya de un compás, sin pisar la entrada siguiente.",
    melody: "Cuenta el silencio del pulso 1 antes de cada entrada. Canta la nota larga hasta el final.",
    notes:
      "r:q G4:q B4:q C5:q; D5:w; r:q G4:q B4:q C5:q; D5:w; r:q G4:q B4:q C5:q; D5:h B4:h; G4:h B4:h; A4:w; r:q B4:q B4:q A4:q; G4:h. G4:q; B4:h D5:q D5:q; C5:w; r:h B4:q C5:q; D5:h B4:h; G4:h A4:h; G4:w",
    chords: "G | G | G | G | G | G | G | D7 | D7 | G | G7 | C | C | G | C D7 | G",
    reharm: {
      title: "Swing con un iv prestado",
      intention:
        "El bajo camina con segundos, terceros y sextos grados. En el compás 13, {C}m6 trae {Eb} desde {G} menor: un paso de color entre {C} y el regreso.",
      chords:
        "G | Gmaj7 | Am7 D7 | Bm7 | Em7 | Dm7 G7 | Cmaj7 | Am7 D7 | D7 | G | G7 | Cmaj7 | Cm6 | Bm7 E7 | Am7 D7 | G",
    },
  },
  {
    title: "Auld Lang Syne · tradicional",
    feel: "F ballad 84",
    theory:
      "La melodía usa solo la pentatónica de {F}: {F}, {G}, {A}, {C} y {D}. Como no tiene semitonos, casi cualquier acorde de la tonalidad la acepta. Eso la hace perfecta para rearmonizar: la melodía no se mueve y el suelo cambia.",
    question: "¿Qué dos notas de la escala de {F} faltan en la melodía?",
    answer: "{Bb} y {E}, la cuarta y la séptima: las dos que forman semitonos.",
    challenge: "Toca la melodía entera en una posición y después en otra, sin cambiar de octava.",
    melody: "El ritmo con puntillo se repite en cada compás. Da más peso a la nota larga que a la corta.",
    notes:
      "r:h. C4:q; F4:q. F4:e F4:q A4:q; G4:q. F4:e G4:q A4:q; F4:q. F4:e A4:q C5:q; D5:h. D5:q; C5:q. A4:e A4:q F4:q; G4:q. F4:e G4:q A4:q; F4:q. D4:e D4:q C4:q; F4:w",
    chords: "F | F | C7 | F | Bb | F | C7 | Bb C7 | F",
    reharm: {
      title: "Dominantes y un disminuido de paso",
      intention:
        "Cada compás tiene dos acordes y la melodía queda igual. En el compás 8, {B}°7 sube por semitono hasta {C}7 y conserva {F} y {D}.",
      chords: "F | Fmaj7 Dm7 | Gm7 C7 | Dm7 F7 | Bbmaj7 | Am7 D7 | Gm7 C7 | Bdim7 C7 | F",
    },
  },
  {
    title: "Amazing Grace · New Britain",
    feel: "G ballad 88 3",
    theory:
      "Otra melodía pentatónica: {G}, {A}, {B}, {D} y {E}. Arpegia el acorde de {G} y llena los huecos con una sola nota de paso. Su cima, {D}, cae justo en la mitad. La primera mitad sube hacia ella y la segunda baja.",
    question: "¿En qué acorde está la cima y qué grado es?",
    answer: "En {D}: la melodía toca su fundamental, que es la quinta de {G}.",
    challenge: "Toca la segunda mitad con una voz grave que baje por grados desde {G}.",
    melody: "Las dos corcheas son un adorno vocal. Tócalas ligadas y sin acento.",
    notes:
      "r:h D4:q; G4:h B4:e G4:e; B4:h A4:q; G4:h E4:q; D4:h D4:q; G4:h B4:e G4:e; B4:h A4:q; D5:h.; D5:h B4:q; D5:h B4:e G4:e; B4:h A4:q; G4:h E4:q; D4:h D4:q; G4:h B4:e G4:e; B4:h A4:q; G4:h.; G4:h.",
    chords: "G | G | G | C | G | G | A7 | D | D7 | G | G7 | C | G | Em | D7 | C | G",
    reharm: {
      title: "Góspel con la puerta de atrás",
      intention:
        "{F}7, el ♭VII7, trae {F} y {Eb} desde {G} menor. La melodía mantiene {D}, que es su trecena. Al final, {C}m6 cierra en lugar del dominante.",
      chords:
        "G | Gmaj7 | G7 | Cmaj7 | Bm7 | Em7 | A7 | D7 | D7 | Em7 | G7 | Cmaj7 | F7 | Em7 | Am7 | Cm6 | G",
    },
  },
  {
    title: "Himno a la alegría · Beethoven",
    feel: "G pop 112",
    theory:
      "La melodía avanza casi siempre por grados conjuntos, en negras, dentro de una quinta. Los compases 4, 8 y 16 rompen el pulso con una negra con puntillo: son los finales de frase. La sección central es la única que baja hasta {D}.",
    question: "¿En qué se diferencian las llegadas de los compases 4 y 8?",
    answer: "La primera acaba en {A}, abierta. La segunda acaba en {G}, la tónica, y cierra.",
    challenge:
      "Añade una segunda voz por terceras debajo. Cambia a sextas cuando la tercera no sea del acorde.",
    melody: "Cuatro negras iguales por compás. La dirección la da el volumen, no la velocidad.",
    notes:
      "B4:q B4 C5 D5; D5:q C5 B4 A4; G4:q G4 A4 B4; B4:q. A4:e A4:h; B4:q B4 C5 D5; D5:q C5 B4 A4; G4:q G4 A4 B4; A4:q. G4:e G4:h; A4:q A4 B4 G4; A4:q B4:e C5 B4:q G4; A4:q B4:e C5 B4:q A4; G4:q A4 D4:h; B4:q B4 C5 D5; D5:q C5 B4 A4; G4:q G4 A4 B4; A4:q. G4:e G4:h",
    chords: "G | D7 | G | G D | G | D7 | G | D7 G | D7 G | D7 G | D7 G | A7 D | G | D7 | G | D7 G",
    reharm: {
      title: "Bajo cromático hacia el vi",
      intention:
        "En el compás 7, {Eb}maj7 viene de {G} menor y contiene la {G} de la melodía. Su bajo sube un semitono hasta {E}m7. En el 14, {F}7 recibe a {A} como tercera.",
      chords:
        "Gmaj7 Em7 | Am7 D7 | Em7 Bm7 | Cmaj7 D7 | Gmaj7 G7 | Cmaj7 Am7 | Ebmaj7 Em7 | D7 G | Am7 Em7 | D7 G | D7 B7 | Em7 D7 | Gmaj7 G7 | Cmaj7 F7 | G Em7 | D7 G",
    },
  },
  {
    title: "Frère Jacques · tradicional",
    feel: "G pop 108",
    theory:
      "Es un canon: cada frase dura dos compases y todas suenan bien a la vez, porque las cuatro caben en el acorde de {G}. Mahler la puso en menor en su primera sinfonía. Cambió dos notas, {B} por {Bb} y {E} por {Eb}, y la ronda infantil se volvió marcha fúnebre.",
    question: "¿Qué notas cambian al pasar de {G} mayor a {G} menor en esta melodía?",
    answer: "{B} baja a {Bb} y {E} baja a {Eb}. Las demás se quedan.",
    challenge: "Grábate con FretJam y entra dos compases más tarde con la misma melodía.",
    melody: "Cada idea suena dos veces. Toca la segunda más suave, como un eco.",
    notes:
      "G4:q A4 B4 G4; G4:q A4 B4 G4; B4:q C5 D5:h; B4:q C5 D5:h; D5:e E5 D5 C5 B4:q G4; D5:e E5 D5 C5 B4:q G4; G4:q D4 G4:h; G4:q D4 G4:h",
    chords: "G | G | G D7 | G D7 | G | G | G | G",
    reharm: {
      title: "La misma ronda en menor",
      intention:
        "Todo pasa al modo paralelo: misma tónica, misma melodía, tercera y sexta menores. Compara una sola frase en cada modo antes de seguir.",
      chords: "Gm | Gm | Gm D7 | Gm D7 | Gm | Gm | Ebmaj7 Gm | Cm6 Gm",
      notes:
        "G4:q A4 Bb4 G4; G4:q A4 Bb4 G4; Bb4:q C5 D5:h; Bb4:q C5 D5:h; D5:e Eb5 D5 C5 Bb4:q G4; D5:e Eb5 D5 C5 Bb4:q G4; G4:q D4 G4:h; G4:q D4 G4:h",
    },
  },
  {
    title: "Estrellita, ¿dónde estás? · tradicional",
    feel: "G pop 100",
    theory:
      "Salta una quinta y después baja por la escala hasta la tónica. Mozart escribió doce variaciones sobre ella porque su esqueleto es muy claro: cada blanca cae en una nota del acorde. La sección central baja de {D} a {A} y queda abierta.",
    question: "¿Por qué la sección central pide volver al principio?",
    answer: "Porque termina en {A} sobre {D}7. Es la quinta del dominante y falta resolver.",
    challenge: "Escribe una variación: conserva la primera nota de cada pulso fuerte y cambia el resto.",
    melody: "Seis negras y una blanca. La blanca es el punto de llegada de cada frase.",
    notes:
      "G4:q G4 D5 D5; E5:q E5 D5:h; C5:q C5 B4 B4; A4:q A4 G4:h; D5:q D5 C5 C5; B4:q B4 A4:h; D5:q D5 C5 C5; B4:q B4 A4:h; G4:q G4 D5 D5; E5:q E5 D5:h; C5:q C5 B4 B4; A4:q A4 G4:h",
    chords: "G | C G | C G | D7 G | G C | G D7 | G C | G D7 | G | C G | C G | D7 G",
    reharm: {
      title: "{C} mayor y {C} menor",
      intention:
        "Cada vez que la melodía toca {C}, el acorde puede ser {C} o {C}m. Busca los compases 5, 7 y 11: {E} baja a {Eb} en el acompañamiento y la melodía no se entera.",
      chords:
        "Gmaj7 Bm7 | Cmaj7 G | Am7 Em7 | D7 G | Gmaj7 Cm6 | Em7 A7 | Gmaj7 Cm6 | G D7 | Gmaj7 G7 | Cmaj7 Bm7 | Cm6 G | D7 G",
    },
  },
  {
    title: "Jingle Bells · James Lord Pierpont",
    feel: "G swing 160",
    theory:
      "El estribillo se apoya en una sola nota, {B}, la tercera de {G}. Repetirla funciona porque cambia el ritmo: dos negras y una blanca, dos veces, y después el salto. Cuando la melodía se queda quieta, la armonía puede moverse por ella.",
    question: "¿Qué grado es {B} sobre {G}, sobre {E}m7 y sobre {C}maj7?",
    answer: "Tercera, quinta y séptima. La misma nota, tres colores.",
    challenge: "Toca los dos primeros compases con un acorde distinto debajo de cada {B}.",
    melody: "Corta un poco las negras y deja sonar las blancas.",
    notes:
      "B4:q B4 B4:h; B4:q B4 B4:h; B4:q D5 G4:q. A4:e; B4:w; C5:q C5 C5:q. C5:e; C5:q B4 B4 B4:e B4:e; B4:q A4 A4 B4; A4:h D5:h; B4:q B4 B4:h; B4:q B4 B4:h; B4:q D5 G4:q. A4:e; B4:w; C5:q C5 C5:q. C5:e; C5:q B4 B4 B4:e B4:e; D5:q D5 C5 A4; G4:w",
    chords: "G | G | G | G7 | C | G | A7 | D7 | G | G | G | G7 | C | G | D7 | G",
    reharm: {
      title: "Big band con iv menor",
      intention:
        "La nota repetida cambia de grado en cada compás. En el compás 5, {C}maj7 pasa a {F}7: los dos contienen {C}, y {F}7 viene de {G} menor.",
      chords:
        "Gmaj7 | Em7 | Bm7 Em7 | G7 | Cmaj7 F7 | G Em7 | A7 | D7 | Gmaj7 | E7 | Gmaj7 Em7 | G7 | Cmaj7 Cm6 | G Em7 | D7 | G",
    },
  },
  {
    title: "Drunken Sailor · canto marinero",
    feel: "E rock 116",
    theory:
      "Solo hay dos acordes, {E}m y {D}, separados por un tono. La escala es {E} dórico: {C#} aparece en el compás 6, de camino a la cima. No hay sensible ni dominante. La tónica se reconoce porque la melodía vuelve a ella, no porque un acorde la empuje.",
    question: "¿Por qué {D} mayor no suena aquí a una nueva tonalidad?",
    answer: "Porque la frase siempre empieza y termina en {E}. {D} es el ♭VII del modo.",
    challenge: "Improvisa con {E} dórico sobre los mismos dos acordes y guarda {C#} para el compás 6.",
    melody: "Es un canto de trabajo. El acento del 1 mueve la cuerda del barco.",
    notes:
      "B4:q B4:e B4 B4:q B4:e B4; B4:q E4 G4 B4; A4:q A4:e A4 A4:q A4:e A4; A4:q D4 F#4 A4; B4:q B4:e B4 B4:q B4:e B4; B4:q C#5 D5 E5; D5:q B4 A4 F#4; E4:h E4; B4:h B4; B4:q E4 G4 B4; A4:h A4; A4:q D4 F#4 A4; B4:h B4; B4:q C#5 D5 E5; D5:q B4 A4 F#4; E4:h E4",
    chords: "Em | Em | D | D | Em | Em | D Bm | Em | Em | Em | D | D | Em | Em | D Bm | Em",
    reharm: {
      title: "Dórico y eólico en la misma frase",
      intention:
        "{A} mayor es dórico, porque tiene {C#}. {C} mayor es eólico, porque tiene {C}. En el compás 6 suenan seguidos y la línea sigue subiendo hasta {E}.",
      chords:
        "Em7 | Am7 | D | D Bm7 | Em7 | A C | D Bm7 | Em | Cmaj7 Em7 | Am7 | D | D Bm7 | Cmaj7 | A C | D B7 | Em",
    },
  },
  {
    title: "Cumpleaños feliz · Hill",
    feel: "F ballad 104 3",
    theory:
      "Cuatro frases con la misma entrada: dos corcheas en {C}. Lo que cambia es el salto. Primero sube a {F}, luego a {G} y en la tercera llega a la octava. La cuarta empieza en {Bb}, la séptima de {C}7, y por eso pide resolver.",
    question: "¿Qué intervalo abre la tercera frase?",
    answer: "Una octava, de {C} a {C}. Es el salto más grande de la canción.",
    challenge: "Transpórtala a tres tonalidades sin escribirla. Empieza siempre por la quinta.",
    melody: "La canción empieza antes del 1. Las dos corcheas son anacrusa.",
    notes:
      "r:h C4:e C4; D4:q C4 F4; E4:h C4:e C4; D4:q C4 G4; F4:h C4:e C4; C5:q A4 F4; E4:q D4 Bb4:e Bb4; A4:q F4 G4; F4:h.",
    chords: "F | F | C7 | C7 | F | F | Bb | F C7 | F",
    reharm: {
      title: "Un desvío al ♭VI",
      intention:
        "El compás 5 promete {F} y entrega {Db}maj7, prestado de {F} menor. La melodía no cambia: {F} es ahora la tercera.",
      chords: "F | Dm7 | C7 | Gm7 | Dbmaj7 | Fmaj7 | Bbmaj7 | Dm7 C7 | F",
    },
  },
  {
    title: "Minueto · Christian Petzold",
    feel: "D ballad 120 3",
    theory:
      "Durante mucho tiempo se atribuyó a Bach. Cada dos compases, la melodía sube por la escala y contesta con dos tónicas repetidas. Aquí está en {D}, para que la mano no pase del traste 12. Toca todas las corcheas con el mismo volumen: es danza, no escala.",
    question: "¿Qué separa la primera mitad de la segunda?",
    answer: "El final. El compás 8 se queda en {E}, sobre {A}7. El 16 llega a {D}.",
    challenge: "Toca la mano izquierda del original: una nota de bajo en cada pulso 1.",
    melody: "Acentúa solo el pulso 1. Las dos negras repetidas van cortas.",
    notes:
      "A4:q D4:e E4 F#4 G4; A4:q D4 D4; B4:q G4:e A4 B4 C#5; D5:q D4 D4; G4:q A4:e G4 F#4 E4; F#4:q G4:e F#4 E4 D4; C#4:q D4:e E4 F#4 D4; E4:h.; A4:q D4:e E4 F#4 G4; A4:q D4 D4; B4:q G4:e A4 B4 C#5; D5:q D4 D4; G4:q A4:e G4 F#4 E4; F#4:q G4:e F#4 E4 D4; E4:q F#4:e E4 D4 C#4; D4:h.",
    chords: "D | D | G | D | Em | D | A7 | A7 | D | D | G | D | Em | D | A7 | D",
    reharm: {
      title: "♭VI y ♭VII en un minueto",
      intention:
        "En la segunda mitad, {Bb}maj7 y {C}maj7 suben por tonos hasta {D}. El primero viene de {D} menor y el segundo de {D} mixolidio. {D} y {G} ya estaban en la melodía.",
      chords:
        "Dmaj7 | Bm7 | Gmaj7 | Gm6 | Em7 | Bm7 | A7 | A7 | Dmaj7 | Bm7 | Gmaj7 | Bbmaj7 | Cmaj7 | D | A7 | D",
    },
  },
  {
    title: "Noche de paz · Gruber",
    feel: "Bb ballad 92 3",
    theory:
      "Es una canción de cuna sobre tres acordes. Cada frase dura cuatro compases y la melodía repite antes de moverse. Guarda el salto más agudo, {Eb}, para el compás 18. En el original se tocó con guitarra.",
    question: "¿Qué grado es {Eb} sobre {F}7 y hacia dónde va?",
    answer: "Es la séptima. Baja hasta {C} y {A}, y la frase resuelve en {Bb}.",
    challenge: "Arpegia el acorde debajo de cada blanca con puntillo, sin tapar la melodía.",
    melody: "Balancea: largo, corto, medio. Ninguna nota tiene prisa.",
    notes:
      "F4:q. G4:e F4:q; D4:h.; F4:q. G4:e F4:q; D4:h.; C5:h C5:q; A4:h.; Bb4:h Bb4:q; F4:h.; G4:h G4:q; Bb4:q. A4:e G4:q; F4:q. G4:e F4:q; D4:h.; G4:h G4:q; Bb4:q. A4:e G4:q; F4:q. G4:e F4:q; D4:h.; C5:h C5:q; Eb5:q. C5:e A4:q; Bb4:h.; D5:h.; Bb4:q F4 D4; F4:q. Eb4:e C4:q; Bb3:h.; Bb3:h.",
    chords:
      "Bb | Bb | Bb | Bb | F7 | F7 | Bb | Bb7 | Eb | Eb | Bb | Bb | Eb | Eb | Bb | Bb | F7 | F7 | Bb | Bb | Bb | F7 | Bb | Bb",
    reharm: {
      title: "Cuatro préstamos para el final",
      intention:
        "Hasta el compás 18 casi todo es de la tonalidad. Después, {Gb}maj7, {Ab}maj7 y {Eb}m6 llegan desde {Bb} menor. La melodía no cambia y el final parece de otro mundo.",
      chords:
        "Bbmaj7 | Gm7 | Dm7 | Gm7 | Cm7 | F7 | Bbmaj7 | Bb7 | Ebmaj7 | Eb | Dm7 | G7 | Cm7 | C7 | Bb | Gm7 | Cm7 | F7 | Gbmaj7 | Abmaj7 | Bb | Ebm6 | Bb | Bb",
    },
  },
  {
    title: "Deck the Halls · tradicional galés",
    feel: "F pop 126",
    theory:
      "La frase principal baja la escala desde {C} hasta {F} y gira alrededor de {A}. La sección central sube y, en su tercer compás, cambia {Bb} por {B}. Con esa sola nota, la canción pasa por {C} mayor antes de volver a casa.",
    question: "¿Qué anuncia {B} en el compás 7?",
    answer: "Es la sensible de {C}. Convierte al quinto grado en una tónica por un momento.",
    challenge: "Toca la sección central dos veces: con {B} y con {Bb}. Escucha cuál va hacia {C}.",
    melody: "Puntillo, corchea, dos negras. Mantén ese dibujo rítmico muy claro.",
    notes:
      "C5:q. Bb4:e A4:q G4; F4:q G4 A4 F4; G4:e A4 Bb4 G4 A4:q. G4:e; F4:q E4 F4:h; G4:q. A4:e Bb4:q G4; A4:q. Bb4:e C5:q G4; A4:e B4 C5:q D5:e E5 F5:q; E5:q D5 C5:h; C5:q. Bb4:e A4:q G4; F4:q G4 A4 F4; G4:e A4 Bb4 G4 A4:q. G4:e; F4:q E4 F4:h",
    chords: "F | F | C7 F | C7 F | C7 | F C | Dm G7 | C | F | F | C7 F | C7 F",
    reharm: {
      title: "Con ♭VI y ♭VII7",
      intention:
        "El compás 4 engaña: {C}7 va a {Db}maj7 y {F} se convierte en tercera. En el 6, {Eb}7 recibe a {C} como trecena.",
      chords:
        "Fmaj7 Dm7 | Bbmaj7 | Gm7 C7 | C7 Dbmaj7 | Gm7 C7 | Fmaj7 Eb7 | Dm7 G7 | C7 | Fmaj7 Dm7 | Bbmaj7 | Gm7 C7 | C7 F",
    },
  },
  {
    title: "Joy to the World · tradicional",
    feel: "D pop 116",
    theory:
      "Empieza bajando la escala mayor entera, de {D} a {D}. La melodía más simple posible se vuelve himno por el ritmo: las notas largas y cortas reparten el peso. Después, la subida {A}–{B}–{C#}–{D} devuelve la octava.",
    question: "¿Qué ocho notas abren la canción?",
    answer: "{D}, {C#}, {B}, {A}, {G}, {F#}, {E} y {D}: la escala completa hacia abajo.",
    challenge: "Busca otra forma de bajar una escala con ritmo y úsala como comienzo de un solo.",
    melody: "Da una dirección única a los cuatro primeros compases. No acentúes cada nota.",
    notes:
      "D5:h C#5:q. B4:e; A4:h. G4:q; F#4:h E4; D4:h. A4:q; B4:h. B4:q; C#5:h. C#5:q; D5:h. D5:q; D5:q C#5 B4 A4; A4:q. G4:e F#4:q D5; D5:q C#5 B4 A4; A4:q. G4:e F#4:q F#4; F#4:q F#4 F#4 F#4:e G4; A4:h. G4:e F#4; E4:q E4 E4 E4:e F#4; G4:h. F#4:e E4; D4:q D5:h B4:q; A4:q. G4:e F#4:q G4; F#4:h E4; D4:w",
    chords: "D A | D | D A7 | D | G | A7 | D | D | D | D | D | D | D | A7 | A7 | D | D | D A7 | D",
    reharm: {
      title: "Un ♭VI al llegar abajo",
      intention:
        "La escala baja como siempre, pero {D} cae sobre {Bb}maj7. Es una llegada y una sorpresa a la vez. El mismo acorde vuelve en el compás 16.",
      chords:
        "D F#m7 | Bm7 | Gmaj7 A7 | Bbmaj7 | Gmaj7 | A7 | D | D Gmaj7 | Bm7 | D G | Bm7 | D | F#m7 | Em7 | A7 | Bbmaj7 Gmaj7 | D Bm7 | Em7 A7 | D",
    },
  },
  {
    title: "O Tannenbaum · tradicional",
    feel: "F ballad 100 3",
    theory:
      "La frase principal se toca dos veces, pasa a una sección central y vuelve. Forma A–A–B–A: la misma de cientos de estándares de jazz. Por eso Vince Guaraldi la llevó al trío de jazz sin cambiar su estructura.",
    question: "¿Dónde empieza la sección B y qué la distingue?",
    answer: "Al final del compás 9. Sube hasta {D} y la armonía se apoya en {C}7.",
    challenge: "Toca A con melodía sola, B con acordes y la última A con las dos cosas.",
    melody: "La entrada es una cuarta, de {C} a {F}. Las semicorcheas empujan hacia el pulso 2.",
    notes:
      "r:h C4:q; F4:e. F4:s F4:q. G4:e; A4:e. A4:s A4:q. A4:e; G4:e A4 Bb4:q E4; G4:q F4 C4; F4:e. F4:s F4:q. G4:e; A4:e. A4:s A4:q. A4:e; G4:e A4 Bb4:q E4; G4:q F4 r:e C5:e; C5:e A4 D5:q. C5:e; C5:e Bb4 Bb4:q r:e Bb4:e; Bb4:e G4 C5:q. Bb4:e; Bb4:e A4 A4:q C4; F4:e. F4:s F4:q. G4:e; A4:e. A4:s A4:q. A4:e; G4:e A4 Bb4:q E4; G4:q F4:h",
    chords: "F | F | F | C7 | F | F | F | C7 | F | F | C7 | C7 | F | F | F | C7 | F",
    reharm: {
      title: "Vals de jazz",
      intention:
        "ii–V en cada cadencia y dos préstamos de {F} menor: {Bb}m6 antes de repetir A y {Db}maj7 al volver de B. {F} y {G} pertenecen a los dos mundos.",
      chords:
        "F | Fmaj7 | Dm7 | Gm7 C7 | Bbm6 | Fmaj7 | Am7 | Gm7 C7 | F | Am7 D7 | Gm7 | C7 | Fmaj7 | Dbmaj7 | Dm7 | Gm7 C7 | F",
    },
  },
  {
    title: "Canon · Johann Pachelbel",
    feel: "G ballad 72",
    theory:
      "Ocho acordes que se repiten: I–V–vi–iii–IV–I–IV–V. La melodía empieza bajando por la escala y después arpegia. El bajo baja una cuarta y sube un tono, una y otra vez. Esa secuencia sostiene centenares de canciones pop.",
    question: "¿Qué hace la melodía de los cuatro primeros compases?",
    answer: "Baja por grados desde {B} hasta {D} y vuelve a subir hacia la sensible.",
    challenge: "Inventa una tercera vuelta en corcheas sobre los mismos acordes.",
    melody: "Primero blancas, después negras. Deja que cada nota se apoye en la anterior.",
    notes:
      "B4:h A4; G4:h F#4; E4:h D4; E4:h F#4; G4:q B4 D5 C5; B4:q G4 B4 A4; G4:q E4 G4 D5; C5:q E5 D5 C5; B4:w",
    chords: "G D | Em Bm | C G | C D | G D | Em Bm | C G | C D | G",
    reharm: {
      title: "La segunda vuelta con préstamos",
      intention:
        "La primera vuelta usa séptimas de la tonalidad. En la segunda, {F}7 recibe a {A} y {Eb}maj7 recibe a {D}. Los dos vienen de {G} menor.",
      chords: "Gmaj7 D | Em7 Bm7 | Cmaj7 Bm7 | Am7 D7 | G G7 | Cmaj7 F7 | Em7 Ebmaj7 | Am7 D7 | G",
    },
  },
  {
    title: "Canción de cuna · Brahms",
    feel: "D ballad 84 3",
    theory:
      "La anacrusa repite la tercera, {F#}, y el compás 3 descansa en la quinta. La melodía no toca la tónica aguda hasta el compás 4. En la segunda mitad salta una octava, de {D} a {D}: es el gesto que todos recuerdan.",
    question: "¿Qué acorde acompaña a {B} después del salto de octava?",
    answer: "{G}, el cuarto grado. {B} es su tercera.",
    challenge: "Toca la segunda mitad con sextas por debajo y mantén el balanceo.",
    melody: "Los finales caen suaves. Piensa en frases de cuatro compases.",
    notes:
      "r:h F#4:e F#4; A4:q. F#4:e F#4:q; A4:h F#4:e A4; D5:q C#5:q. B4:e; B4:q A4 E4:e F#4; G4:q E4 E4:e F#4; G4:h E4:e G4; C#5:e B4 A4:q C#5; D5:h D4:e D4; D5:h B4:e G4; A4:h F#4:e D4; G4:q A4 B4; A4:h D4:e D4; D5:h B4:e G4; A4:h F#4:e D4; G4:q F#4 E4; D4:h.",
    chords: "D | D | D | Bm | D | A7 | A7 | A7 | D | G | D | A7 | D | G | D | A7 | D",
    reharm: {
      title: "Con iv menor en la última cadencia",
      intention:
        "{G}m6 ocupa el lugar de {A}7. Comparte con él {E}, pero llega con {Bb} y cae en {D} sin empujar.",
      chords:
        "D | Dmaj7 | F#m7 | Bm7 | A7 | Em7 | A7 | A7 | D7 | Gmaj7 | D | Em7 | F#m7 | Gmaj7 | Bm7 | Gm6 | D",
    },
  },
  {
    title: "Romance · anónimo",
    feel: "E ballad 100 3",
    theory:
      "Es la pieza más tocada de la guitarra clásica, de autor desconocido. La melodía va en la primera cuerda del original y debajo corre un arpegio constante: cada nota cantada abre un tresillo y las otras dos bajan por el acorde. Esta es la primera parte, en {E} menor. La segunda pasa a {E} mayor: misma tónica, otro modo.",
    question: "¿Qué nota de {B}7 no pertenece a {E} menor natural?",
    answer: "{D#}, la sensible. Está en el compás 10 y en la armonía de los compases 13 y 14.",
    challenge:
      "Toca el arpegio completo y después solo la melodía, con el mismo peso en la nota aguda. Las otras dos acompañan en voz baja.",
    melody: "Todas las notas son negras. La línea la construyes tú con el volumen.",
    notes:
      "B4:q B4 B4; B4:q A4 G4; G4:q F#4 E4; E4:q G4 B4; E5:q E5 E5; E5:q D5 C5; C5:q B4 A4; A4:q B4 C5; B4:q C5 B4; D#5:q C5 B4; B4:q A4 G4; G4:q F#4 E4; F#4:q F#4 F#4; F#4:q G4 F#4; E4:h.; E4:h.",
    chords: "Em | Em | Em | Em | Em | Am | Am | Am | B7 | B7 | Em | Em | B7 | B7 | Em | Em",
    reharm: {
      title: "Napolitano y IV dórico",
      intention:
        "{F}maj7, el ♭II, viene de {E} frigio y aparece antes de {B}7. En el compás 12, {A}7 trae {C#} desde {E} dórico. Son dos préstamos dentro de una tonalidad menor.",
      chords:
        "Em | Cmaj7 | Am7 | Em7 | Cmaj7 | Am7 | D7 | Fmaj7 | B7 | B7b9 | Em7 | A7 | F#m7b5 | B7 | Cmaj7 | Em",
    },
  },
  {
    title: "Oh! Susanna · Stephen Foster",
    feel: "G pop 120",
    theory:
      "El verso es pentatónico y arpegia {G}. El estribillo entra en {C}, el cuarto grado, sobre una nota larga. El contraste no está en el volumen: está en pasar de muchas notas a pocas y de {G} a {C}.",
    question: "¿Qué nota de la escala de {G} evita el verso y aparece en el estribillo?",
    answer: "{C}, la cuarta. Suena por primera vez cuando entra su propio acorde.",
    challenge: "Toca el verso con púa alterna y el estribillo con acordes.",
    melody: "Las dos corcheas de entrada van ligeras. Apoya el {B} del compás siguiente.",
    notes:
      "r:h. G4:e A4; B4:q D5 D5:q. E5:e; D5:q B4 G4:q. A4:e; B4:q B4 A4 G4; A4:h. G4:e A4; B4:q D5 D5:q. E5:e; D5:q B4 G4:q. A4:e; B4:q B4 A4 A4; G4:w; C5:h C5; E5:q E5:h E5:q; D5:q D5 B4 G4; A4:h. G4:e A4; B4:q D5 D5:q. E5:e; D5:q B4 G4:q. A4:e; B4:q B4 A4 A4; G4:w",
    chords: "G | G | G | G | D7 | G | G | G D7 | G | C | C | G | D7 | G | G | G D7 | G",
    reharm: {
      title: "Country con segundos y dominantes",
      intention:
        "{A}7 prepara a {D}7 y {C#}°7 empuja desde abajo la vuelta a {G}. Aquí no hay préstamos: el movimiento sale de dominantes secundarios y de un disminuido de paso.",
      chords:
        "G | Gmaj7 | Em7 | Em7 A7 | D7 | Gmaj7 | Em7 | Am7 D7 | G7 | Cmaj7 | C#dim7 | G | D7 | Gmaj7 | Em7 | A7 D7 | G",
    },
  },
];
/** The same notes over another row of chords. */
export function songExample(
  song: Song,
  title: string,
  intention: string,
  chords = song.chords,
  notes = song.notes,
): Example {
  const rows = chords.split("|"),
    bars = notes.split(";");
  if (rows.length !== bars.length)
    throw new Error(song.title + " · " + title + ": " + rows.length + " / " + bars.length + " compases");
  return write(song.feel, [title, intention, bars.map((b, i) => rows[i] + "|" + b).join(";")]);
}
export const melodies = songs.map((s) => songExample(s, s.title, s.melody));

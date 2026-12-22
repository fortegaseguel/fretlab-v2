import type { Pieces } from "../pieces/build";
import { unit } from "./build";

// The blue notes and the forms of the blues. The scale lessons go with the pentatonic; the forms
// go with the styles, once the twelve bars have been played.

export const bluesUnits: Record<string, ReturnType<typeof unit>[]> = {
  pent: [
    unit(
      "La escala de blues mayor",
      "G blues 92",
      "La escala de blues mayor es la pentatónica mayor con una nota más: la ♭3. En {G} son {G}, {A}, {Bb}, {B}, {D} y {E}. La ♭3, {Bb}, casi nunca se queda: sube enseguida a {B}, la tercera del acorde. Ese medio tono que sube es el giro más reconocible del country, del soul y del blues alegre. Sobre el IV no hace falta cambiar de escala: {Bb} es la séptima de {C}7.",
      "¿Qué nota añade la escala de blues mayor a la pentatónica mayor de {G}?",
      "{Bb}, la ♭3. Casi siempre sube enseguida a {B}, la tercera del acorde.",
      "Improvisa sobre {G}7 y haz que cada frase empiece con {Bb} subiendo a {B}. Después, termina las frases en {G} o en {E}.",
      [
        "La ♭3 que sube",
        "{Bb} y {B} seguidas, al principio de la frase. Sobre {C}7, {Bb} es la séptima.",
        "G7 | G4:e A4 Bb4 B4 D5:q B4; G7 | A4:e G4 E4:q D4:h; C7 | G4:e A4 Bb4 G4 E4:q r; G7 | B4:h G4:q r",
      ],
      [
        "El giro en cada frase",
        "La misma entrada, {Bb} a {B}, en tres sitios distintos del compás.",
        "G7 | Bb4:e B4 D5:q E5:e D5 B4:q; G7 | G4:h r:h; C7 | Bb4:e G4 E4:q G4:h; G7 | D4:e E4 G4:q B4:h",
      ],
      [
        "Country y soul",
        "Sobre {D}7, la misma idea desde {D}: {F} sube a {F#}. Después, de vuelta a {G}.",
        "D7 | F4:e F#4 A4 B4 A4:q F#4; C7 | G4:e A4 Bb4 G4 E4:h; G7 | Bb4:e B4 D5 E5 G5:q E5; G7 | D5:h r:h",
      ],
    ),
    unit(
      "Blue notes sobre cada acorde del blues",
      "A blues 88",
      "En un blues en {A}, las blue notes son {C}, {Eb} y {G}: la ♭3, la ♭5 y la ♭7 de {A}. Pero el acorde cambia debajo, y cada una cambia de papel. Sobre {A}7, {C} roza con {C#} y pide subir. Sobre {D}7, {C} es la séptima del acorde y suena firme. Sobre {E}7, {G} es la ♯9 y {C} la ♭13. La misma escala, tres colores distintos según el compás.",
      "¿Qué es {C} sobre cada acorde de un blues en {A}?",
      "Sobre {A}7, la ♭3 que roza con {C#}. Sobre {D}7, su séptima. Sobre {E}7, la ♭13.",
      "Toca doce compases y sostén {C} una vez sobre cada acorde. Escucha cómo pasa de roce a nota del acorde y a tensión.",
      [
        "Sobre el I",
        "{C} sube a {C#} y {Eb} baja a {D}: las dos blue notes se mueven.",
        "A7 | A4:e C5 C#5 E5 G5:q E5; A7 | Eb5:e D5 C5 A4 A4:h; A7 | C5:e C#5 A4:q r:h; A7 | G4:q A4:h r:q",
      ],
      [
        "Sobre el IV, la misma nota es la séptima",
        "En {D}7 puedes quedarte en {C}: ya no roza, es del acorde.",
        "D7 | C5:q. A4:e F#4:q D4; D7 | C5:e A4 G4 F#4 D4:h; A7 | C5:e C#5 E5:q A4:h; A7 | E4:h r:h",
      ],
      [
        "Sobre el V, la ♭3 es una ♯9",
        "{G} sobre {E}7 es la ♯9. Sube a {G#} y el dominante queda claro.",
        "E7 | G4:e G#4 B4 D5 E5:q D5; D7 | C5:e A4 F#4 D4 C4:h; A7 | C4:e C#4 E4:q A4:h; A7 | A4:h r:h",
      ],
    ),
  ],
  styles: [
    unit(
      "Blues menor",
      "A blues 80",
      "El blues menor tiene la misma forma de doce compases, pero sus acordes son menores: {A}m7, {D}m7 y, al final, {E}7. En el compás 9 suele aparecer {F}7, el ♭VI7, que baja medio tono hasta {E}7. La pentatónica menor encaja en casi todo; sobre {E}7 conviene pasar por {G#}, la sensible, para que la vuelta a {A}m7 suene inevitable.",
      "¿Qué nota de {E}7 no está en la pentatónica de {A} menor?",
      "{G#}, su tercera. Es la sensible de {A}, y por eso conviene tocarla en ese compás.",
      "Improvisa un coro con la pentatónica de {A} menor y, en el compás de {E}7, toca {G#} antes de volver.",
      [
        "La forma de doce, en menor",
        "Cuatro compases del principio: {A}m7, {D}m7 y de vuelta.",
        "Am7 | A4:e C5 E5 G5 E5:q C5; Dm7 | F5:e E5 D5 C5 A4:h; Am7 | C5:e A4 G4 E4 G4:q A4; Am7 | A4:h r:h",
      ],
      [
        "El ♭VI7 antes del V",
        "{F}7 baja medio tono a {E}7. La melodía lo sigue: {Eb} y después {D}.",
        "F7 | A4:e C5 Eb5 C5 A4:q F4; E7 | G#4:e B4 D5 B4 G#4:h; Am7 | A4:q C5 E5:h; Am7 | r:q E5:e D5 C5:q A4",
      ],
      [
        "Llegar con la sensible",
        "{G#} sobre {E}7 y, al compás siguiente, {A}. La vuelta no tiene duda.",
        "Dm7 | D5:e F5 E5 D5 C5:q A4; E7 | B4:e G#4 F4 E4 D4:h; Am7 | C4:e E4 A4:q G#4:q A4; Am7 | A4:h. r:q",
      ],
    ),
    unit(
      "Blues con cambio rápido",
      "E blues 84",
      "En el blues con cambio rápido el IV llega en el compás 2 y vuelve al I en el 3. En {E}: {E}7, {A}7, {E}7, {E}7. El oído oye el IV antes, y la forma suena más movida. Una nota sirve para los dos acordes: {G}, la ♭3 de {E} y la séptima de {A}7. Apóyate en ella y el cambio rápido deja de ser una carrera.",
      "¿Qué nota sirve igual sobre {E}7 y sobre {A}7?",
      "{G}: es la blue note de {E} y la séptima de {A}7. No hace falta moverla para cambiar de acorde.",
      "Toca un coro con cambio rápido y sostén {G} en los compases 1, 2 y 3.",
      [
        "El IV en el compás 2",
        "{A}7 entra pronto. Sobre él, {C#} y {G} dibujan el acorde.",
        "E7 | E4:e G4 G#4 B4 D5:q B4; A7 | C#5:e A4 G4 E4 C#4:h; E7 | E4:e G#4 B4:q D5:h; E7 | E5:h r:h",
      ],
      [
        "Una nota común",
        "{G} se queda y los acordes cambian debajo.",
        "E7 | G4:q. E4:e G4:h; A7 | G4:q. E4:e C#4:h; E7 | G4:e G#4 B4 E5 D5:h; E7 | B4:q G#4 E4:h",
      ],
      [
        "Vuelta al I",
        "Del {A}7 al {E}7 por {G#}: la tercera del I llega en el pulso 1.",
        "E7 | B4:e D5 E5 D5 B4:q G4; A7 | A4:e C#5 E5 G5 E5:h; E7 | G#4:e B4 E5:q r:h; E7 | E4:h r:h",
      ],
    ),
    unit(
      "Blues de jazz",
      "F swing 120",
      "El blues de jazz conserva los doce compases y llena los huecos con ii–V. En {F}: {C}m7 y {F}7 empujan hacia el IV, {B}°7 pasa de {Bb}7 a {F}7, {D}7 prepara {G}m7 y, al final, {G}m7 y {C}7 vuelven a casa. Cada acorde nuevo es un dominante secundario o un ii–V que ya conoces. La pentatónica ya no basta: sigue las notas guía de cada acorde.",
      "¿Hacia qué acorde empujan {C}m7 y {F}7 en el compás 4?",
      "Hacia {Bb}7, el IV del compás 5. Son su ii y su V.",
      "Toca solo las terceras y las séptimas de cada acorde durante un coro. Después, añade una corchea de paso entre ellas.",
      [
        "El ii–V hacia el IV",
        "{C}m7 y {F}7 llevan a {Bb}7. Después, {B}°7 sube hacia {F}.",
        "F7 | A4:e C5 Eb5 F5 D5:q C5; Cm7 F7 | Eb5:e D5 C5 A4 Bb4:q G4; Bb7 | F4:e Ab4 Bb4 D5 C5:h; Bdim7 | B4:e D5 F5 Ab5 G5:q r",
      ],
      [
        "El VI7 y el ii–V–I",
        "{D}7 tira hacia {G}m7, y {G}m7 y {C}7 vuelven a {F}.",
        "F7 D7 | C5:e A4 F4 A4 F#4:e A4 C5 Eb5; Gm7 | D5:q Bb4 G4:h; C7 | E4:e G4 Bb4 D5 C5:h; F7 | A4:h r:h",
      ],
      [
        "La vuelta",
        "Los dos últimos compases dos veces: dos acordes por compás y una nota guía en cada uno.",
        "F7 D7 | A4:q F4 F#4:q A4; Gm7 C7 | Bb4:e D5 F5 D5 E5:q C5; F7 D7 | A4:q. F4:e F#4:q A4; Gm7 C7 | G4:e Bb4 D5 E5 F5:h",
      ],
    ),
    unit(
      "Blues de ocho compases",
      "G ballad 72",
      "No todos los blues tienen doce compases. El de ocho es más corto y más cantable: I, V7, IV, IV, I, V7, I y V7. En {G}: {G}, {D}7, {C}, {C}, {G}, {D}7, {G} y {D}7. El V llega en el segundo compás, así que la frase tiene menos tiempo para respirar en casa. Piensa en dos frases de cuatro compases, pregunta y respuesta, y usa la blue note {Bb} para colorear el I.",
      "¿En qué compás llega el V7 en el blues de ocho compases?",
      "En el segundo, y otra vez en el sexto y en el octavo. Por eso suena más movido que el de doce.",
      "Canta una pregunta de cuatro compases y contéstala en los cuatro siguientes. Después tócalas en la guitarra.",
      [
        "La pregunta",
        "Cuatro compases que terminan abiertos, sobre {C}.",
        "G | B4:e D5 E5 D5 B4:q G4; D7 | F#4:e A4 C5 A4 F#4:h; C | E4:e G4 Bb4 G4 E4:q C4; C | C4:h r:h",
      ],
      [
        "La respuesta",
        "Los cuatro compases siguientes vuelven a {G} y dejan el {D}7 preparado.",
        "G | G4:q B4 D5:h; D7 | C5:e A4 F#4 D4 A4:h; G | B4:q. G4:e D4:h; D7 | r:q D4:e F#4 A4:q C5",
      ],
      [
        "Con blue note",
        "{Bb} sube a {B} sobre {G}, y sobre {C} es la séptima del color blues.",
        "G | Bb4:e B4 D5 E5 D5:q B4; D7 | C5:e A4 F#4 A4 D4:h; C | Bb4:e G4 E4:q G4:h; C | E4:h r:h",
      ],
    ),
  ],
};

export const bluesPieces: Pieces = {
  pent: {
    10: [
      "Blues mayor de domingo",
      "G blues 92",
      "Doce compases con la ♭3 que sube. Sobre {C}7, {Bb} se queda: es la séptima del acorde.",
      "G7 | G4:e A4 Bb4 B4 D5:q B4; C7 | Bb4:e G4 E4:q C4:h; G7 | r:e D4:e E4 G4 A4:q B4; G7 | G4:h. r:q; C7 | E4:q. G4:e Bb4:q G4; C7 | C5:e Bb4 G4 E4 G4:h; G7 | Bb4:e B4 D5:q E5:e D5 B4:q; G7 | G4:h r:h; D7 | F#4:e A4 C5:q D5:h; C7 | Bb4:q. G4:e E4:q C4; G7 | D4:e E4 G4:q Bb4:e B4 G4:q; D7 | A4:h. r:q",
    ],
    11: [
      "Tres colores de una nota",
      "A blues 88",
      "{C} suena en cada compás, pero no siempre es lo mismo: roce sobre {A}7, séptima sobre {D}7, tensión sobre {E}7.",
      "A7 | A4:e C5 C#5 E5 G5:q E5; D7 | C5:q. A4:e F#4:h; A7 | r:e Eb5:e D5 C5 A4:q r; A7 | C5:e C#5 A4:h r:q; D7 | C5:e A4 G4 F#4 D4:h; D7 | Eb4:q D4 r:h; A7 | E4:e G4 A4:q C5:e C#5 E5:q; A7 | A4:h. r:q; E7 | G4:e G#4 B4 D5 E5:h; D7 | C5:q. A4:e F#4:q D4; A7 | C4:e C#4 E4:q A4:q G4; E7 | G#4:h r:h",
    ],
  },
  styles: {
    10: [
      "Blues menor de medianoche",
      "A blues 80",
      "Un coro entero en menor. En el compás 9 entra {F}7; en el 10, {E}7 con su {G#}.",
      "Am7 | A4:e C5 E5 G5 E5:q C5; Am7 | A4:h r:h; Am7 | r:e E5:e D5 C5 A4:q G4; Am7 | A4:h. r:q; Dm7 | F5:e E5 D5 C5 A4:h; Dm7 | D5:q. C5:e A4:q F4; Am7 | E4:e G4 A4:q C5:h; Am7 | r:q A4:e C5 E5:q C5; F7 | Eb5:e C5 A4 F4 A4:h; E7 | G#4:q. B4:e D5:q B4; Am7 | C5:e B4 A4:q E4:h; E7 | G#4:h r:h",
    ],
    11: [
      "El cambio que llega pronto",
      "E blues 84",
      "El IV en el segundo compás. Busca {G} cada vez que cambies entre {E}7 y {A}7.",
      "E7 | E4:e G4 G#4 B4 D5:q B4; A7 | C#5:e A4 G4 E4 C#4:h; E7 | r:q E4:e G#4 B4:q D5; E7 | E5:h. r:q; A7 | G4:q. E4:e C#4:q E4; A7 | A4:e C#5 E5:q G5:h; E7 | G4:e G#4 B4 E5 D5:h; E7 | B4:q G#4 E4:h; B7 | D#5:e F#5 A5 F#5 D#5:q B4; A7 | C#5:q. A4:e G4:q E4; E7 | G4:e G#4 E4:q r:h; B7 | F#4:h. r:q",
    ],
    12: [
      "Blues para el club",
      "F swing 120",
      "Doce compases con todos los ii–V. Toca la nota guía de cada acorde en su primer pulso.",
      "F7 | A4:e C5 Eb5 F5 D5:q C5; Bb7 | D5:e C5 Ab4 F4 D4:h; F7 | r:e C4:e F4 A4 C5:q A4; Cm7 F7 | Eb5:e D5 C5 Bb4 A4:q r; Bb7 | Ab4:q. F4:e D4:q F4; Bdim7 | Ab4:e B4 D5 F5 Ab5:h; F7 | A5:q F5 C5:h; D7 | r:q F#4:e A4 C5:q Eb5; Gm7 | D5:e Bb4 G4 F4 D4:h; C7 | E4:q. G4:e Bb4:q E4; F7 D7 | F4:e A4 C5:q F#4:e A4 C5:q; Gm7 C7 | Bb4:h. r:q",
    ],
    13: [
      "Ocho compases de carretera",
      "G ballad 72",
      "Pregunta y respuesta en ocho compases. Deja respirar el final de la pregunta.",
      "G | B4:e D5 E5 D5 B4:q G4; D7 | F#4:q. A4:e C5:h; C | r:e E4:e G4 Bb4 G4:q E4; C | C4:h. r:q; G | Bb4:e B4 D5:q E5:e D5 B4:q; D7 | C5:e A4 F#4 D4 A4:h; G | G4:q. B4:e D5:q B4; D7 | A4:h r:h",
    ],
  },
};

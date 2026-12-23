import type { Pieces } from "../pieces/build";
import { unit } from "./build";

// The modes of the harmonic and the melodic minor that the course had not taught yet. They close
// the chapter of modes: after the seven modes of the major scale and the two minors that are their
// mothers, and just before the colours of the dominant, which use two more of these modes.

export const minorModeUnits = [
  unit(
    "Locrio ♮6: el iiø de la menor",
    "B ballad 70",
    "El locrio ♮6 es el segundo modo de la menor armónica. En {B}: {B}, {C}, {D}, {E}, {F}, {G#} y {A}. Es un locrio con la sexta mayor. Suena sobre {B}m7♭5 cuando la casa es {A} menor: el iiø de un ii–V menor. {G#} no está en el acorde, pero ya anuncia el {E}7 que llega y la sensible de {A}. El resto lo compartes con el locrio que ya conoces.",
    "¿Qué nota del locrio ♮6 de {B} anuncia el acorde siguiente?",
    "{G#}, la sexta mayor. Es la tercera de {E}7 y la sensible de {A}.",
    "Toca {B}m7♭5, {E}7 y {A}m y pon {G#} en el compás de {B}m7♭5. Después cámbiala por {G} y compara.",
    [
      "La sexta que anuncia",
      "{G#} sobre {B}m7♭5, y {E}7 la confirma.",
      "Bm7b5 | B4:e D5 F5 D5 G#4:q A4; E7 | G#4:e B4 D5:q E5:h; Am | C5:e B4 A4:q r:h; Am | A4:h r:h",
    ],
    [
      "Bajar por el locrio ♮6",
      "De {A} a {C}: la escala entera, con {G#} y {C} bien marcadas.",
      "Bm7b5 | A4:e G#4 F4 E4 D4:q C4; E7 | B3:e D4 G#4 B4 D5:h; Am | C5:q A4 E4:h; Am | r:q A4:h.",
    ],
    [
      "Dos compases por acorde",
      "Más tiempo en {B}m7♭5 para que {G#} se oiga como color.",
      "Bm7b5 | F4:e G#4 A4 B4 C5:q B4; Bm7b5 | A4:q. G#4:e F4:h; E7 | E4:e G#4 B4 D5 C5:h; Am | A4:h r:h",
    ],
  ),
  unit(
    "Dórico ♯4: un salto en el centro",
    "D fusion 84",
    "El dórico ♯4 es el cuarto modo de la menor armónica. En {D}: {D}, {E}, {F}, {G#}, {A}, {B} y {C}. Es un dórico con la cuarta subida medio tono. Entre {F} y {G#} queda un tono y medio, el mismo salto de la menor armónica, ahora en el centro de la escala. Suena a danza de Europa del Este y a flamenco. Sobre {D}m7, {G#} roza con {A} y quiere subir.",
    "¿Qué nota separa el dórico ♯4 de {D} del dórico de siempre?",
    "{G#}, la cuarta subida. En el dórico sería {G}.",
    "Sobre {D}m7, toca {F}, {G#} y {A} seguidas y termina cada frase en {D}. Después cambia {G#} por {G} y compara.",
    [
      "El salto en el centro",
      "{F} a {G#}: tono y medio. Después {A}, que lo calma.",
      "Dm7 | D4:e E4 F4 G#4 A4:q G#4; Dm7 | F4:e E4 D4:q r:h; Dm7 | A4:e G#4 F4 E4 D4:h; Dm7 | D4:h r:h",
    ],
    [
      "Con la sexta mayor",
      "{B} y {G#} juntas: el color dórico y el de la armónica en una frase.",
      "Dm6 | A4:e B4 C5 B4 A4:q G#4; Dm6 | A4:h r:h; Dm7 | F4:e G#4 A4 B4 C5:q A4; Dm7 | D5:h. r:q",
    ],
    [
      "Bajando por la escala",
      "De {D} arriba a {D} abajo, sin saltarte {G#}.",
      "Dm7 | D5:e C5 B4 A4 G#4:q F4; Dm7 | E4:e F4 G#4:q A4:h; Dm6 | r:e F4:e E4 D4 E4:q F4; Dm7 | D4:h r:h",
    ],
  ),
  unit(
    "Lidio ♯2: el VI de la menor armónica",
    "F ballad 72",
    "El lidio ♯2 es el sexto modo de la menor armónica. En {F}: {F}, {G#}, {A}, {B}, {C}, {D} y {E}. Es un lidio con la segunda subida. Aparece sobre {F}maj7, el VI de {A} menor, cuando la melodía conserva {G#}, la sensible. Entre {F} y {G#} queda un tono y medio, y por eso la escala suena luminosa y extraña a la vez. Después de {F}maj7 suele venir {E}7, y {G#} ya está preparada.",
    "¿Por qué se oye {G#} sobre {F}maj7 en {A} menor?",
    "Porque la menor armónica conserva la sensible. Sobre {F} es la ♯2, y sobre el {E}7 siguiente pasa a ser su tercera.",
    "Toca {F}maj7 dos compases y {E}7 dos más. Sostén {G#} a través del cambio y escucha cómo pasa de color a nota del acorde.",
    [
      "La segunda subida",
      "{F}, {G#} y {A}: el salto y la tercera del acorde.",
      "Fmaj7 | F4:e G#4 A4 C5 E5:q C5; Fmaj7 | B4:e A4 G#4 A4 F4:h; E7 | G#4:q B4 D5:h; Am | C5:h r:h",
    ],
    [
      "La sensible que se queda",
      "{G#} suena sobre {F}maj7 y sigue sonando sobre {E}7.",
      "Fmaj7 | A4:e C5 B4 A4 G#4:h; E7 | G#4:q. B4:e D5:q B4; Am | A4:e C5 E5:q A4:h; Am | r:h E4:h",
    ],
    [
      "Luz de lidio",
      "{B} sobre {F}: la cuarta subida de todo lidio. Con {G#}, el color es doble.",
      "Fmaj7 | E5:e D5 C5 B4 C5:q A4; Fmaj7 | G#4:e A4 B4 C5 A4:h; E7 | B4:e G#4 E4:q r:h; Am | A4:h. r:q",
    ],
  ),
  unit(
    "Jónico aumentado: la quinta que sube",
    "C ballad 66",
    "El jónico aumentado es el tercer modo de la menor armónica. En {C}: {C}, {D}, {E}, {F}, {G#}, {A} y {B}. Es una escala mayor con la quinta subida. Va sobre {C}aum, el III+ de {A} menor: el acorde que aparece cuando la sensible {G#} entra en {C}. {G#} no se queda quieta: sube a {A} en cuanto el acorde cambia.",
    "¿Qué nota convierte {C} mayor en {C} aumentado?",
    "{G#}, la quinta subida. Es la sensible de {A} menor, y por eso quiere subir a {A}.",
    "Toca {C}, {C}aum y {A}m, un compás cada uno, y haz que la melodía suba {G}, {G#}, {A}.",
    [
      "La quinta que sube",
      "{G}, {G#} y {A}: una voz que sube por semitonos mientras el acorde cambia.",
      "C | E4:e G4 C5 G4 E4:q G4; Caug | E4:e G#4 C5 G#4 E4:q G#4; Am | A4:h C5:h; Am | r:q E5:e C5 A4:h",
    ],
    [
      "Subir por el jónico aumentado",
      "Sube por el jónico aumentado desde {C}. {G#} está donde esperabas {G}.",
      "Caug | C4:e D4 E4 F4 G#4:q A4; Caug | B4:e C5 B4 G#4 E4:h; Am | A4:q. C5:e E5:h; Am | A4:h r:h",
    ],
    [
      "Hacia el IV",
      "{C}aum también lleva a {F}: {G#} sube a {A}, la tercera de {F}.",
      "C | C5:e B4 G4 E4 C4:h; Caug | G#4:q E4 C4:h; F | A4:e C5 F5 C5 A4:q F4; F | A4:h r:h",
    ],
  ),
  unit(
    "Ultralocrio: la escala del disminuido",
    "A ballad 70",
    "El ultralocrio es el séptimo modo de la menor armónica. En {G#}: {G#}, {A}, {B}, {C}, {D}, {E} y {F}. Casi todos sus grados están bajados, y la séptima, dos veces. Sobre {G#}°7 suena entero, porque el acorde es {G#}, {B}, {D} y {F}. Es el vii°7 de {A} menor: cualquier nota que toques quiere caer medio tono hacia {A}m.",
    "¿Qué notas del ultralocrio de {G#} forman el acorde {G#}°7?",
    "{G#}, {B}, {D} y {F}: la fundamental, la ♭3, la ♭5 y la séptima doblemente bajada.",
    "Toca {G#}°7 y {A}m, un compás cada uno, y haz que cada nota del disminuido baje o suba medio tono hacia {A}m.",
    [
      "El disminuido completo",
      "{G#}, {B}, {D} y {F}: el acorde dentro de la escala. Después, {A}.",
      "G#dim7 | G#4:e B4 D5 F5 E5:q D5; Am | C5:e B4 A4:q r:h; G#dim7 | F5:e D5 B4 G#4 A4:h; Am | A4:h r:h",
    ],
    [
      "Medio tono a casa",
      "{F} baja a {E} y {G#} sube a {A}: las dos llegadas del disminuido.",
      "G#dim7 | F5:q E5 D5:e C5 B4:q; Am | A4:h. r:q; G#dim7 | G#4:e A4 B4 C5 D5:q F5; Am | E5:h r:h",
    ],
    [
      "Ida y vuelta por la escala",
      "Sube desde {G#} hasta {F} y vuelve: el salto de {F} a {G#} es el de la menor armónica.",
      "G#dim7 | G#4:e A4 B4 C5 D5:q E5; G#dim7 | F5:q. E5:e D5:h; Am | C5:e B4 A4 E4 A4:h; Am | r:h A4:h",
    ],
  ),
  unit(
    "Mixolidio ♭6: un dominante más suave",
    "E latin 96",
    "El mixolidio ♭6 es el quinto modo de la menor melódica. En {E}: {E}, {F#}, {G#}, {A}, {B}, {C} y {D}. Es un mixolidio con la sexta bajada. Sobre {E}7, el V de {A} menor, tiene la novena natural, {F#}, y la ♭13, {C}. Es menos tenso que el frigio dominante: {F#} suaviza, y {C} todavía recuerda que la casa es menor.",
    "¿En qué se diferencia el mixolidio ♭6 de {E} del frigio dominante de {E}?",
    "En la segunda. El mixolidio ♭6 tiene {F#}; el frigio dominante, {F}.",
    "Toca {E}7 y {A}m dos veces. La primera usa {F#} sobre {E}7; la segunda, {F}. Quédate con la que prefieras.",
    [
      "Novena y ♭13",
      "{F#} y {C} sobre {E}7: una suave, otra oscura.",
      "E7 | E4:e F#4 G#4 B4 C5:q B4; E7 | D5:e C5 B4 G#4 F#4:h; Am | E4:q A4 C5:h; Am | A4:h r:h",
    ],
    [
      "La ♭6 que baja",
      "{C} cae a {B}: la ♭13 se resuelve dentro del acorde.",
      "E7 | C5:q. B4:e G#4:h; E7 | r:e F#4:e G#4 A4 B4:q D5; Am | C5:e B4 A4 E4 A4:h; Am | r:q C5:h.",
    ],
    [
      "Comparar las dos segundas",
      "Primero {F#}, después {F}. La misma frase, dos colores.",
      "E7 | E4:e F#4 G#4 B4 D5:h; Am | C5:h r:h; E7 | E4:e F4 G#4 B4 D5:h; Am | A4:h r:h",
    ],
  ),
  unit(
    "Dórico ♭2: frigio con sexta mayor",
    "B fusion 80",
    "El dórico ♭2 es el segundo modo de la menor melódica. En {B}: {B}, {C}, {D}, {E}, {F#}, {G#} y {A}. Es un dórico con la segunda bajada, o un frigio con la sexta mayor. Sobre {B}m7 tiene la sombra del frigio en {C} y la luz del dórico en {G#}. En {A} menor sirve para el ii cuando la melodía usa la menor melódica.",
    "¿Qué dos colores tiene a la vez el dórico ♭2 de {B}?",
    "{C}, la ♭2 del frigio, y {G#}, la sexta mayor del dórico.",
    "Sobre {B}m7, toca una frase que pase por {C} y otra que pase por {G#}. Después júntalas en una sola.",
    [
      "Sombra y luz",
      "{C} pegada a {B} y, en la misma frase, {G#}.",
      "Bm7 | B4:e C5 D5 F#5 E5:q D5; Bm7 | C5:e B4 A4 G#4 F#4:h; E7 | G#4:q B4 D5:h; AmMaj7 | C5:h r:h",
    ],
    [
      "El frigio con sexta mayor",
      "Baja desde {B} pasando por {G#}, y al final {C} cae a {B}.",
      "Bm7 | B4:e A4 G#4 F#4 E4:q D4; Bm7 | C4:q. B3:e r:h; E7 | E4:e G#4 B4 D5 C5:h; AmMaj7 | A4:h. r:q",
    ],
    [
      "Hacia {A} menor",
      "{B}m7, {E}7 y {A}m con séptima mayor: la menor melódica entera.",
      "Bm7 | D5:e C5 B4 A4 G#4:q B4; E7 | D5:q. B4:e G#4:h; AmMaj7 | A4:e C5 E5 G#5 E5:q C5; AmMaj7 | A4:h r:h",
    ],
  ),
  unit(
    "Lidio aumentado: mayor que flota",
    "C ballad 64",
    "El lidio aumentado es el tercer modo de la menor melódica. En {C}: {C}, {D}, {E}, {F#}, {G#}, {A} y {B}. Es un lidio con la quinta subida: dos notas altas seguidas, {F#} y {G#}. Va sobre {C}maj7♯5, un acorde que suena suspendido, como si flotara. Es un color de baladas de jazz modernas y de música de cine.",
    "¿Qué dos notas suben en el lidio aumentado de {C} respecto a la escala mayor?",
    "{F#}, la cuarta, como en el lidio, y {G#}, la quinta.",
    "Deja sonar {C}aum y toca {E}, {F#}, {G#} y {B} despacio. Termina en {B} y escucha cómo flota.",
    [
      "Dos notas altas seguidas",
      "{F#} y {G#} juntas sobre {C}aum.",
      "Caug | C4:e E4 F#4 G#4 B4:q G#4; Caug | F#4:e E4 D4 E4 C4:h; AmMaj7 | A4:q C5 E5:h; AmMaj7 | G#4:h r:h",
    ],
    [
      "Flotar",
      "Notas largas: {B}, {G#} y {F#}. El acorde no pide moverse.",
      "Caug | B4:h. G#4:q; Caug | F#4:h r:h; AmMaj7 | E4:e G#4 B4 C5 B4:q A4; Caug | G#4:h. r:q",
    ],
    [
      "Toda la escala, sin prisa",
      "Sube desde {C} hasta {B} sin saltarte nada.",
      "Caug | C4:e D4 E4 F#4 G#4:q A4; Caug | B4:e C5 B4 A4 G#4:h; AmMaj7 | E4:q. A4:e C5:h; AmMaj7 | A4:h r:h",
    ],
  ),
];

/** Pieces of these lessons, by their position in the chapter of modes (after the first eleven). */
export const minorModePieces: Pieces = {
  modes: {
    11: [
      "Iiø con luz",
      "B ballad 70",
      "Dos vueltas del ii–V–i en {A} menor. Sobre {B}m7♭5, busca {G#}.",
      "Bm7b5 | B4:e D5 F5 D5 G#4:q A4; E7 | G#4:q. B4:e D5:h; Am | C5:e B4 A4 E4 A4:h; Am | r:h C5:q A4; Bm7b5 | r:e F4:e G#4 A4 B4:q D5; E7 | E5:e D5 B4 G#4 E4:h; Am | A4:q C5 E5:h; Am | A4:h. r:q",
    ],
    12: [
      "Danza en dórico ♯4",
      "D fusion 84",
      "Diez compases sobre {D}m7 y {D}m6. Cada vez que aparece {G#}, sube a {A}.",
      "Dm7 | D4:e E4 F4 G#4 A4:q G#4; Dm7 | A4:h r:h; Dm6 | r:q B4:e A4 G#4:q A4; Dm6 | F4:q. E4:e D4:h; Dm7 | A4:e B4 C5 D5 C5:q A4; Dm7 | G#4:q A4 r:h; Dm6 | F4:e G#4 A4 B4 A4:h; Dm7 | D5:h. r:q; Dm7 | C5:e B4 A4 G#4 F4:q E4; Dm7 | D4:h r:h",
    ],
    13: [
      "Lámpara de la sensible",
      "F ballad 72",
      "Ocho compases de {F}maj7 a {E}7 y a {A}m. {G#} cruza los cambios sin moverse.",
      "Fmaj7 | F4:e G#4 A4 C5 E5:q C5; Fmaj7 | B4:q. A4:e G#4:h; E7 | G#4:q B4 r:h; Am | C5:e B4 A4 E4 A4:h; Fmaj7 | r:e A4:e C5 E5 D5:q B4; Fmaj7 | A4:e G#4 F4 G#4 A4:h; E7 | B4:e D5 B4 G#4 E4:q r; Am | A4:h. r:q",
    ],
    14: [
      "La quinta inquieta",
      "C ballad 66",
      "Diez compases donde {C} se vuelve aumentado y lleva a {A}m o a {F}. Escucha {G#} subir.",
      "C | E4:e G4 C5 G4 E4:q G4; Caug | G#4:q. E4:e C4:h; Am | A4:e C5 E5 C5 A4:h; Am | r:q E4:e A4 C5:h; C | C5:e B4 G4 E4 G4:q C5; Caug | G#4:h r:q E4; F | A4:q C5 F5:h; F | E5:e D5 C5 A4 F4:h; Caug | G#4:e B4 C5 B4 G#4:q E4; Am | A4:h. r:q",
    ],
    15: [
      "Siete caminos a casa",
      "A ballad 70",
      "Ocho compases entre {G#}°7 y {A}m. Cada nota del disminuido busca la más cercana de {A}m.",
      "G#dim7 | G#4:e B4 D5 F5 E5:q D5; Am | C5:q. B4:e A4:h; G#dim7 | r:e F4:e G#4 B4 D5:h; Am | C5:e A4 E4 C4 E4:q A4; G#dim7 | F5:q D5 B4 G#4; Am | A4:h. r:q; G#dim7 | D5:e C5 B4 A4 G#4:h; Am | A4:h r:h",
    ],
    16: [
      "Un dominante más suave",
      "E latin 96",
      "Diez compases de {E}7 y {A}m. Sobre {E}7, {F#} y {C}.",
      "E7 | E4:e F#4 G#4 B4 C5:q B4; E7 | D5:q. C5:e B4:h; Am | A4:e C5 E5 C5 A4:h; Am | r:h E4:q A4; E7 | G#4:e B4 D5 F#5 E5:q D5; E7 | C5:h r:q B4; Am | A4:q C5 E5:h; Am | r:e E5:e D5 C5 A4:h; E7 | F#4:e G#4 B4 D5 C5:q B4; Am | A4:h. r:q",
    ],
    17: [
      "El ii de la melódica",
      "B fusion 80",
      "Ocho compases de {B}m7, {E}7 y {A}m con séptima mayor. Busca {C} y {G#} sobre {B}m7.",
      "Bm7 | B4:e C5 D5 F#5 E5:q D5; Bm7 | C5:q. B4:e G#4:h; E7 | r:q E4:e G#4 B4:h; AmMaj7 | C5:e B4 A4 G#4 A4:h; Bm7 | D5:q C5 B4:h; E7 | G#4:e B4 D5 B4 G#4:q E4; AmMaj7 | A4:e C5 E5 G#5 E5:h; AmMaj7 | A4:h. r:q",
    ],
    18: [
      "Ciudad suspendida",
      "C ballad 64",
      "Ocho compases entre {C}aum y {A}m con séptima mayor. Deja que {F#} y {G#} floten.",
      "Caug | C4:e E4 F#4 G#4 B4:q G#4; Caug | F#4:h. r:q; AmMaj7 | r:e A4:e C5 E5 G#4:h; AmMaj7 | A4:q C5 E5:h; Caug | B4:e G#4 F#4 E4 D4:q E4; Caug | G#4:q. B4:e C5:h; AmMaj7 | E5:e C5 A4 G#4 A4:h; Caug | G#4:h r:h",
    ],
  },
};

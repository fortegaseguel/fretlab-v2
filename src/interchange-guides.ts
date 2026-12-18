import { passage, type Passage } from "./advanced-guides";

/** Guided reading of the complete studies of modal interchange. */
export const interchangeGuides: Record<string, Passage[]> = {
  "Dos familias, un centro": [
    passage(
      [1, 2],
      "La misma mano, otra familia",
      "{E}–{G}–{B} y {Eb}–{G}–{C} están a un traste de distancia. {G} no se mueve. {E} baja a {Eb}, que es la tercera menor de {C}, y con esa nota entras en la familia del menor. El bajo salta a {Ab}, pero la mano derecha apenas lo nota.",
      "La versión simple va a {F}, un acorde de casa. ¿En qué momento notas que el estudio ha salido de {C} mayor?",
      "Toca solo las dos formas y mantén {G} apretada. Di en voz alta qué dedo se mueve.",
      ["Sin préstamo", "Cmaj7 | E4+G4+B4:q. C5:e D5:q B4:q\nFmaj7 | E4+A4+C5:q. D5:e E5:h"],
      ["Otro préstamo", "Cmaj7 | E4+G4+B4:q. C5:e D5:q B4:q\nEbmaj7 | D4+G4+Bb4:q. C5:e D5:h"],
    ),
    passage(
      [3, 4],
      "iv menor con su sexta",
      "{F}m6 tiene {Ab}, prestada, y {D}, que ya era de {C} mayor. Por eso la escala más suave es {F} menor melódica. La línea baja {D}–{C}–{Ab}–{F} y prepara la caída a {G}.",
      "La versión simple mantiene {A}. Compara el último pulso de cada una: ¿cuál quiere seguir?",
      "Alterna {A} y {Ab} dentro de la misma frase hasta que oigas las dos antes de tocarlas.",
      ["El IV mayor", "Cmaj7 | B4:e C5:e B4:e G4:e E4:h\nFmaj7 | F4+A4+C5:q. D5:e C5:e A4:e F4:q"],
      ["Con séptima: dórico", "Fm7 | Eb4+Ab4+C5:q. Eb5:e C5:e Ab4:e F4:q\nCmaj7 | E4:e G4:e B4:e C5:e G4:h"],
    ),
    passage(
      [5, 6],
      "Séptimas prestadas",
      "{Eb}maj7 es el ♭III y {Bb}7 el ♭VII. Los dos comparten {D} y {Bb}. La melodía se apoya en {D}, que también existe en {C} mayor. Sobre {Bb}7, {Ab} y {D} forman el tritono que pide resolver en {G} y {E}.",
      "La versión simple usa {E}m7 y {G}7, los acordes de casa. Suena más claro y también más previsible.",
      "Toca el tritono {Ab}–{D} y resuélvelo en {G}–{E}. Es la puerta de atrás en dos voces.",
      ["Los acordes de casa", "Em7 | G4:e B4:e D5:e E5:e D5:h\nG7 | F4+B4:q. C5:e B4:e G4:e F4:q"],
      ["Resolver la puerta de atrás", "Bb7 | Ab4+D5:q. C5:e Bb4:e Ab4:e F4:q\nCmaj7 | G4+E5:h. r:q"],
    ),
    passage(
      [7, 8],
      "Cadencia menor, final mayor",
      "{D}m7♭5 y {G}7♭9 anuncian {C} menor: {Ab} está en los dos. El final trae {B} y {E}, las notas que confirman el mayor. {Ab} resuelve en {G}.",
      "En la versión simple la cadencia es de {C} mayor y el final no sorprende.",
      "Para en {Ab} y canta la nota que sigue antes de tocarla.",
      ["ii–V de casa", "Dm7 G7 | F4:e A4:e C5:e D5:e B4:q A4:q\nCmaj7 | G4:e A4:e B4:q E4+G4+C5:h"],
      [
        "La llegada esperada",
        "Dm7b5 G7b9 | F4:e Ab4:e C5:e D5:e B4:q Ab4:q\nCm | G4:e F4:e Eb4:q Eb4+G4+C5:h",
      ],
    ),
  ],
  "La nota que se apaga": [
    passage(
      [1, 4],
      "Una línea de tres notas",
      "{E} es la tercera de {C}. {Eb} es la tercera de {C}m6. {D} es la quinta de {G}. Tres llegadas largas, a un semitono cada una. El acorde prestado existe para que esa línea pueda pasar.",
      "La versión simple va de {C} a {G} sin préstamo. {E} baja un tono y el color intermedio desaparece.",
      "Canta la línea mientras tocas solo los acordes. Después, al revés.",
      ["Sin el paso intermedio", "C | E4+G4+C5:q. D5:e E5:h\nG | D5:e B4:e G4:e A4:e B4:h"],
      [
        "La línea en el bajo de la forma",
        "C | E4+G4+C5:h E4:q G4:q\nCm6 | Eb4+G4+C5:h Eb4:q G4:q\nG | D4+G4+B4:h. r:q",
      ],
    ),
    passage(
      [5, 6],
      "Preparar el regreso",
      "{E}m7 y {C}maj7 comparten {E}, {G} y {B}. La melodía llega a {E} por arriba y se queda cerca de ella. Todavía no hay préstamos: el oído necesita volver a casa antes de la segunda salida.",
      "La versión simple quita las semicorcheas. El camino es el mismo, sin impulso.",
      "Toca las semicorcheas lentas y parejas. La última, {D}, empuja hacia {E}.",
      ["Sin semicorcheas", "Em7 | G4:q B4:q E5:e D5:e B4:q\nCmaj7 | E5:q. D5:e C5:q B4:q"],
      ["En dirección contraria", "Em7 | E5:s D5:s B4:s A4:s G4:e A4:e B4:h\nCmaj7 | C5:q. B4:e G4:q E4:q"],
    ),
    passage(
      [7, 8],
      "Dos préstamos en un compás",
      "{C}m6 y {F}7 comparten {Eb}, {C} y {A}. Son casi el mismo acorde con otro bajo. La línea baja {Eb}–{D}–{C}–{A}–{B}: rodea la tercera de {G} y entra por debajo.",
      "En la versión simple, {D}7 ocupa el compás. Resuelve con más fuerza y con menos misterio.",
      "Toca las dos cadencias seguidas, cuatro veces cada una. Elige cuándo usar cada cual.",
      ["Con el dominante", "D7 | D5:q. C5:e A4:q F#4:q\nG | B4:e A4:e G4:h."],
      ["Solo las guías", "Cm6 F7 | Eb4+A4:h Eb4+A4:h\nG | D4+G4+B4:h. r:q"],
    ),
  ],
  "Riff con la séptima prestada": [
    passage(
      [1, 2],
      "{C} no es un error",
      "En {D} mayor esperarías {C#}. El riff toca {C} y un compás después esa nota es la fundamental del acorde. Así el oído entiende que el modo es {D} mixolidio.",
      "La versión simple usa {C#} y {A}7. Suena a canción pop clásica: hay sensible y hay dominante.",
      "Alterna las dos versiones y di «mayor» o «mixolidio» en la quinta corchea.",
      [
        "Con la séptima mayor",
        "D | D4:e D4:e F#4:e A4:e C#5:e B4:e A4:q\nA7 | E4+G4+C#5:e/k r:e G4:e E4:e D4:e E4:e G4:q",
      ],
      ["El riff más abierto", "D | D4:e D4:e A4:e C5:e D5:e C5:e A4:q\nC | G4:e E4:e D4:e E4:e C4:h"],
    ),
    passage(
      [3, 4],
      "La cadencia plagal",
      "{G} baja a {D} sin dominante. La tercera de {G}, {B}, va a {A}, la quinta de {D}. Después de dos compases llenos, el silencio también forma parte del riff.",
      "La versión simple llena el silencio. ¿Qué pierde la frase?",
      "Cuenta el silencio completo. Apaga las cuerdas con las dos manos.",
      ["Sin silencio", "G | G4:e B4:e D5:q B4:e A4:e G4:q\nD | F#4:e A4:e D4:e F#4:e A4:q D4:q"],
      ["En tríadas", "G | D4+G4+B4:q. D4+G4+B4:e r:h\nD | D4+F#4+A4:q. D4+F#4+A4:e/k r:h"],
    ),
    passage(
      [6, 8],
      "♭VI, ♭VII, I",
      "{Bb} viene de {D} menor, {C} del mixolidio y {D} es la casa. Son tres tríadas mayores que suben por tonos. {D} es la tercera de {Bb}, y eso une el principio y el final.",
      "La versión simple termina con {A}7. Resuelve por sensible y pierde el empuje del bajo.",
      "Toca las tres tríadas con el mismo ataque. El crecimiento va en el volumen.",
      [
        "Con el dominante",
        "C G | E4+G4+C5:q. G4:e D4+G4+B4:q. A4:e\nA7 | E4+G4+C#5:h. E5:q\nD | F#4+A4+D5:h. r:q",
      ],
      ["Las tres tríadas solas", "Bb C | F4+Bb4+D5:h E4+G4+C5:h\nD | F#4+A4+D5:h. r:q"],
    ),
  ],
};

import type { Pieces } from "../pieces/build";
import { unit } from "./build";

// The circle of fifths as a map of where chords go: how many steps to home, and which side of the
// circle a borrowed chord comes from. The lessons show the circle beside the neck while they play.

export const circleUnits: Record<string, ReturnType<typeof unit>[]> = {
  cadences: [
    unit(
      "El círculo de quintas en grados",
      "C swing 100",
      "Pon tu tonalidad arriba del círculo y cuenta en grados, no en armaduras. Un paso a la derecha es el V; un paso a la izquierda, el IV. Casi todas las progresiones caminan hacia la izquierda, una quinta abajo cada vez: {E}m7, {A}m7, {D}m7, {G}7 y {C}maj7. Cada acorde resuelve en el siguiente, y el círculo te dice cuántos pasos faltan para llegar. Mira el círculo mientras suena: se ilumina el acorde de ahora y la flecha marca el siguiente.",
      "¿Cuántos pasos hacia la izquierda hay de {E}m7 a {C}maj7?",
      "Cuatro: {E}m7, {A}m7, {D}m7, {G}7 y casa. Cada acorde está una quinta por encima del siguiente.",
      "Toca iii–vi–ii–V–I y, antes de cada cambio, di cuántos pasos faltan para casa. Después empieza desde {B}m7♭5 y cuenta uno más.",
      [
        "Cuatro pasos hacia casa",
        "{E}m7, {A}m7, {D}m7, {G}7: la tercera de cada uno se queda o baja hacia el siguiente.",
        "Em7 | G4:q. B4:e D5:q B4; Am7 | C5:e B4 A4 G4 E4:h; Dm7 | F4:q. A4:e C5:q A4; G7 | B4:e A4 G4 F4 D4:h; Cmaj7 | E4:h. r:q",
      ],
      [
        "Los vecinos de casa",
        "{F} a un paso a la izquierda, {G} a un paso a la derecha. Volver desde {G} cuesta un paso; desde {F}, también, pero suena más suave.",
        "C | E4:q G4 C5:h; F | A4:q. C5:e F5:q C5; G | B4:e D5 G5 D5 B4:h; C | C5:h r:h",
      ],
      [
        "La vuelta entera",
        "El ciclo diatónico: del IV al vii salta el tritono para no salir de la escala. Después, todo hacia la izquierda.",
        "Cmaj7 Fmaj7 | E4:q G4 A4:q C5; Bm7b5 Em7 | D5:q F4 G4:q B4; Am7 Dm7 | C5:q E4 F4:q A4; G7 Cmaj7 | B4:q F4 E4:h",
      ],
    ),
  ],
  interchange: [
    unit(
      "El lado oscuro del círculo",
      "C pop 92",
      "En el círculo en grados, los acordes prestados de la menor paralela viven a la izquierda, en el lado oscuro: {F}m, {Bb}, {Eb} y {Ab}. Son el iv, el ♭VII, el ♭III y el ♭VI. Cuanto más a la izquierda, más sombra traen. Por eso {Bb} suena a un paso de casa pero distinto que {G}: llega desde el otro lado. Mira hacia dónde salta la flecha y sabrás de qué modo viene el préstamo antes de nombrarlo.",
      "¿Por qué {Ab} suena más oscuro que {F} en la tonalidad de {C}?",
      "Porque está tres pasos más a la izquierda en el círculo. Trae {Ab} y {Eb}, la ♭6 y la ♭3, que no están en {C} mayor.",
      "Toca {C}, {F}, {F}m y {C}. Después {C}, {Ab}, {Bb} y {C}. Di en cada cambio hacia qué lado del círculo salta la flecha.",
      [
        "El ♭VI y el ♭VII",
        "{Ab} y {Bb} vuelven a {C} desde la izquierda. Escucha {Eb} y {Ab} en la melodía.",
        "C | G4:q. E4:e C4:h; Ab | Eb4:q. C4:e Ab3:q C4; Bb | D4:e F4 Bb4 F4 D4:h; C | E4:h. r:q",
      ],
      [
        "El cuarto menor",
        "{F} y luego {F}m: misma fundamental, pero {A} baja a {Ab}. El punto no se mueve; cambia la luz.",
        "C | E4:q G4 C5:h; F | A4:q. C5:e A4:q F4; Fm | Ab4:q. C5:e Ab4:q F4; C | G4:h E4:q r",
      ],
      [
        "Tres préstamos seguidos",
        "{Eb}, {Ab} y {Bb}: tres pasos por el lado oscuro antes de volver a casa.",
        "C | C5:e G4 E4 G4 C5:h; Eb | Bb4:q. G4:e Eb4:q G4; Ab | C5:e Ab4 Eb4 C4 Eb4:h; Bb | D5:q. Bb4:e F4:q D4; C | E4:h. r:q",
      ],
    ),
  ],
};

export const circlePieces: Pieces = {
  cadences: {
    11: [
      "Cuatro pasos y casa",
      "C swing 100",
      "Dos vueltas por el círculo. Cuenta los pasos que faltan en cada cambio y respira al llegar a {C}maj7.",
      "Cmaj7 | E4:q. G4:e B4:q G4; Em7 | G4:e B4 D5 B4 G4:h; Am7 | r:e C5:e B4 A4 E4:q C5; Dm7 | F4:h. r:q; G7 | B4:q. D5:e F5:q D5; Cmaj7 | E5:e D5 B4 G4 E4:h; Fmaj7 | A4:q C5 E5:h; Bm7b5 | r:q D5:e F5 A4:q D5; Em7 | G4:e E4 B4:q G4:h; Am7 | C5:q. A4:e E4:q C4; Dm7 G7 | F4:e A4 C5:q B4:e G4 F4:q; Cmaj7 | E4:h. r:q",
    ],
  },
  interchange: {
    15: [
      "Sombras prestadas",
      "C pop 92",
      "Ocho compases que salen de {C} hacia el lado oscuro y vuelven. Escucha cada {Ab} y cada {Eb}: son las sombras.",
      "C | G4:q. E4:e C4:q E4; F | A4:e C5 F5 C5 A4:h; Fm | Ab4:q. F4:e C4:h; C | r:q E4:e G4 C5:q G4; Ab | Eb4:e C4 Ab3 C4 Eb4:h; Bb | F4:q. D4:e Bb3:q D4; Eb | G4:e Bb4 Eb5 Bb4 G4:q r; C | E4:h. r:q",
    ],
  },
};

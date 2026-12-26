import type { Pieces } from "./build";

// The pieces that close the lessons of the harmonic axis (src/units/spiral.ts), by their position.
export const spiralPieces: Pieces = {
  spiral: {
    0: [
      "Casa y vuelta",
      "C pop 84",
      "Dos vueltas al I–V–I. Escucha cómo {B} y {F} se cierran en {C} y {E} cada vez que vuelve casa.",
      "C | E4:q G4 C5 G4; C | E4:h. r:q; G7 | D4:e F4 G4 B4 D5:h; C | C5:q. G4:e E4:h; F | A4:q C5 A4 F4; G7 | B4:q. D5:e F5:q D5; G7 | B4:e G4 F4 D4 B3:h; C | C4:h. r:q",
    ],
    1: [
      "Casa, salida y tensión",
      "C ballad 76",
      "Ocho compases con las tres sensaciones. Para el audio en cualquier compás y di cómo te deja.",
      "C | E4:h G4:q E4; F | F4:q. A4:e C5:h; G7 | B4:q D5 B4 G4; C | C5:h. r:q; Am | A4:e C5 E5 C5 A4:h; F | C5:q. A4:e F4:q A4; G7 | G4:q B4 D5:h; C | E4:h. r:q",
    ],
    2: [
      "Dos apoyos",
      "C pop 92",
      "La misma escala sube sobre {C} y sobre {G}7. Fíjate en qué nota termina cada compás.",
      "C | C4:e D4 E4 F4 G4:h; C | E4:q. G4:e C5:h; G7 | G4:e A4 B4 C5 D5:h; G7 | F4:q D4 B3:h; C | C4:q E4 G4 C5; C | E4:h. r:q; G7 | D4:e F4 G4:q B4:e D5 B4:q; C | C5:h. r:q",
    ],
    3: [
      "Amén",
      "C pop 84",
      "La primera mitad cierra con {G}7; la segunda, con {F}. Compara las dos llegadas a casa.",
      "C | G4:q E4 C4 E4; F | F4:q. A4:e C5:h; G7 | B4:e D5 B4 G4 F4:h; C | E4:h. r:q; F | A4:q C5:h A4:q; F | F4:e A4 C5 A4 F4:h; C | E4:q. D4:e C4:h; C | C4:h. r:q",
    ],
    4: [
      "Familias",
      "C pop 88",
      "Cada acorde ocupa el sitio de otro de su familia. La melodía se apoya en las notas que comparten.",
      "C | E4:q G4 C5 G4; Am | A4:q. C5:e E5:h; F | C5:e A4 F4 A4 C5:h; Dm | D5:h. r:q; G7 | B4:q D5 F5 D5; Em | E5:q. B4:e G4:h; F G7 | A4:q C5 B4 D5; C | C5:h. r:q",
    ],
    5: [
      "Bajando por quintas",
      "C swing 100",
      "IV, VII, III, VI, II, V e I: cada fundamental cae una quinta. Entre {F} y {B} la quinta es disminuida.",
      "Fmaj7 | A4:q C5 E5 C5; Bm7b5 | D5:q. A4:e F4:h; Em7 | G4:e B4 D5 B4 G4:h; Am7 | C5:h. r:q; Dm7 | F4:q A4 C5 A4; G7 | B4:q. D5:e F5:h; Cmaj7 | E5:e D5 B4 G4 E4:h; Cmaj7 | E4:h. r:q",
    ],
    6: [
      "Guías y colores",
      "C swing 104",
      "Las notas largas son tensiones disponibles: novena, trecena, séptima mayor. Ninguna es la cuarta sobre {C}.",
      "Dm7 | F4:q A4 C5 E5; G7 | F5:q. E5:e D5:q B4; Cmaj7 | E5:h D5:q B4; Cmaj7 | G4:h. r:q; Dm7 | r:e F4:e A4 C5 E5:h; G7 | D5:e B4 G4 F4 A4:h; Cmaj7 | G4:q. B4:e E5:h; Cmaj7 | E5:h. r:q",
    ],
    7: [
      "Visitas",
      "C pop 92",
      "{A}7 visita el {D}m y {E}7 visita el {A}m. Sigue la nota nueva de cada dominante hasta su llegada.",
      "C | E4:q G4 C5 G4; A7 | C#5:q. A4:e G4:h; Dm | F4:e A4 D5 A4 F4:h; G7 | B4:q D5 F5 D5; C | E5:h. r:q; E7 | G#4:q. B4:e D5:h; Am | C5:e A4 E4 A4 C5:h; G7 C | B4:q D5 C5:h",
    ],
    8: [
      "Por la puerta del vi",
      "C pop 96",
      "{A}m es vi en {C} y ii en {G}. Desde ahí, {D}7 lleva a la casa nueva.",
      "C | E4:q G4 C5 G4; F | A4:q. C5:e F5:h; Am | E5:e C5 A4 C5 E5:h; D7 | F#5:q. D5:e C5:h; G | B4:h. r:q; C | C5:q E5 C5 G4; D7 | A4:e C5 D5 F#5 D5:h; G | G4:h. r:q",
    ],
    9: [
      "Un salto",
      "C pop 100",
      "Cuatro compases en {C} y cuatro en {Eb}, sin puente. Canta la nueva tónica en cuanto llegue.",
      "C | E4:q G4 C5 G4; F | A4:q. C5:e F4:h; G7 | B4:e D5 F5 D5 B4:h; C | C5:h. r:q; Eb | G4:q Bb4 Eb5 Bb4; Ab | C5:q. Eb5:e Ab4:h; Bb7 | D5:e F5 Ab4 F4 D4:h; Eb | Eb4:h. r:q",
    ],
    10: [
      "Acordes que se deslizan",
      "C fusion 92",
      "Todos los acordes son mayores y se mueven sin cambiar de forma. El color manda.",
      "C | G4:q E4 C5 G4; D | A4:q. F#4:e D5:h; Eb | Bb4:e G4 Eb5 G4 Bb4:h; F | C5:h. r:q; C | E5:q C5 G4 C5; Bb | D5:q. Bb4:e F4:h; Ab | C5:e Ab4 Eb4 Ab4 C5:h; C | C5:h. r:q",
    ],
    11: [
      "Girar sin volver",
      "A rock 96",
      "Dos acordes que se turnan sin pedir final. La frase descansa donde quiere, no donde toca.",
      "Am7 | A4:q C5 E5 C5; D | F#5:q. D5:e A4:h; Am7 | G4:e A4 C5 A4 G4:h; D | F#4:h. r:q; Am7 | E5:q D5 C5 A4; D | D5:q. F#4:e A4:h; Am7 | C5:e B4 A4 G4 E4:h; Am7 | A4:h. r:q",
    ],
    12: [
      "Otra melodía",
      "C pop 88",
      "Los acordes de siempre y una melodía nueva que empieza a contratiempo.",
      "C | r:q E4:e G4 C5:q E5; Am | E5:q. C5:e A4:h; F | F4:e A4 C5 F5 C5:h; G7 | B4:h D5:q B4; C | C5:q G4 E4 G4; Am | A4:q. E4:e C5:h; F G7 | A4:q F4 G4 B4; C | C5:h. r:q",
    ],
    13: [
      "Una nota, ocho colores",
      "C ballad 76",
      "{G} se repite y cada acorde la viste de otra manera: quinta, tercera, séptima, novena.",
      "C | G4:h E4:q G4; Em | G4:q. B4:e G4:h; Am | G4:e A4 C5 A4 G4:h; Fmaj7 | G4:h. r:q; C | G4:q C5 E5 C5; A7 | G4:q. C#5:e E5:h; Dm7 G7 | F4:q G4 B4 G4; C | G4:h. r:q",
    ],
    14: [
      "Ocho compases",
      "G pop 92",
      "Casa, viaje y vuelta en ocho compases. Escribe la tuya con el mismo plan.",
      "G | B4:q D5 G4 B4; Em | E5:q. B4:e G4:h; C | E4:e G4 C5 G4 E4:h; D7 | F#4:h. r:q; G | G4:q B4 D5 G5; C | E5:q. C5:e G4:h; D7 | A4:e C5 D5 F#5 D5:h; G | G4:h. r:q",
    ],
  },
};

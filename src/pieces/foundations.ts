import type { Pieces } from "./build";

// Level 1 and 2. Each piece only uses what its lesson has just taught.
export const foundations: Pieces = {
  layers: {
    0: [
      "Doce compases con una nota",
      "A blues 88",
      "Un blues entero solo con fundamentales. Parece poco y no lo es: si entras a tiempo y callas donde toca, la banda ya suena a banda.",
      "A7 | A3:q. A3:e r:h; D7 | D4:q. D4:e r:h; A7 | A3:q A3 r:e A3 A4:q; A7 | A4:h r; D7 | D4:q. D4:e r D4 D4:q; D7 | D4:h r; A7 | A3:q. A3:e r A3 A4:q; A7 | A4:h. r:q; E7 | E4:q E4 r:e E4 E4:q; D7 | D4:q D4 r:e D4 D4:q; A7 | A3:q. A4:e r:h; E7 | E4:q E4:e E4 r:h",
    ],
    1: [
      "Una nota con mucho que decir",
      "E funk 92",
      "La nota casi no cambia. Lo que engancha es dónde entra y dónde falta. Marca el pie en negras y deja que la mano hable entre golpe y golpe.",
      "E7 | E4:s E4 r:e r E4 r:q E4; E7 | r:e E4 E4:q r:e E4 E4:q; A7 | A3:s A3 r:e r A3 r:q A3; A7 | r:e A3 A3:q r:e A3 A4:q; E7 | E4:e. E4:s r:q E4:e E4 r:q; E7 | r:h E4:s E4 E4 E4 E4:q; B7 | B3:q. B3:e r:h; E7 | E4:h r",
    ],
    2: [
      "Dos notas y ya es canción",
      "G pop 96",
      "Fundamental y tercera, nada más. La tercera cae casi siempre en el pulso y es la que canta. Escucha cómo se ensombrece en {E}m.",
      "G | B4:q G4:q r:h; Em | G4:q. E4:e r G4 G4:q; C | E4:q C4:q E4:h; D | F#4:q. D4:e F#4:q r; G | B4:q. G4:e B4:q r; Em | r:e G4 G4:q E4:e G4 r:q; D | F#4:e F#4 D4:q F#4:h; G | G4:h. r:q",
    ],
    3: [
      "Alguien pregunta, alguien contesta",
      "A blues 84",
      "Los compases impares suben y se quedan en el aire. Los pares bajan y cierran. Toca las preguntas mirando a alguien imaginario.",
      "Am | A3:t C4:t A3:t C4:q E4:h; Am | E4:q C4:e A3 r:h; Dm | D4:t F4:t D4:t F4:q A4:h; Dm | A4:q F4:e D4 r:h; Am | r:e r:e A3:e C4:e E4:q A4:q; E7 | G#4:q E4:e B3 r:h; Am | C4:e E4 A4 C5 A4:q E4; Am | A3:h r",
    ],
    4: [
      "Tres notas que abren la puerta",
      "D pop 100",
      "Cada acorde se dibuja con sus tres notas, y nunca en el mismo orden. La quinta abre el espacio y la tercera decide el ánimo.",
      "D | D4:q F#4:e A4 D5:h; Bm | D5:q B4:e F#4 B4:h; G | G4:e B4 D5:q B4:e G4 r:q; A | A4:q. C#5:q. E5:q; D | D5:q A4:e F#4 A4:h; Bm | r:e B4:e D5:q B4:q F#4:q; A | E4:e A4 C#5:q A4:h; D | D4:h r",
    ],
    5: [
      "Pasos cortos",
      "C ballad 76",
      "En cada cambio la melodía se mueve a una nota cercana, o se queda. Busca los saltos con el dedo: hay pocos y por eso se oyen.",
      "C | E4:q G4:q G4:h; Am | A4:q G4:q E4:h; F | F4:q A4:q C5:h; G | B4:q. G4:e D4:q r; C | E4:e G4 C5:q G4:h; Am | A4:q C5:e A4 E4:h; G | D4:q. F4:e G4:q B4; C | C5:h. r:q",
    ],
    6: [
      "El hilo de plata",
      "A ballad 72",
      "Hay una nota larga en cada compás: {C}, {B}, {A}, {G#}, {A}. Ese es el hilo. Toca primero solo esas notas y después deja que las cortas cuelguen de él.",
      "Am | C5:h E4:q A4; E7 | B4:h E4:q G#4; F | A4:h C4:q F4; E7 | G#4:h. r:q; Am | A4:h C4:e E4 A4:q; Dm | A4:h F4:e D4 F4:q; E7 | G#4:q. B4:e E4:q G#4; Am | A4:h. r:q",
    ],
    7: [
      "Una, dos, tres",
      "A blues 80",
      "El coro completo del capítulo: cuatro compases con una nota, cuatro con dos y cuatro con tres. Canta cada frase antes de tocarla. Si la oyes, es tuya.",
      "A7 | A3:q. A3:e r:h; A7 | r:e A3 A3:q A4:h; D7 | D4:q. D4:e r:h; A7 | A3:q A3:e A3 r:h; D7 | F#4:q. D4:e F#4:h; D7 | r:e D4 F#4 D4 F#4:q r; A7 | C#4:q. A3:e C#4:h; A7 | r:e A3 C#4 A3 C#4:q r; E7 | G#4:e B4 G#4 E4 B3:h; D7 | F#4:e A4 F#4 D4 A3:h; A7 | C#4:e E4 A4:q E4:e C#4 r:q; A7 | A3:h r",
    ],
  },
  thirds: {
    0: [
      "Dos voces en la ventana",
      "C ballad 72",
      "Terceras cuando la frase se acerca, sextas cuando se abre. No la toques: cántala con los dedos.",
      "C | E4+G4:q D4+F4:e E4+G4:q. r:q; Am | C4+E4:q D4+F4:e C4+E4:q. r:q; F | A4+C5:q G4+B4:e F4+A4:q. r:q; G | D4+B4:h. r:q; C | E4+C5:q. D4+B4:e C4+A4:q B3+G4; F | A3+F4:h B3+G4:q C4+A4:q; G | B3+G4:q A3+F4 G3+E4:e F3+D4 r:q; C | E4:h. r:q",
    ],
    3: [
      "Conversación entre cuerdas",
      "D ballad 80",
      "Una voz habla en los graves y otra contesta en los agudos con el mismo ritmo. En los dos últimos compases se encuentran. Cambia de timbre para cada una.",
      "D | D3+F#3:e D3+F#3 F#3+A3:q r:h; D | r:h D4+F#4:e D4+F#4 F#4+A4:q; G | G3+B3:e G3+B3 B3+D4:q r:h; G | r:h G4+B4:e G4+B4 F#4+A4:q; A7 | E3+G3:q. C#3+E3:e r:h; A7 | r:h E4+G4:q. C#4+E4:e; G | B3+D4:q A3+C#4:e G3+B3 G4+B4:q E4+G4; D | D4+F#4:h. r:q",
    ],
    8: [
      "Himno para dos guitarras",
      "G pop 88",
      "Un arreglo terminado, para que veas hasta dónde se llega con dos voces. La segunda mitad repite la melodía y cambia la compañera: antes terceras, ahora sextas.",
      "G | G4+B4:q. F#4+A4:e G4+B4:q B4+D5; D | A4:q F#4+A4:e E4+G4 D4+F#4:h; Em | G4+B4:q. A4+C5:e G4+B4:q E4+G4; C | E4+G4:h. r:q; G | D4+B4:q. C4+A4:e D4+B4:q F#4+D5; D | A4:q C4+A4:e B3+G4 A3+F#4:h; C D7 | E4+C5:q D4+B4 C4+A4 A3+F#4; G | B3+G4:h. r:q",
    ],
  },
  triads: {
    0: [
      "Luz, sombra y una puerta",
      "C pop 80",
      "El acorde aumentado empuja hacia {F} y el menor prestado devuelve a casa. Son formas que ya tienes: en cada cambio basta con mover uno o dos dedos.",
      "C | C4+E4+G4:h C4+E4+G4:e C4+E4+G4:q.; Caug | C4+E4+G#4:h C4+E4+G#4:e C4+E4+G#4:q.; F | C4+F4+A4:q. F4:e A4:q C5; Fm | C4+F4+Ab4:h Ab4:q F4; C | C4+E4+G4:e E4:q. G4:h; Bdim | B3+D4+F4:q. D4:e F4:q D4; G | B3+D4+G4:h D4:q B3; C | C4+E4+G4:h. r:q",
    ],
    3: [
      "Lo que canta arriba",
      "G ballad 76",
      "El acorde suena en el primer pulso y su nota más aguda empieza la melodía. Si la oyes antes de tocarla, la frase sale sola.",
      "G | G3+B3+D4:q D4:e E4 D4:q B3; Em | G3+B3+E4:q E4:e F#4 G4:h; C | C4+E4+G4:q G4:e A4 G4:q E4; D | A3+D4+F#4:h. r:q; G | D4+G4+B4:q B4:e C5 B4:q G4; Em | B3+E4+G4:q. F#4:e E4:h; D | A3+D4+F#4:q F#4:e G4 F#4 E4 D4:q; G | B3+D4+G4:h. r:q",
    ],
    8: [
      "Canción a tres voces",
      "D ballad 76",
      "Un arreglo completo: la melodía arriba, el acorde solo donde hace falta y un respiro al final de cada frase. Úsalo de modelo para la canción que tú elijas.",
      "D | A3+D4+F#4:q G4:q A4:h; A | A3+C#4+E4:q F#4:q E4:h; Bm | B3+D4+F#4:q A4:q B4:h; G | B3+D4+G4:h. r:q; D | D4+F#4+A4:q. B4:e A4:q F#4; G | B3+D4+G4:q. A4:e B4:q G4; A | C#4+E4+A4:q. G4:e F#4:q E4; D | A3+D4+F#4:h. r:q",
    ],
  },
  sevenths: {
    2: [
      "Entrar por la ventana",
      "F swing 112",
      "Cada acorde se abre por su tercera en lugar de por la fundamental. La línea suena a melodía y no a ejercicio porque nunca vuelve al mismo sitio.",
      "Gm7 | Bb3:e D4:q F4:e A4:q G4:q; C7 | E4:e G4:q Bb4:e D5:q C5:q; Fmaj7 | r:e A4:e G4:q E4:h; Fmaj7 | r:e A3:q C4:e E4:q G4:q; Bbmaj7 | D4:e F4 A4 C5 Bb4:q F4; Gm7 | Bb4:q. A4:e G4:e F4 D4:q; C7 | E4:e G4 Bb4 G4 E4:q D4; Fmaj7 | A4:h. r:q",
    ],
    3: [
      "Un dedo mueve la casa",
      "D ballad 72",
      "{D}maj7, {D}7, {G}maj7 y {G}m6: en cada cambio importa una sola nota. Síguela: {C#}, {C}, {B}, {Bb}, {A}.",
      "Dmaj7 | C#5:h A4:e F#4 A4:q; D7 | C5:h A4:e F#4 A4:q; Gmaj7 | B4:h D5:e B4 F#4:q; Gm6 | Bb4:h G4:e E4 D4:q; Dmaj7 | A4:e F#4:q. C#5:h; B7 | A4:e F#4:q. D#4:h; Em7 A7 | G4:q. E4:e C#4:e E4 G4:q; Dmaj7 | F#4:h. r:q",
    ],
    4: [
      "La escalera abierta",
      "G ballad 72",
      "Acordes en drop 2 y, entre uno y otro, un respiro de melodía. La voz de arriba canta y las otras tres la acompañan sin empujar.",
      "Gmaj7 | D3+G3+B3+F#4:h G4:e A4:q.; Em7 | D3+G3+B3+E4:h F#4:e G4:q.; Am7 | E3+A3+C4+G4:h F#4:e E4:q.; D7 | D3+A3+C4+F#4:h r; Bm7 | F#3+B3+D4+A4:h B4:q A4:q; Em7 | B3+E4+G4+D5:h B4:q G4:q; Am7 D7 | E3+A3+C4+G4:h D3+A3+C4+F#4; Gmaj7 | D3+G3+B3+F#4:h. r:q",
    ],
    5: [
      "La sensible y sus vecinos",
      "A latin 100",
      "{G#} aparece solo cuando la música se acerca a {A}m. Haz que se note: un poco más larga, un poco más fuerte, y cae.",
      "Am | r:e A4:e C5:e A4:q. E4:q; Dm7 | F4:e A4:e C5:e A4:q. D4:q; E7 | G#4:q. B4:q. D5:q; AmMaj7 | C5:q. B4:q. G#4:q; Dm7 | r:e D4 F4 A4 C5:q A4; G#dim7 | r:e B4:e G#4:e F4:e D4:q F4:q; E7b9 | E4:e F4 G#4 B4 G#4:q E4; Am | A4:h. r:q",
    ],
  },
  navigation: {
    3: [
      "Todo cabe en el centro",
      "G pop 96",
      "Las tres cuerdas centrales bastan para acompañar y contestar. Los golpes cortos llevan el ritmo y la voz de arriba dibuja la melodía.",
      "G | G3+B3+D4:e G3+B3+D4 r G3+B3+D4 r:q G3+B3+D4; C | G3+C4+E4:q. G3+C4+E4:e r:h; Am | A3+C4+E4:e A3+C4+E4 r:q E4:e D4 C4:q; D | A3+D4+F#4:h r; Em | G3+B3+E4:q. G3+B3+E4:e r E4 D4 B3; C | G3+C4+E4:q C4:e D4 E4:h; D | A3+D4+F#4:e A3+D4+F#4 r:q F#4:e E4 D4:q; G | G3+B3+D4:h. r:q",
    ],
    4: [
      "Motor en las graves",
      "E rock 112",
      "Tríadas en las cuerdas gruesas, cortas y con aire. Apaga con la palma en cuanto suena el golpe: el silencio pesa tanto como el acorde.",
      "Em | E3+G3+B3:s E3+G3+B3:s r:e E3+G3+B3:q r:h; G | D3+G3+B3:s D3+G3+B3:s r:e D3+G3+B3:q r:h; A | E3+A3+C#4:e E3+A3+C#4 r E3+A3+C#4 C#4:q A3; C | E3+G3+C4:h r; Em | E3+G3+B3:e E3+G3+B3 r E3+G3+B3 B3:e A3 G3:q; G | D3+G3+B3:e D3+G3+B3:e r:e D3+G3+B3:q. r:q; D | D3+F#3+A3:q. D3+F#3+A3:e A3:e F#3 D3:q; Em | E3+G3+B3:h r",
    ],
    5: [
      "El mismo paisaje desde cuatro ventanas",
      "C pop 88",
      "El arpegio sube por un grupo de cuerdas y baja por otro. No pienses en cajas: piensa en un solo acorde que vas mirando desde distintos sitios.",
      "C | C3:q E3:e G3:e C4:q E4:q; Am | A4:q E4:e C4:e A3:q E3:q; F | F3:q A3:e C4:e F4:q A4:q; G | B4:e G4 D4 B3 G3:q r; C | G3:e C4:e E4:q G4:q C5:q; Am | C5:q. A4:e E4:q C4; G | D4:e G4 B4 D5 B4:q G4; C | C5:h. r:q",
    ],
    6: [
      "Aire entre las voces",
      "D ballad 69",
      "Tríadas abiertas de una en una, como un arpa. Deja que las tres notas sigan sonando juntas antes de pasar al siguiente acorde.",
      "D | D3:e A3 F#4:h.; A | C#3:e A3 E4:h.; Bm | B2:e F#3 D4:q. E4:e F#4:q; G | G2:e D3 B3:h.; D | F#3:e D4 A4:h.; G | G3:e D4 B4:q. A4:e G4:q; A | A3:e E4 C#5:q. B4:e A4:q; D | D3+A3+F#4:h. r:q",
    ],
    7: [
      "Tres cantantes",
      "G ballad 72",
      "Bajo, voz interior y melodía: cada una tiene su camino. Toca la pieza tres veces y canta una voz distinta en cada vuelta.",
      "G | G2+D3+B3:q C4:e D4:q. r:q; D | F#2+D3+A3:q r:e B3 A3:h; Em | E2+B2+G3:q A3:e B3:q. r:q; C | C3+G3+E4:h. r:q; G | B2+G3+D4:e E4:q. D4:h; C | C3+G3+E4:q F#4 G4:h; D | D3+A3+F#4:q. E4:e D4:q F#4; G | G3+D4+B4:h. r:q",
    ],
    8: [
      "Puentes sobre el mismo río",
      "A fusion 92",
      "Dos formas vecinas y una nota que las une. Cuando la mano cambia de sitio, la frase no lo cuenta.",
      "Am | A3:s C4:s E4:e A4:q E4:h; Am | C4:s E4:s A4:e C5:q A4:h; F | C5:q. A4:e F4:q C4; G | D4:s G4:s B4:e D5:q B4:h; Am | r:e E5:e C5:q A4:h; F | A4:e F4:e C4:e F4:q. A4:q; G | B4:e G4 D4 G4 B4:q D5; Am | C5:h. r:q",
    ],
    9: [
      "La menor y su luz",
      "E ballad 80",
      "{E}m y {G} comparten dos notas. La frase duda entre las dos casas y al final elige la menor. Cambia el último compás por {G} y contarás otra historia.",
      "Em | E4+G4+B4:q A4:e G4:q. r:q; G | D4+G4+B4:q C5:e B4:q. r:q; C | E4+G4+C5:q B4:e A4:q. r:q; D | D4+F#4+A4:h r; Em | G4+B4+E5:q D5:q B4:h; G | G4+B4+D5:q. B4:e G4:q D4; Am D | E4+A4+C5:h F#4+A4+D5:q C5; Em | E4+G4+B4:h. r:q",
    ],
  },
};

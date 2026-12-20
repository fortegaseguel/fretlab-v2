import type { Pieces } from "./build";

// Pentatonics, phrasing, development and chromatic notes.
export const language: Pieces = {
  pent: {
    4: [
      "Cuatro puertas, una llave",
      "A rock 92",
      "Siempre la misma pentatónica. En cada acorde descansa en otra nota: {A}, {C}, {D} y {E}. Las largas son las que cuentan.",
      "Am | r:s E4:s G4:e E4:q A4:h/v; F | A4:s G4:s A4:e/h D5:q C5:h/v; Dm | r:s C5:s A4:e C5:q D5:h/v; Em | D5:s C5:s A4:e G4:q E4:h; Am | A4:q. C5:e E5:q D5; F | C5:e A4:e G4:q A4:q C5:q; G | D5:q. C5:e A4:q G4; Am | A4:h./v r:q",
    ],
    5: [
      "Tres contra dos",
      "A funk 96",
      "Grupos de tres corcheas que se van corriendo sobre el pulso. No acentúes el compás: acentúa la primera nota de cada grupo y vuelve a encontrarte con la banda en el cuarto.",
      "Am7 | A4:e G4 E4 A4 G4 E4 A4 G4; Am7 | E4:e A4 G4 E4 D4:q r; D7 | D5:e C5 A4 D5 C5 A4 D5 C5; D7 | A4:q r:e C5 D5:h; Am7 | E5:e D5 C5 E5 D5 C5 E5 D5; Am7 | C5:e A4 G4:q r:h; E7 | B4:e D5 B4 G#4:q. r:q; Am7 | A4:h r",
    ],
    6: [
      "La nota del lamento",
      "A blues 76",
      "{Eb} está de paso entre {D} y {E}. Al principio avisa, a mitad del blues se queda un poco más y al final se va. No la regales.",
      "A7 | r:e C4 D4 Eb4 E4:h; A7 | G4:e E4 Eb4 D4 C4:q A3; D7 | r:e A4 C5 D5 A4:h; A7 | E4:q. G4:e A4:h; D7 | D5:e C5 A4 G4 F#4:h; D7 | r:e D4 Eb4 E4 A4:q G4; A7 | E5:q. D5:e Eb5 D5 C5:q; A7 | A4:h r; E7 | B4:q. D5:e B4:h; D7 | A4:q. C5:e A4:h; A7 | G4:e E4 Eb4 D4 C4 A3 r:q; E7 | E4:h. r:q",
    ],
    7: [
      "Dulce y áspero",
      "G blues 84",
      "Pentatónica mayor para sonreír y menor para quejarse. La costura es {Bb}–{B}: la oirás en los compases 2 y 7. Sonríe en el acorde de {G}, quéjate en el de {C}.",
      "G7 | D4:t E4:t G4:t A4:q B4:h; G7 | Bb4:t B4:t/h D5:t B4:q G4:h; C7 | r:t Bb4:t C5:t Bb4:q G4:h; G7 | D5:q. B4:e G4:q r; C7 | C5:t Bb4:t G4:t F4:q E4:h; C7 | r:e G4 Bb4 C5 D5:q Bb4; G7 | Bb4:e B4:e/h G4:q E4:e D4:q.; E7 | G#4:e B4:e D5:h r:q; D7 | A4:e B4 D5 E5 D5:q A4; C7 | G4:e F4:e E4:q G4:e Bb4:q.; G7 | B4:q. D5:e B4 A4 G4:q; D7 | D4:h r",
    ],
    8: [
      "A saltos por la escalera",
      "E fusion 96",
      "La pentatónica de siempre saltándose una nota cada vez. {F#} se suma cuando la piden {D}7 y {B}m7. Los silencios dan tiempo a disfrutar los saltos.",
      "Em7 | E4:e A4 G4 B4 A4:q D5; Em7 | r:t B4:t D5:t A4:q B4:h; Cmaj7 | G4:t B4:t A4:t D5:q B4:h; D7 | A4:q. D5:e F#4:q r; Em7 | E5:e B4 D5 A4 B4 G4 A4:q; Am7 | G4:s C5:s A4:e D5:q C5:h; Bm7 | B4:q. F#4:e A4:q D4; Em7 | E4:h r",
    ],
    9: [
      "Tres por cuerda y a volar",
      "A rock 100",
      "Ligados de tres notas que cruzan el mástil en diagonal. Solo se pulsa la primera de cada cuerda. Tócala lenta hasta que suene líquida.",
      "Am | A3:t C4/h D4/h E4:t G4/h A4/h C5:h/v; Am | r:h C5:t A4/p G4/p E4:q; F | A4:t C5/h D5/h C5:q A4:h; G | D5:t C5/p A4/p G4:q r:h; Am | E4:t G4/h A4/h C5:t D5/h E5/h E5:h/v; F | C5:q. A4:e F4:h; G | G4:t A4/h C5/h D5:h r:q; Am | A4:h./v r:q",
    ],
  },
  phrasing: {
    0: [
      "Rodeando la casa",
      "C swing 108",
      "Cada acorde tiene una nota elegida y la frase la rodea antes de tocarla. Canta las llegadas: {E}, {C#}, {F}, {B}. Las vecinas solo señalan el camino.",
      "Cmaj7 | r:e F4 D#4 E4 G4:h; A7 | r:e D5 C5 C#5 A4:h; Dm7 | r:e G4 E4 F4 A4 C5 A4:q; G7 | r:e C5 A#4 B4 G4:h; Cmaj7 | E5:q. B4:e G4:h; A7 | r:e D4 C4 C#4 E4 G4 A4:q; Dm7 G7 | F4:q A4:e F4 G4 A4 A#4 B4; Cmaj7 | C5:h. r:q",
    ],
    2: [
      "Te lo pregunto otra vez",
      "F ballad 76",
      "Dos preguntas y dos respuestas. La primera contestación evita el tema; la segunda llega por fin a {F}. Deja un silencio entre una y otra, como en una charla.",
      "Fmaj7 | A4:q. G4:e A4 C5 r:q; Dm7 | r:q. D4:e F4:e A4:e G4:q; Gm7 | Bb4:q. A4:e Bb4 D5 r:q; C7 | r:q. C5:e Bb4:e G4:e E4:q; Fmaj7 | A4:q. G4:e A4 C5 r:q; D7 | F#4:e A4:q. C5:h; Gm7 C7 | Bb4:q. A4:e G4 E4:q.; Fmaj7 | F4:h r",
    ],
    3: [
      "Lo que no suena",
      "A blues 72",
      "Hay más silencio que notas, y eso es la pieza. Cuenta los huecos como si los tocaras. La banda seguirá hablando por ti.",
      "Am7 | r:e E4 A4:q r:h; Am7 | r:w; D7 | r:e A4 C5 A4 F#4:q r; D7 | r:h r:e D4 F#4:q; Am7 | A4:q. G4:e E4:q r; Am7 | r:w; E7 | r:q G#4:e B4 D5:h; Am7 | C5:q A4 r:h",
    ],
    4: [
      "Una célula y medio mundo",
      "D funk 96",
      "Corta, corta, larga. Con ese ritmo se escribe toda la pieza y nunca dice dos veces lo mismo. Cambia las notas cuando quieras; el ritmo, no.",
      "Dm7 | D4:e F4 A4:q r:h; Dm7 | C5:e A4 G4:q r:h; G7 | B4:e D5 B4:q r:e G4 F4:q; Dm7 | A4:e G4 F4:q D4 r; Bbmaj7 | D5:e F4 A4:q r:h; Gm7 | Bb4:e A4 G4:q D4:e F4 G4:q; A7 | C#5:e E5 C#5:q A4:e G4 E4:q; Dm7 | D4:h r",
    ],
    5: [
      "Subir la colina",
      "F ballad 72",
      "Un solo dibujo de ocho compases: sube hasta {E} aguda en el sexto y baja despacio. Sigue la curva con el cuerpo y reserva fuerza para la cima.",
      "Fmaj7 | C4:h F4:e A4:q.; Dm7 | F4:h A4:e C5:q.; Gm7 | Bb4:q A4:e G4 D4:h; C7 | E4:h G4:e Bb4:q.; Am7 | C5:q. B4:e C5:q D5; Dm7 | E5:h/v D5:e C5 A4:q; Gm7 C7 | Bb4:q. G4:e G4 F4 E4:q; Fmaj7 | F4:h. r:q",
    ],
    6: [
      "Sin mirar la raya",
      "G swing 112",
      "Las frases empiezan antes del compás y terminan después. La barra es del papel. Si te pierdes, marca con el pie el primer pulso y sigue cantando.",
      "Gmaj7 | r:q r:e D4 G4:e B4 D5:q; Em7 | B4:q. G4:e r:q E4:e G4; Am7 | C5:h r:e B4 C5 E5; D7 | D5:q. C5:e A4:q r:e F#4; Bm7 | A4:e B4 D5:h r:e F#4; Em7 | G4:e B4 D5 B4 G4:q r:e E4; Am7 D7 | A4:e C5 E5 D5 C5 A4 F#4:q; Gmaj7 | G4:h r",
    ],
    7: [
      "La misma frase, otra voz",
      "E blues 76",
      "Una melodía sencilla que cambia de acento: ligada, deslizada, apagada, con vibrato. Las notas son casi las mismas. Quien habla eres tú.",
      "Em7 | E4:e G4/h A4:q B4:h/v; Em7 | E4:e G4/s A4:q B4:e A4/p G4:q; A7 | A4:e/m A4/m C#5:q E5:h/v; A7 | E5:e D5/p C#5:q A4 r; Em7 | D5:q/b2 B4:e A4 B4:h/v; C | G4:e/m C5/m E5:q D5/s C5; B7 | B4:e A4/p F#4:q D#4:h; Em7 | E4:h/v r",
    ],
    8: [
      "Dos veces igual y una distinta",
      "A rock 96",
      "La primera vez presentas, la segunda confirmas y la tercera sorprendes. Espera la sorpresa con cara de no saber nada.",
      "Am | A4:e C5 A4:q E4:q. G4:e; Am | A4:e C5 A4:q E4:h; F | A4:e C5 A4:q C5 r; G | B4:q r D5 r; Am | C5:e E5 C5:q A4:q. B4:e; Am | C5:e E5 C5:q A4:h; F | C5:e A4 F4:q A4:e G4 F4:q; E7 | E4:q G#4:e B4 E5:h/v; Am | A4:h. r:q",
    ],
    9: [
      "La cima se gana",
      "E rock 88",
      "Empieza abajo y con pocas notas. Primero sube el registro, después se llenan los compases y solo entonces llega {E} aguda. Lo que viene detrás es aire.",
      "Em | r:q E4 G4:h; C | E4:q. G4:e C5:h; G | B4:q. D5:e B4:h; D | A4:e F#4 A4 D5 A4:h; Em | B4:e G4 B4 D5 B4 G4 B4 D5; C | C5:s G4 E4 G4 C5 G4 E4 G4 C5:e E5 C5:q; D | D5:e C5 A4 F#4 A4 C5 D5 F#4; Em | E5:h./v r:q; Em | r:h B4:e G4 E4:q",
    ],
  },
  development: {
    3: [
      "El mismo gesto, dos pisos más arriba",
      "C pop 96",
      "Una idea corta viaja por los acordes sin perder la forma. En el cuarto compás descansa y en el séptimo se abre para volver a casa.",
      "C | E4:e G4:e E4:q D4:q C4:q; Dm | F4:e A4:e F4:q E4:q D4:q; Em | G4:e B4:e G4:q F#4:q E4:q; F | A4:q. G4:e F4:q r; G | B4:e D5:e B4:q A4:q G4:q; Am | C5:e E5:e C5:q B4:q A4:q; F G | A4:h B4:q G4; C | C5:h r",
    ],
    4: [
      "La pregunta del revés",
      "D fusion 92",
      "Cada respuesta es la pregunta con el dibujo girado. No hace falta que nadie se dé cuenta: basta con que suene a la misma persona.",
      "Dm7 | D4:q. F4:e A4:q G4; Dm7 | C5:q. A4:e F4:q G4; G7 | r:e G4 B4 D5 B4:q. A4:e; G7 | r:e D5 B4 G4 A4:q. B4:e; Bbmaj7 | F4:q. A4:e D5:q C5; Gm7 | Bb4:e D5 Bb4 G4 D4:h; A7 | E4:q. G4:e C#5:q Bb4; Dm7 | A4:h r",
    ],
    5: [
      "El tema vuelve despacio",
      "G ballad 80",
      "El motivo del primer compás se acelera a la mitad y regresa al final en notas largas. Es una despedida que todo el mundo entiende.",
      "G | D4:e G4 A4 B4 A4:h; Em | B4:e G4 E4 G4 B4:h; C | E4:s G4 A4 B4 C5:q B4:e A4 G4:q; D | A4:e F#4 D4 F#4 A4:q r; G | D5:e B4 A4 G4 B4:h; C | C5:s B4 A4 G4 E4:q G4:e A4 C5:q; G D | D4:q G4 A4:h; G | B4:h. r:q",
    ],
    6: [
      "Cadena de favores",
      "F swing 112",
      "El dibujo 1–2–3–5 pasa de acorde en acorde, pero cada dos compases se toma un descanso. Así suena a frase y no a ejercicio.",
      "Fmaj7 | F4:e G4:e A4:q C5:e A4:q.; Dm7 | D4:e E4 F4 A4 r:q C5; Gm7 | G4:e A4:e Bb4:q D5:e Bb4:q.; C7 | C5:q. Bb4:e G4:q r; Am7 | r:e A4:e B4:e C5:e E5:q C5:q; D7 | D5:e C5 A4 F#4 A4:q r; Gm7 C7 | G4:e A4 Bb4 D5 C5 Bb4 G4 E4; Fmaj7 | F4:h. r:q",
    ],
    7: [
      "La nota que no se mueve",
      "A rock 104",
      "{A} late debajo de todo mientras la otra voz baja, sube y vuelve. Tócala sin acento, como una respiración.",
      "Am | E4:e A3 D4 A3 C4 A3 E4:q; Am | r:e A3 E4 A3 G4 A3 E4:q; F | F4:e A3 E4 A3 C4:h; G | D4:e A3 B3 A3 D4:q r; Am | A4:e A3 G4 A3 E4 A3 A4:q; Dm | F4:e A3 E4 A3 D4 A3 F4:q; E7 | B3:e A3 D4 A3 G#4:q E4; Am | A3:h r",
    ],
    8: [
      "El reloj torcido",
      "D fusion 96",
      "Cada tres corcheas hay un acento y el compás sigue en cuatro. Déjate llevar por la mano y confía en que el pie sabe dónde está el suelo.",
      "Dm7 | A4:q. F4 D4:q; Dm7 | r:e A4 F4:q. D4:q.; G7 | B4:e G4 F4 B4 G4 F4 B4:q; G7 | D5:q. B4 G4:q; Bbmaj7 | A4:e F4 D4 A4 F4 D4 A4:q; A7 | G4:e E4 C#4 G4 E4 C#4 E4:q; Dm7 | D4:q. A4 F4:q; Dm7 | D4:h r",
    ],
    9: [
      "Un tema de viaje",
      "C latin 100",
      "La primera frase reaparece tres veces con las notas que le pide cada acorde. El ritmo es su pasaporte.",
      "Cmaj7 | G4:q. E4:e G4:q B4; Am7 | G4:q. E4:e C4:q r; Dm7 | A4:q. F4:e A4:q C5; G7 | B4:q. G4:e F4:q r; Em7 | B4:q. G4:e B4:q D5; A7 | C#5:q. A4:e G4:q r; Dm7 G7 | F4:q A4 B4:e G4 F4:q; Cmaj7 | E4:h. r:q",
    ],
  },
  chromatic: {
    0: [
      "Un semitono de más",
      "C pop 84",
      "En cada compás hay una sola nota de fuera, y siempre va camino de otra. Si la oyes como un error, es que se ha quedado demasiado.",
      "C | C4:q D4:e D#4 E4:h; Am | A4:q. G#4:e A4:q E4; F | F4:q G4:e G#4 A4:h; G | B4:q A#4:e B4 D5:q r; C | E5:e D5 C5 B4 Bb4 A4 G4:q; F | A4:e G4 Gb4 F4 C5:h; G | D4:q E4:e F4 F#4 G4:q.; C | E4:q D#4:e E4 C4:q r",
    ],
    1: [
      "Imanes",
      "A swing 104",
      "Cada nota importante llega desde el semitono de abajo. La floja y la fuerte: díselo a la mano y tendrás swing casi gratis.",
      "Am7 | r:e G#3 A3:q r:e B3 C4:q; D7 | r:e F4 F#4 A4 C5:h; Gmaj7 | r:e A#4 B4:q r:e F#4 G4:q; Gmaj7 | D5:e B4 A4 F#4 G4:q r; Bm7b5 | r:e C#4 D4 F4 A4:h; E7 | r:e G4 G#4 B4 D5:h; Am7 | r:e D#5 E5 C5 A4:q E4; Am7 | r:e G#4 A4:q r:h",
    ],
    2: [
      "Carrerilla",
      "F swing 108",
      "Dos semitonos seguidos y la llegada en el pulso fuerte. La frase coge impulso antes de la barra y aterriza al otro lado.",
      "Fmaj7 | A4:q C5 A4:e F4 G4 G#4; Dm7 | A4:q. F4:e D4:h; Gm7 | Bb4:q D5 Bb4:e C5 D5 D#5; C7 | E5:q. C5:e G4:q r; Fmaj7 | C5:q B4:e Bb4 A4:h; Bb | D5:e Bb4 F4:q C5:e C#5 D5:q; Gm7 C7 | Bb4:q. A4:e G4:q D#4:e E4; Fmaj7 | F4:h. r:q",
    ],
    3: [
      "Por arriba y por abajo",
      "Bb swing 112",
      "La nota de llegada está rodeada antes de sonar. Toca las vecinas casi en secreto y deja que la llegada ocupe todo el sitio.",
      "Cm7 | r:e F4 D4 Eb4 G4:h; F7 | r:e Bb4 G#4 A4 C5:h; Bbmaj7 | r:e Eb4 C#4 D4 F4 A4 Bb4:q; G7 | r:e C5 A#4 B4 G4:h; Cm7 | Eb5:q. D5:e C5 Bb4 G4:q; F7 | r:e Bb4 G#4 A4 F4 Eb4 C4 C#4; Bbmaj7 | D4:q. F4:e Bb4:h; Bbmaj7 | r:h D4",
    ],
    4: [
      "Ocho notas que cuadran",
      "G swing 116",
      "Una nota añadida hace que las del acorde caigan solas en el pulso. Comprueba con el pie que no tienes que empujar nada.",
      "Dm7 | D5:e C5 B4 A4 F4:h; G7 | G4:e F#4 F4 E4 D4:q B3; Cmaj7 | C4:e E4 G4 B4 A4:q G4; Cmaj7 | E4:h. r:q; Dm7 | F4:e A4 C5 E5 D5:q A4; G7 | D5:e C5 B4 A4 G4 F#4 F4 D4; Cmaj7 | E4:q. G4:e C5:h; Cmaj7 | B4:e G4 E4:q r:h",
    ],
    5: [
      "El bajo sube la escalera",
      "C pop 88",
      "{C}, {C#}, {D}, {D#}, {E}: el disminuido pone el peldaño que faltaba. Toca la melodía tranquila y deja que el acorde haga la fuerza.",
      "C | C4+E4+G4:q. E4:q. G4:q; C#dim7 | C#4+E4+Bb4:q r:e G4 Bb4:h; Dm7 | D4+F4+A4:q. C5:q. A4:q; D#dim7 | D#4+F#4+C5:q A4:e F#4:e A4:q C5:q; Em7 | E4+G4+B4:h D5:q B4; A7 | A3+G4+C#5:q r:e B4 A4 G4 E4:q; Dm7 G7 | A3+D4+F4:q A4 B3+F4+G4:q D4; C | C4+E4+G4:h. r:q",
    ],
    6: [
      "Bajar sin prisa",
      "G ballad 76",
      "Aquí el disminuido no empuja: baja o adorna. {B}m7, {Bb}°7, {A}m7, y el aire sale solo. Canta el bajo mientras tocas arriba.",
      "Gmaj7 | B4:e D5:q. F#4:h; Bm7 | A4:e F#4:q. D4:h; Bbdim7 | G4:e E4:q. C#4:h; Am7 | E4:e G4:q. C5:h; D7 | A4:q C5:e F#4:e A4:q D5:q; Gmaj7 | B4:q G4:e F#4 D4:h; Gdim7 | E4:h C#4:q Bb3:q; Gmaj7 | B3:h. r:q",
    ],
    7: [
      "Una llave para dos puertas",
      "C latin 104",
      "El mismo disminuido te lleva a {C}m y después a {Eb}. La forma no cambia; cambia la puerta que abres al final.",
      "G7b9 | B3:e D4:e F4:e Ab4:q. B4:q; Cm | r:e C5:e G4:q Eb4:h; G7b9 | D5:e B4 Ab4 F4 D4:q B3; Cm | C4:h r; Bb7b9 | B4:e Ab4:e F4:e D4:q. F4:q; Eb | r:e G4:e Bb4:q Eb5:h; D7b9 | C5:e A4 F#4 Eb4 F#4:q A4; G7b9 | Ab4:e F4 D4 B3 D4:q F4; Cm | Eb4:h. r:q",
    ],
    8: [
      "La vela que se consume",
      "A ballad 72",
      "El acorde casi no se mueve y una voz baja: {A}, {G#}, {G}, {F#}. Después vuelve a {A}, roza {G#} y descansa. Tócala como quien cuenta un secreto.",
      "Am | A3+C4+E4:h A4:e E4:q.; AmMaj7 | G#3+C4+E4:h B4:e E4:q.; Am7 | G3+C4+E4:q. A4:e B4:e C5:e B4:q; Am6 | F#3+C4+E4:h A4:e E4:q.; F | A3+C4+F4:q. E4:e F4:q A4; Dm | A3+D4+F4:q E4 D4:h; E7 | G#3+D4+E4:q. F4:e E4:q B3; Am | A3+C4+E4:h. r:q",
    ],
    9: [
      "Puertas correderas",
      "E funk 96",
      "El acorde llega deslizando desde un traste más abajo. Golpes cortos, mano floja y mucha paciencia con los huecos.",
      "E7 | D4+G#4+B4:s r D4+G#4+B4:e r:q C#4+G4+A#4:e D4+G#4+B4 r:q; E7 | r:e D4+G#4+B4 r D4+G#4+B4:e B4:e D5 E5:q; A7 | E4+G4+C#5:s r E4+G4+C#5:e r:q D#4+F#4+C5:e E4+G4+C#5 r:q; A7 | r:e E4+G4+C#5 r E4+G4+C#5:e E4 G4 A4:q; E7 | D4+G#4+B4:s r D4+G#4+B4:e r:q C#4+G4+A#4:e D4+G#4+B4 r:q; B7 | D#4+A4+B4:e r D#4+A4+B4 r F#4 A4 B4:q; A7 | E4+G4+C#5:e r E4+G4+C#5 r G4 E4 C#4:q; E7 | D4+G#4+B4:h r",
    ],
    10: [
      "El pulgar cuenta la historia",
      "A blues 80",
      "Debajo baja un bajo de traste en traste y arriba la melodía casi no se entera. Dale al pulgar el papel principal.",
      "Am | A3:q E4:e A4 C5:h; E7 | G#3:q E4:e B4 D5:q. B4:e; Am7 | G3:q E4:e A4 C5:h; D7 | F#3:q r:e A4 C5 A4 F#4:q; F | F3:q C4:e F4 A4:q r; E7 | E3:e B3 D4 E4 G#4:h; Am | A3:q C4:e E4 A4:q E4; Am | A3+C4+E4:h. r:q",
    ],
  },
};

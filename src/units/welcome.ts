import { unit, write } from "./build";
import type { Example } from "../guided-material";

// Chapter 0: how FretLab teaches. Every lesson plays something; the panels beside it (src/components/
// Welcome.tsx) show the map of relations, the idea that grows, the four phases and the course map.
export const welcomeUnits = [
  unit(
    "Qué es FretLab: entender en vez de memorizar",
    "C pop 88",
    "Puedes aprender cien digitaciones y seguir sin saber qué tocar. En FretLab cada cosa nueva se explica con algo que ya tienes: una nota por su distancia a otra, un acorde por las notas que lo forman, una escala por el acorde que la pide. Así, cuando olvides una forma, podrás reconstruirla. La guitarra es el sitio donde lo compruebas: lo que entiendes lo tocas, y lo que tocas lo oyes. El objetivo es que puedas tocar canciones, improvisar, componer y decidir por tu cuenta.",
    "¿Qué cambia entre la primera frase y la segunda?",
    "La forma es la misma, pero empieza en otro sitio y suena en otra tonalidad. Si sabes qué relación hay entre sus notas, no necesitas aprenderla dos veces.",
    "Toca la primera frase. Después busca la segunda moviendo la mano sin mirar la tablatura, solo contando trastes.",
    [
      "Una frase que vuelve a casa",
      "Cinco notas que salen de {C} y vuelven. Escucha dónde se siente el final.",
      "C | E4:q G4 A4 G4; F | A4:q C5 A4 F4; G | D4:q F4 E4 D4; C | C4:h. r:q",
    ],
    [
      "La misma frase, cinco trastes más arriba",
      "Las mismas distancias desde {G}. No es una frase nueva: es la anterior trasladada.",
      "G | B4:q D5 E5 D5; C | E5:q G5 E5 C5; D | A4:q C5 B4 A4; G | G4:h. r:q",
    ],
    [
      "La misma frase, otro ritmo",
      "Las notas de la primera frase con huecos y acentos nuevos. La relación entre ellas no cambia.",
      "C | E4:e G4 r:e A4:e G4:q r:q; F | A4:e C5 A4:q F4:h; G | D4:q. F4:e E4:q D4; C | C4:w",
    ],
  ),
  unit(
    "La música como sistema de relaciones",
    "C pop 84",
    "Una nota sola es un punto. Dos notas ya forman un intervalo: una distancia que se oye. Si apilas terceras obtienes un acorde; si tocas sus notas una a una, un arpegio. La escala reúne las notas que conviven en una tonalidad, y cada una tiene un grado, su lugar respecto a casa. Una progresión es un camino de acordes, y una frase, un camino de notas sobre ese camino. Todo está hecho de lo anterior. No hace falta entenderlo ya: abre el mapa y escucha cada elemento.",
    "¿Qué tienen en común el acorde de {C} y su arpegio?",
    "Las mismas tres notas, {C}, {E} y {G}. El acorde las toca juntas; el arpegio, una detrás de otra.",
    "Toca la escala, después solo los grados 1, 3 y 5, y después el acorde. Di en voz alta qué relación une cada paso con el anterior.",
    [
      "De la nota al acorde",
      "{C}, después {C} y {E}, después el arpegio y al final el acorde entero.",
      "C | C4:h E4:h; C | C4:q E4 G4 E4; C | C4+E4+G4:w; C | G4:q E4 C4:h",
    ],
    [
      "De la escala a la frase",
      "La escala completa y, sobre los acordes, una frase que elige algunas de sus notas.",
      "C | C4:e D4 E4 F4 G4 A4 B4 C5; C | B4:q G4 E4:h; F | A4:q F4 C4 F4; C | E4:h. r:q",
    ],
    [
      "Una progresión con su frase",
      "I, IV, V y I: cuatro acordes y una frase que pasa por una nota de cada uno.",
      "C | E4:q. D4:e C4:q E4; F | F4:q A4 C5:h; G | B4:q. A4:e G4:q D4; C | C4:h. r:q",
    ],
  ),
  unit(
    "Reposo, movimiento y resolución",
    "C ballad 72",
    "Toca {C} y deja que suene: es una referencia. Si suena mucho rato se convierte en casa, la tónica. Cuando llega {G}7 notas un empuje: {B} quiere subir a {C} y {F} quiere bajar a {E}. Al volver a {C} el empuje se suelta. Eso es el I–V–I: reposo, tensión y regreso. Pero no toda la música funciona así. En un vamp dos acordes se alternan sin prisa. Sobre un pedal la nota grave no se mueve. En el blues el acorde de casa ya lleva séptima y nadie espera que resuelva. Son maneras distintas de organizar el tiempo.",
    "¿En qué ejemplo sientes que algo pide volver?",
    "En el I–V–I: {G}7 trae {B} y {F}, que tiran hacia {C} y {E}. En el vamp y en el blues el centro se sostiene por repetición, no por resolución.",
    "Toca solo la nota {C} sobre cada ejemplo, y también sobre el pedal del panel. ¿Sobre cuál suena siempre a casa y sobre cuál cambia de sentido?",
    [
      "I–V–I: reposo, tensión, regreso",
      "{F} sobre {G}7 se queda esperando y baja a {E} cuando vuelve {C}.",
      "C | E4:h G4:h; G7 | F4:h D4:h; C | E4:h C4:h; C | C4:w",
    ],
    [
      "Un vamp: dos acordes sin prisa",
      "{D}m7 y {G} se alternan y nadie pide llegar. El centro es {D} porque siempre vuelve.",
      "Dm7 | F4:q A4 C5 A4; G | B4:q D5 B4 G4; Dm7 | F4:q A4 C5 A4; G | B4:h G4:h",
    ],
    [
      "Un blues: casa con séptima",
      "{C}7 es casa aunque lleve {B}♭. En el blues la séptima no pide resolver.",
      "C7 | E4:q G4 Bb4 G4; F7 | A4:q C5 Eb5 C5; C7 | Bb4:q G4 E4 C4; G7 | B4:q D5 F5 D5",
    ],
  ),
  unit(
    "Cómo crecerá tu lenguaje musical",
    "C pop 90",
    "La misma idea va a crecer contigo. Empieza con una nota y un ritmo sobre casa. Después aparece un segundo acorde y la idea tiene adónde ir. Con los arpegios la frase dibuja los acordes; con la escala, los une. Las tensiones le dan color, y una sustitución cambia el camino sin cambiar la melodía. Escucha la escalera completa en el panel: cada peldaño es una parte del curso.",
    "¿Qué se mantiene igual desde el primer ejemplo hasta el último?",
    "El ritmo de la idea y su llegada a casa. Cambia lo que suena alrededor: los acordes, las notas de paso y el color.",
    "Elige un peldaño del panel y toca su primer compás. Después toca el mismo compás del peldaño siguiente y di qué ha cambiado.",
    [
      "Una nota y un ritmo",
      "Solo {C}, con un ritmo que se recuerda. Este dibujo va a acompañarte todo el curso.",
      "C | C5:q. C5:e r:q C5:q; C | r:e C5:e C5:q C5:h; C | C5:q. C5:e r:q C5:q; C | C5:w",
    ],
    [
      "El mismo ritmo, con arpegios",
      "El dibujo de antes recorre ahora {C} y {G}7 nota a nota.",
      "C | E5:q. C5:e G4:q C5; G7 | B4:e D5 F5:q D5:q B4; C | C5:q. E5:e G5:q E5; C | C5:w",
    ],
    [
      "El mismo ritmo, con una sustitución",
      "{D}♭7 ocupa el sitio de {G}7 y la frase llega igual a casa, por otro camino.",
      "Cmaj7 | E5:q. D5:e B4:q G4; Db7 | Ab4:e B4 Db5:q F5:q Eb5; Cmaj7 | E5:q. D5:e B4:q D5; Cmaj7 | C5:w",
    ],
  ),
  unit(
    "Cómo funciona cada lección",
    "G pop 92",
    "Cada lección tiene cuatro fases. En Descubrir escuchas y notas algo antes de que nadie lo nombre. En Comprender ves por qué suena así, con grados e intervalos sobre el mástil. En Experimentar cambias una cosa, la tonalidad, el ritmo o el recurso, y comparas. En Aplicar lo usas en una frase o en una pieza. No hace falta leerlo todo: el mástil, la tablatura y la partitura muestran lo mismo de tres maneras, y el Tutor comenta lo que cambias.",
    "Si cambias la tonalidad en la barra, ¿qué cambia en el mástil y qué se queda igual?",
    "Se mueven las notas y los trastes. Se quedan las distancias entre ellas: los grados y los intervalos.",
    "Recorre las cuatro fases de esta lección. En Experimentar cambia la tonalidad y el tempo; en Aplicar, toca la última frase con la base.",
    [
      "Descubrir: escucha primero",
      "Escucha la frase entera sin tocar. ¿Dónde se siente el final?",
      "G | B4:q. D5:e G4:q B4; C | C5:q. E5:e G4:q C5; D | D5:q. F#4:e A4:q C5; G | B4:h. r:q",
    ],
    [
      "Experimentar: cambia una cosa",
      "Las mismas llegadas con otro ritmo. Prueba también otra tonalidad en la barra.",
      "G | B4:e D5 G4:q B4:h; C | C5:e E5 G4:q C5:h; D | D5:e F#4 A4:q C5:h; G | B4:w",
    ],
    [
      "Aplicar: tócala con la base",
      "Ocho compases con la base. Las dos mitades empiezan igual y terminan distinto.",
      "G | B4:q. D5:e G4:q B4; C | C5:q. E5:e G4:q C5; D | D5:q. F#4:e A4:q C5; D | A4:h. r:q; G | B4:q. D5:e G4:q B4; C | E5:q. C5:e G4:q E5; D | D5:q. C5:e A4:q F#4; G | G4:h. r:q",
    ],
  ),
  unit(
    "Tu mapa de aprendizaje",
    "C swing 96",
    "El curso tiene un Capítulo 0 y siete bloques. Cada bloque responde a una pregunta musical, desde cómo se establece una casa hasta cómo construyes tu propio discurso. Ocho rutas atraviesan los bloques: mástil, acordes, frase, color, oído, técnica, estilos y música que no resuelve. Las estructuras vuelven: el ii–V–I aparece primero con tríadas, después con notas guía y más tarde con tensiones. Puedes entrar donde quieras. Las lecciones recomendadas antes de cada una son una sugerencia, no una puerta cerrada. Y haber visitado una lección no es lo mismo que dominarla: el mapa lo distingue.",
    "¿Qué cambia entre las tres versiones del ii–V–I?",
    "Lo que pides a tu oído y a tu mano: primero tres notas por acorde, después la tercera y la séptima que conducen, y por último las tensiones.",
    "Abre el mapa del curso, busca el bloque donde vuelve el ii–V–I y mira qué lecciones recomienda antes. Elige una ruta y sigue tres de sus lecciones.",
    [
      "El ii–V–I con tríadas",
      "Tres notas por acorde: {D}m, {G} y {C}. La primera vuelta de una espiral.",
      "Dm | F4:q A4 D5 A4; G | G4:q B4 D5 B4; C | C5:q G4 E4 G4; C | C5:w",
    ],
    [
      "El ii–V–I con notas guía",
      "La séptima de cada acorde baja a la tercera del siguiente. Segunda vuelta.",
      "Dm7 | C5:q A4 F4 A4; G7 | B4:q F4 D4 F4; Cmaj7 | E4:q G4 B4 G4; Cmaj7 | E4:w",
    ],
    [
      "El ii–V–I con tensiones",
      "Novenas y una ♭9 en el dominante. Tercera vuelta: la misma estructura, más color.",
      "Dm7 | E5:q C5 A4 F4; G7b9 | Ab4:q B4 D5 F5; Cmaj7 | D5:q B4 G4 E4; Cmaj7 | E4:w",
    ],
  ),
  unit(
    "Tu primera experiencia musical",
    "C pop 84",
    "Ya puedes tocar algo musical, aunque no sepas escalas ni acordes. La base hace I–V–I. Tú tocas una sola nota: la fundamental de cada acorde, {C} sobre {C} y {G} sobre {G}. Primero con un ritmo sencillo. Después cambias el ritmo. Al final eliges cuándo callar y cuándo entrar. Eso ya es tocar: escuchar la base, decidir y sonar dentro de ella. Cuando quieras seguir, «Por capas» continúa exactamente aquí.",
    "¿Qué nota tocas cuando suena {G}?",
    "{G}, su fundamental. Sobre {C} vuelves a {C}. Con eso tu nota sigue a la armonía.",
    "Toca la fundamental de cada acorde en negras. Después inventa un ritmo con un silencio en cada compás. Cuando te sientas cómodo, abre «Por capas» desde el panel.",
    [
      "Una nota por acorde",
      "{C} sobre {C} y {G} sobre {G}, en negras. Escucha cómo tu nota sigue a la base.",
      "C | C4:q C4 C4 C4; G | G3:q G3 G3 G3; C | C4:q C4 C4 C4; G C | G3:q G3 C4:h",
    ],
    [
      "La misma nota, otro ritmo",
      "Mismo sonido, más vida: una corchea que empuja y un silencio que respira.",
      "C | C4:q. C4:e r:q C4:q; G | G3:q. G3:e r:q G3:q; C | C4:q. C4:e r:q C4:q; G C | G3:q. G3:e C4:h",
    ],
    [
      "Tú decides cuándo entrar",
      "Entra tarde, calla a tiempo y termina en casa. Ya estás tocando con la banda.",
      "C | r:q C4:e C4 r:q C4:q; G | r:e G3:e G3:q r:h; C | C4:e C4 r:q C4:q r:q; G C | G3:h C4:h",
    ],
  ),
];

/** Short demos played from the Chapter 0 panels, written with the same grammar as the lessons. */
const demo = (feel: string, title: string, intention: string, music: string): Example =>
  write(feel, [title, intention, music]);

/** The four ways of organizing time of lesson 0.3: the panel adds the pedal to the lesson's three examples. */
export const contrasts: Example[] = [
  welcomeUnits[2].examples[0],
  welcomeUnits[2].examples[2],
  demo(
    "C ballad 72",
    "Un pedal: la nota grave no se mueve",
    "{C} suena abajo y los acordes giran encima.",
    "C | C3+E4:q C3 G4:h; F | C3+F4:q C3 A4:h; G | C3+D4:q C3 B4:h; C | C3+E4:w",
  ),
  welcomeUnits[2].examples[3],
];

/** The idea that grows (lesson 0.4): each step adds one resource and keeps the rhythm and the arrival. */
export const growth: { step: string; adds: string; block: number; example: Example }[] = [
  {
    step: "Una nota y el ritmo",
    adds: "Pulso, una nota y un dibujo que se recuerda.",
    block: 1,
    example: welcomeUnits[3].examples[0],
  },
  {
    step: "Un intervalo",
    adds: "Dos notas: la distancia entre {C} y {E} ya es una relación.",
    block: 1,
    example: demo(
      "C pop 90",
      "El ritmo con un intervalo",
      "{C} y {E} se alternan con el mismo dibujo.",
      "C | E5:q. C5:e r:q E5:q; C | r:e C5:e E5:q C5:h; C | E5:q. C5:e r:q E5:q; C | C5:w",
    ),
  },
  {
    step: "Un segundo acorde",
    adds: "I–V–I: la idea sale de casa y vuelve.",
    block: 1,
    example: demo(
      "C pop 90",
      "El ritmo sobre I–V–I",
      "Sobre {G}7 la frase pasa por {B} y {F} y vuelve a casa.",
      "C | E5:q. C5:e r:q E5:q; G7 | r:e D5:e B4:q F5:h; C | E5:q. C5:e r:q G4:q; C | C5:w",
    ),
  },
  {
    step: "Arpegios",
    adds: "La frase dibuja cada acorde nota a nota.",
    block: 2,
    example: welcomeUnits[3].examples[2],
  },
  {
    step: "La escala une",
    adds: "Notas de paso entre los apoyos: la escala conecta los acordes.",
    block: 3,
    example: demo(
      "C pop 90",
      "El ritmo con la escala",
      "La escala de {C} rellena los huecos y cada compás sigue llegando a su acorde.",
      "C | E5:q. D5:e C5:q B4; G7 | A4:e B4 D5:q F5:q D5; C | E5:q. D5:e C5:q G4; C | C5:w",
    ),
  },
  {
    step: "Tensiones",
    adds: "Una ♭9 en el dominante: más tensión, la misma llegada.",
    block: 5,
    example: demo(
      "C pop 90",
      "El ritmo con tensiones",
      "{A}♭ sobre {G}7 aprieta antes de llegar a casa.",
      "Cmaj7 | E5:q. D5:e B4:q G4; G7b9 | Ab4:e B4 D5:q F5:q Ab4; Cmaj7 | G4:q. B4:e D5:q E5; Cmaj7 | C5:w",
    ),
  },
  {
    step: "Una sustitución",
    adds: "Otro acorde ocupa el sitio del V y la melodía llega igual.",
    block: 5,
    example: welcomeUnits[3].examples[3],
  },
];

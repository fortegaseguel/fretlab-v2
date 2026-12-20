// Short consultations for anything named in a lesson. Braced notes follow the key on screen.
export type Concept = {
  id: string;
  name: string;
  /** Words that reveal the concept in the text of a lesson. */
  match: RegExp;
  what: string;
  how: string;
  example: string;
  /** Chapter that develops it. */
  chapter?: string;
};
export const concepts: Concept[] = [
  {
    id: "mother",
    name: "Escala madre y modo",
    match: /escalas? madres?|\bmodos?\b|modal/i,
    what: "Un modo usa las notas de otra escala y toma como centro uno de sus grados. Esa otra escala es su madre.",
    how: "Para encontrarla, pregunta qué grado es tu tónica. {D} dórico es el II de {C} mayor: mismas notas, otro reposo.",
    example:
      "{G} frigio dominante es el V grado de {C} menor armónica. Digitas {C} menor armónica y descansas en {G}.",
    chapter: "modes",
  },
  {
    id: "guide",
    name: "Notas guía",
    match: /notas? guías?|voces guía|tercera y (la )?séptima/i,
    what: "La tercera y la séptima del acorde. Bastan para oír si es mayor, menor o dominante.",
    how: "Al pasar de un acorde a otro por cuartas, una se queda quieta y la otra baja un semitono o un tono.",
    example: "{D}m7 → {G}7: {F} se queda y {C} baja a {B}. {G}7 → {C}maj7: {B} se queda y {F} baja a {E}.",
    chapter: "voice",
  },
  {
    id: "chromatic",
    name: "Cromatismo de paso",
    match: /cromátic|cromatism|nota de paso/i,
    what: "Una nota ajena que une dos notas del acorde o de la escala separadas por un tono.",
    how: "Se coloca en la parte débil del pulso y sigue en la misma dirección hasta una nota estable. Lo que convence es la llegada, no la nota.",
    example: "Sobre {C}: {D}, {D#}, {E}. El {D#} cae en el contratiempo y el {E}, en el pulso.",
    chapter: "chromatic",
  },
  {
    id: "approach",
    name: "Aproximación cromática",
    match: /aproximaci/i,
    what: "Llegar a una nota del acorde desde el semitono de abajo o el de arriba.",
    how: "Elige primero la llegada y después añade el semitono un instante antes. Dos semitonos seguidos forman una aproximación doble.",
    example: "Para caer en {E}, tercera de {C}: toca {D#} en la corchea anterior. Doble: {D}, {D#}, {E}.",
    chapter: "chromatic",
  },
  {
    id: "enclosure",
    name: "Enclosure",
    match: /enclosure|rodea/i,
    what: "Rodear la nota de llegada por arriba y por abajo antes de tocarla.",
    how: "Usa la nota de la escala por arriba y el semitono por abajo. La llegada cae en pulso fuerte.",
    example: "Hacia {E}: {F}, {D#}, {E}. Hacia {G}: {A}, {F#}, {G}.",
    chapter: "chromatic",
  },
  {
    id: "passing-dim",
    name: "Disminuido de paso",
    match: /disminuid[oa]s? de paso/i,
    what: "Un acorde °7 entre dos acordes separados por un tono. Su bajo llena el semitono que falta.",
    how: "Cada °7 es un dominante con ♭9 sin fundamental: {C#}°7 contiene {A}7♭9, por eso empuja hacia {D}m7.",
    example: "{C}maj7 – {C#}°7 – {D}m7 – {D#}°7 – {E}m7.",
    chapter: "chromatic",
  },
  {
    id: "common-dim",
    name: "Disminuido de tónica común",
    match: /tónica común|disminuid[oa] (común|auxiliar)/i,
    what: "El °7 sobre la misma fundamental del acorde al que vuelve. Adorna, no cambia de función.",
    how: "Mueve tres voces un semitono o un tono, deja quieta la fundamental y regresa.",
    example: "{C} – {C}°7 – {C}: la fundamental no se mueve y {Eb}, {Gb} y {A} vuelven a {E} y {G}.",
    chapter: "chromatic",
  },
  {
    id: "dim-symmetry",
    name: "Simetría del acorde disminuido",
    match: /disminuid[oa]s?\b/i,
    what: "El °7 apila terceras menores. Al moverlo tres trastes salen las mismas notas.",
    how: "Solo existen tres acordes °7 distintos. Una forma sirve para cuatro nombres y cuatro dominantes.",
    example: "{B}°7 = {D}°7 = {F}°7 = {Ab}°7. Sirven como {G}7♭9, {Bb}7♭9, {Db}7♭9 o {E}7♭9.",
    chapter: "harmony",
  },
  {
    id: "secondary",
    name: "Dominante secundario",
    match: /dominantes? secundari/i,
    what: "El V7 de un acorde que no es la tónica. Hace que ese acorde suene como una llegada breve.",
    how: "Cuenta una quinta justa hacia arriba desde el acorde de destino y tócalo con séptima menor.",
    example: "En {C}: {A}7 va a {D}m7, {D}7 va a {G}7, {E}7 va a {A}m7.",
    chapter: "original",
  },
  {
    id: "tritone",
    name: "Sustituto tritonal",
    match: /tritonal|sustitut/i,
    what: "Otro dominante que está a tres tonos y comparte la tercera y la séptima.",
    how: "Cambia el bajo y conserva las guías. El bajo desciende entonces por semitono hasta la tónica.",
    example: "{G}7 y {Db}7 comparten {B} y {F}. {D}m7 – {Db}7 – {C}maj7.",
    chapter: "harmony",
  },
  {
    id: "interchange",
    name: "Intercambio modal",
    match: /intercambio modal|prestad/i,
    what: "Tomar un acorde de la tonalidad paralela, con la misma tónica y otro modo.",
    how: "Desde mayor, los préstamos más usados son iv, ♭VI, ♭VII y ♭III de la menor.",
    example: "En {C}: {F} – {F}m – {C}. El {A} baja a {Ab} y después a {G}.",
    chapter: "interchange",
  },
  {
    id: "inversion",
    name: "Inversión",
    match: /inversi[oó]n/i,
    what: "El mismo acorde con otra nota en el bajo. Cambia el peso, no el nombre.",
    how: "Tríada: fundamental en el bajo, tercera en el bajo (primera) o quinta en el bajo (segunda).",
    example: "{C}: {C} {E} {G} · {E} {G} {C} · {G} {C} {E}.",
    chapter: "triads",
  },
  {
    id: "open-triad",
    name: "Tríada abierta",
    match: /tríadas? abiert|spread/i,
    what: "Una tríada que ocupa más de una octava porque su voz central se movió.",
    how: "Parte de la cerrada y baja una octava la voz del medio. En la guitarra aparece un salto de cuerda.",
    example: "Cerrada {C} {E} {G}. Abierta {E} {C} {G}, con la tercera en el bajo.",
    chapter: "navigation",
  },
  {
    id: "caged",
    name: "CAGED",
    match: /caged/i,
    what: "Cinco formas de acorde abierto que, trasladadas, cubren todo el mástil para una misma fundamental.",
    how: "El orden siempre es C–A–G–E–D. Cada forma comparte notas con la siguiente, y por ahí se pasa de una a otra.",
    example:
      "{C} mayor: la forma A empieza tres trastes por encima de la forma C, la G a cinco, la E a ocho y la D a diez.",
    chapter: "navigation",
  },
  {
    id: "drop",
    name: "Drop 2 y drop 3",
    match: /drop/i,
    what: "Disposiciones que hacen tocable una tétrada: una voz interior baja una octava.",
    how: "Cuenta desde arriba. Baja la segunda voz en drop 2 y la tercera en drop 3.",
    example: "{C}maj7 cerrado {C} {E} {G} {B}. Drop 2: {G} {C} {E} {B}. Drop 3: {E} {C} {G} {B}.",
    chapter: "harmony",
  },
  {
    id: "upper",
    name: "Estructura superior",
    match: /estructuras? superior|tríada superior/i,
    what: "Una tríada conocida tocada sobre otro bajo, que aporta varias tensiones a la vez.",
    how: "Sostén tercera y séptima abajo y busca arriba una tríada que contenga las tensiones que quieres.",
    example: "{A} mayor sobre {G}7 añade 9, ♯11 y 13.",
    chapter: "harmony",
  },
  {
    id: "cliche",
    name: "Línea cromática interior",
    match: /cliché|línea interior|línea cromática/i,
    what: "Una voz baja por semitonos mientras el resto del acorde no se mueve.",
    how: "En menor, la fundamental baja a la séptima mayor, la menor y la sexta.",
    example: "{A}m – {A}m(maj7) – {A}m7 – {A}m6: {A}, {G#}, {G}, {F#}.",
    chapter: "chromatic",
  },
  {
    id: "target",
    name: "Nota objetivo",
    match: /notas? objetivo|nota de llegada|destino/i,
    what: "La nota del acorde en la que decides llegar en un pulso fuerte.",
    how: "Planifica al revés: elige la llegada, decide cuándo, y rellena el camino.",
    example: "De {G}7 a {C}: apunta a {E} en el primer pulso y llega desde {F}.",
    chapter: "phrasing",
  },
  {
    id: "motif",
    name: "Desarrollo de un motivo",
    match: /motivo/i,
    what: "Una idea corta que vuelve con un solo cambio: otra altura, otro ritmo o menos notas.",
    how: "Cambia una cosa cada vez. Si cambias altura y ritmo a la vez, el oído pierde la idea.",
    example: "{E} {G} {A} sobre {A}m7; {F} {A} {B} sobre {D}m7.",
    chapter: "development",
  },
  {
    id: "sus",
    name: "Retardo y anticipación",
    match: /retardo|anticipaci/i,
    what: "La nota de un acorde suena después o antes que el acorde.",
    how: "Retardo: conserva la nota anterior y resuelve tarde por grado. Anticipación: toca la nueva una corchea antes.",
    example: "Retardo sobre {C}: {F} en el pulso 1 y {E} en el pulso 2.",
    chapter: "timing",
  },
];
/** Concepts named in a text. */
export function conceptsIn(text: string, limit = 5): Concept[] {
  return concepts.filter((c) => c.match.test(text)).slice(0, limit);
}

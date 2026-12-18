// Authored guidance for the introductory route of the three structured chapters.
// Each step answers four questions: what you will be able to do, what to listen for,
// what to play, and where it leads. Note names are written as degree tokens ({1}, {b3}, …)
// and spelled in the sounding key with localizeStep().
import { spell } from "./theory";

export type StepGuide = {
  objective: string;
  explain: string;
  listen: string;
  practice: string;
  next: string;
};

const scale: StepGuide = {
  objective: "Reconocer la escala mayor como la fuente de todas las alturas de este capítulo.",
  explain:
    "La escala mayor sigue el patrón tono–tono–semitono–tono–tono–tono–semitono. Cada grado cumple un papel: el 1 reposa, el 3 da el color, el 5 apoya y el 7 pide resolver.",
  listen: "Escucha cómo la séptima ({7}) empuja hacia la tónica al final de la escala.",
  practice:
    "Toca la escala ascendente y descendente dentro de la región y canta el número de cada grado mientras suena.",
  next: "Sobre cada grado vas a apilar notas de la misma escala para armonizarla.",
};

export const stepGuides: Record<string, StepGuide[]> = {
  thirds: [
    {
      objective: "Distinguir un intervalo por su número y por su cualidad.",
      explain:
        "Un intervalo es la distancia entre dos alturas. El número cuenta grados incluyendo ambos extremos; los semitonos deciden la cualidad. Una tercera puede ser menor (3 semitonos) o mayor (4).",
      listen: "Compara {1}–{b3} y {1}–{3}: cambia un solo semitono y el color pasa de oscuro a luminoso.",
      practice:
        "Sobre una cuerda, toca {1} y avanza 3 y luego 4 trastes. Canta la nota de llegada antes de tocarla.",
      next: "La escala te dará las alturas para construir intervalos diatónicos.",
    },
    scale,
    {
      objective: "Armonizar la escala en terceras y sextas diatónicas.",
      explain:
        "Sobre cada grado se suma la nota dos grados más arriba. Según la escala, las terceras resultan mayor, menor, menor, mayor, mayor, menor, menor. Invertida, una tercera se convierte en sexta: 3 + 6 = 9.",
      listen: "Sigue la voz superior como melodía; la inferior la acompaña en paralelo.",
      practice:
        "Toca las terceras en dos cuerdas vecinas y luego las sextas saltando una cuerda, sin abandonar la región.",
      next: "Con estas parejas acompañarás una progresión básica.",
    },
    {
      objective: "Acompañar una progresión con terceras y sextas que siguen al acorde.",
      explain:
        "Cada acorde elige qué parejas suenan bien: las que contienen su fundamental, tercera o quinta. Al cambiar de acorde, busca la pareja más próxima.",
      listen: "Escucha qué nota se mantiene y cuál se mueve en cada cambio de acorde.",
      practice: "Toca un compás por acorde y repite el cambio que te cueste hasta que la mano no salte.",
      next: "Luego convertirás esas parejas en una frase con ritmo y llegada.",
    },
    {
      objective: "Usar terceras y sextas como segunda voz de una melodía.",
      explain:
        "Una segunda voz acompaña a la melodía a distancia de tercera o de sexta y llega con ella a las notas importantes.",
      listen: "La melodía debe seguir siendo la voz que se oye primero.",
      practice: "Toca la melodía sola, luego con la segunda voz, y compara.",
      next: "Los estudios de aplicación profundizan cada perspectiva del intervalo.",
    },
  ],
  triads: [
    {
      objective: "Construir y reconocer las cuatro cualidades de tríada.",
      explain:
        "Una tríada apila dos terceras: fundamental, tercera y quinta. Mayor: 0, 4, 7. Menor: 0, 3, 7. Disminuida: 0, 3, 6. Aumentada: 0, 4, 8.",
      listen: "Mayor y menor solo cambian la tercera; disminuida y aumentada cambian además la quinta.",
      practice: "Toca {1}, {1}m, {1}° y {1}+ en la misma región y nombra en voz alta qué nota cambió.",
      next: "La escala mayor te dirá qué tríadas pertenecen a una tonalidad.",
    },
    scale,
    {
      objective: "Armonizar la escala mayor en tríadas.",
      explain:
        "Apilando terceras diatónicas sobre cada grado aparecen I, ii, iii, IV, V, vi y vii°: mayor, menor, menor, mayor, mayor, menor y disminuida.",
      listen:
        "Los acordes mayores (I, IV, V) y los menores (ii, iii, vi) tienen colores distintos aunque compartan notas.",
      practice: "Toca las siete tríadas en un solo grupo de cuerdas y canta la fundamental de cada una.",
      next: "Despliega cada tríada como arpegio para oír sus notas por separado.",
    },
    {
      objective: "Tocar cada tríada como arpegio dentro de la región.",
      explain:
        "Un arpegio toca las notas del acorde una tras otra. Es la forma más directa de convertir armonía en melodía.",
      listen: "Escucha si el arpegio empieza en la fundamental, la tercera o la quinta.",
      practice: "Arpegia cada tríada ascendiendo y descendiendo; luego empieza desde la tercera.",
      next: "Con los arpegios conectarás los acordes de una progresión.",
    },
    {
      objective: "Enlazar tríadas de una progresión con el menor movimiento posible.",
      explain:
        "Entre dos acordes suele haber notas comunes. Mantenerlas y mover las demás por grado conjunto produce una conducción suave.",
      listen: "Identifica qué nota se queda quieta en cada cambio de acorde.",
      practice: "Toca la progresión eligiendo la inversión más cercana a la anterior.",
      next: "Después aplicarás las tríadas a una melodía conocida.",
    },
    {
      objective: "Usar tríadas para acompañar y armonizar una melodía.",
      explain:
        "Una melodía con tríadas debe mantener la voz superior audible y separar ataques armónicos y melódicos.",
      listen: "La melodía debe seguir sonando por encima del acorde.",
      practice: "Toca primero la melodía, luego añade la tríada solo en los tiempos fuertes.",
      next: "Los estudios de aplicación recorren inversiones, grupos de cuerdas y conducción.",
    },
  ],
  sevenths: [
    {
      objective: "Construir y comparar las tétradas más usadas.",
      explain:
        "Una tétrada apila tres terceras: fundamental, tercera, quinta y séptima. Compara maj7 (0, 4, 7, 11), m7 (0, 3, 7, 10), dominante 7 (0, 4, 7, 10) y semidisminuida m7♭5 (0, 3, 6, 10).",
      listen: "La séptima mayor suena suspendida y luminosa; la séptima menor del dominante pide resolver.",
      practice:
        "Toca {1}maj7, {1}m7, {1}7 y {1}m7♭5 en la misma región y escucha qué nota cambia entre cada par.",
      next: "La escala mayor te dirá qué tétrada corresponde a cada grado.",
    },
    scale,
    {
      objective: "Armonizar la escala mayor en tétradas.",
      explain:
        "Sobre cada grado aparecen Imaj7, iim7, iiim7, IVmaj7, V7, vim7 y viiø7. Solo el quinto grado produce una dominante.",
      listen: "Compara Imaj7 con V7: la diferencia está en la tercera y la séptima.",
      practice: "Toca las siete tétradas y nombra la cualidad antes de cada una.",
      next: "Despliega las tétradas como arpegios para oír la cuarta voz.",
    },
    {
      objective: "Tocar cada tétrada como arpegio y localizar sus notas guía.",
      explain:
        "La tercera y la séptima definen la cualidad de una tétrada: son sus notas guía. La quinta puede omitirse sin cambiar la función.",
      listen: "Escucha la tercera y la séptima de cada arpegio por encima de las demás.",
      practice: "Arpegia cada tétrada y detente en la tercera y en la séptima.",
      next: "Las notas guía te permitirán enlazar acordes con un movimiento mínimo.",
    },
    {
      objective: "Enlazar tétradas por sus notas guía.",
      explain:
        "En un ii–V–I la séptima de cada acorde baja un semitono o un tono hasta la tercera del siguiente. Esa línea de notas guía resume la progresión.",
      listen: "Sigue la séptima de cada acorde hasta su llegada en el acorde siguiente.",
      practice: "Toca solo tercera y séptima de cada acorde y conéctalas por el camino más corto.",
      next: "Luego construirás frases que lleguen a esas notas guía.",
    },
    {
      objective: "Construir frases que llegan a notas del acorde.",
      explain:
        "Una frase gana dirección cuando sus notas importantes caen en tiempo fuerte sobre una nota guía.",
      listen: "Identifica la nota de llegada de cada compás.",
      practice: "Toca la frase y luego cambia solo la última nota por otra nota guía.",
      next: "Los estudios de aplicación desarrollan notas guía, arpegios y resoluciones.",
    },
  ],
};

/** Guidance for each phase of an application unit. */
export const phaseGuides = [
  { title: "Escucha y observa", objective: "Escucha el ejemplo completo y localiza dónde llega la frase." },
  { title: "Comprende el recurso", objective: "Escucha las voces por separado y nombra qué hace cada una." },
  { title: "Construye tu variante", objective: "Cambia el ejemplo con una variante y compara el resultado." },
  { title: "Aplica el recurso", objective: "Lleva el recurso a una canción o a una progresión nueva." },
];

/** One question per introductory step, asked before the explanation to invite listening first. */
const scaleQuestion = "¿Qué grado de la escala te parece que pide resolver, y hacia dónde?";
export const stepQuestions: Record<string, string[]> = {
  thirds: [
    "Si {1}–{b3} y {1}–{3} solo difieren en un semitono, ¿por qué uno suena oscuro y el otro luminoso?",
    scaleQuestion,
    "¿Por qué algunas terceras de la escala son mayores y otras menores, si todas saltan dos grados?",
    "Al cambiar de acorde, ¿qué nota de la pareja se mantiene y cuál se mueve?",
    "¿La segunda voz va por encima o por debajo de la melodía? ¿Qué pasaría si las intercambiaras?",
  ],
  triads: [
    "Mayor y menor comparten fundamental y quinta: ¿qué nota decide el color?",
    scaleQuestion,
    "¿Por qué el séptimo grado produce la única tríada disminuida de la escala?",
    "Si empiezas el arpegio desde la tercera, ¿sigue sonando el mismo acorde?",
    "¿Cuántas notas comunes hay entre {1} y {6}m? ¿Y entre {1} y {4}?",
    "¿En qué tiempos conviene que suene el acorde para no tapar la melodía?",
  ],
  sevenths: [
    "{1}7 y {1}maj7 solo difieren en la séptima: ¿cuál de los dos quiere ir hacia otro acorde?",
    scaleQuestion,
    "¿Por qué solo el quinto grado produce un acorde dominante?",
    "Si quitas la quinta del arpegio, ¿cambia el tipo de acorde?",
    "En {2}m7–{5}7–{1}maj7, ¿hacia dónde se mueve la séptima de cada acorde?",
    "¿Qué nota del acorde elegirías para terminar una frase sobre {1}maj7?",
  ],
};

const tokenSemitones: Record<string, [number, string]> = {
  "1": [0, "1"],
  "2": [2, "2"],
  b3: [3, "3"],
  "3": [4, "3"],
  "4": [5, "4"],
  "5": [7, "5"],
  "6": [9, "6"],
  "7": [11, "7"],
};
/** Replace degree tokens such as {1} or {b3} with note names in the given major key. */
export function localizeStep(text: string, tonic: number) {
  return text.replace(/\{(b3|[1-7])\}/g, (_, t: string) => {
    const [semis, degree] = tokenSemitones[t];
    return spell(tonic, semis, degree);
  });
}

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
  objective: "Vas a escuchar la escala de donde sale todo lo que viene después.",
  explain:
    "La escala mayor son siete notas con un patrón: tono, tono, semitono, tono, tono, tono, semitono. Cada una tiene su carácter. El 1 descansa, el 3 da el color, el 5 apoya y el 7 está a un paso de casa y quiere llegar.",
  listen: "Escucha cómo la séptima ({7}) empuja hacia la tónica al final de la escala.",
  practice:
    "Toca la escala ascendente y descendente dentro de la región y canta el número de cada grado mientras suena.",
  next: "Sobre cada grado vas a apilar notas de la misma escala para armonizarla.",
};

export const stepGuides: Record<string, StepGuide[]> = {
  thirds: [
    {
      objective:
        "Vas a ponerle nombre a la distancia entre dos notas. Primero con el oído, después con los dedos.",
      explain:
        "Un intervalo es la distancia entre dos notas. El número sale de contar las notas de la escala, incluidas las dos de los extremos. El apellido lo dan los semitonos: una tercera con 3 es menor y con 4 es mayor. Un solo traste, y el ánimo es otro.",
      listen: "Compara {1}–{b3} y {1}–{3}: cambia un solo semitono y el color pasa de oscuro a luminoso.",
      practice:
        "Sobre una cuerda, toca {1} y avanza 3 y luego 4 trastes. Canta la nota de llegada antes de tocarla.",
      next: "La escala te dará las alturas para construir intervalos diatónicos.",
    },
    scale,
    {
      objective: "Vas a acompañar cada nota de la escala con otra, primero cerca y después con más aire.",
      explain:
        "A cada nota de la escala súmale la que está dos pasos más arriba. Unas terceras saldrán mayores y otras menores, en este orden: mayor, menor, menor, mayor, mayor, menor, menor. Si pones la nota de abajo arriba, la tercera se convierte en sexta.",
      listen: "Sigue la voz superior como melodía; la inferior la acompaña en paralelo.",
      practice:
        "Toca las terceras en dos cuerdas vecinas y luego las sextas saltando una cuerda, sin abandonar la región.",
      next: "Con estas parejas acompañarás una progresión básica.",
    },
    {
      objective: "Vas a acompañar cuatro acordes con solo dos notas cada vez.",
      explain:
        "El acorde te dice qué parejas descansan: las que tienen su fundamental, su tercera o su quinta. Cuando cambie, no busques lejos. Casi siempre hay una pareja buena a un traste o dos.",
      listen: "Escucha qué nota se mantiene y cuál se mueve en cada cambio de acorde.",
      practice: "Toca un compás por acorde y repite el cambio que te cueste hasta que la mano no salte.",
      next: "Luego convertirás esas parejas en una frase con ritmo y llegada.",
    },
    {
      objective: "Vas a darle compañía a una melodía sin quitarle el sitio.",
      explain:
        "La segunda voz camina al lado de la melodía, a una tercera o una sexta, y llega con ella a las notas que importan. Como alguien que canta contigo y te escucha.",
      listen: "La melodía debe seguir siendo la voz que se oye primero.",
      practice: "Toca la melodía sola, luego con la segunda voz, y compara.",
      next: "Los estudios de aplicación profundizan cada perspectiva del intervalo.",
    },
  ],
  triads: [
    {
      objective: "Vas a construir un acorde desde cero y a cambiarle el ánimo con un solo dedo.",
      explain:
        "Pon una tercera encima de otra y ya tienes un acorde: fundamental, tercera y quinta. Contando semitonos desde la fundamental, la mayor es 0, 4, 7 y la menor, 0, 3, 7. La disminuida es 0, 3, 6 y la aumentada, 0, 4, 8. Mueve un dedo y pasas de una a otra.",
      listen: "Mayor y menor solo cambian la tercera; disminuida y aumentada cambian además la quinta.",
      practice: "Toca {1}, {1}m, {1}° y {1}+ en la misma región y nombra en voz alta qué nota cambió.",
      next: "La escala mayor te dirá qué tríadas pertenecen a una tonalidad.",
    },
    scale,
    {
      objective: "Vas a sacar siete acordes de una sola escala.",
      explain:
        "Construye una tríada sobre cada nota usando solo notas de la escala. Aparece esta familia: I, ii, iii, IV, V, vi y vii°. Las mayúsculas son mayores, las minúsculas son menores y el último es disminuido. No la memorices todavía: escúchala.",
      listen:
        "Los acordes mayores (I, IV, V) y los menores (ii, iii, vi) tienen colores distintos aunque compartan notas.",
      practice: "Toca las siete tríadas en un solo grupo de cuerdas y canta la fundamental de cada una.",
      next: "Despliega cada tríada como arpegio para oír sus notas por separado.",
    },
    {
      objective: "Vas a deshacer los acordes nota a nota, para poder cantarlos.",
      explain:
        "Un arpegio es un acorde contado nota a nota. Es el camino más corto para improvisar sobre los cambios: todas las notas pertenecen al acorde, así que todas tienen sentido.",
      listen: "Escucha si el arpegio empieza en la fundamental, la tercera o la quinta.",
      practice: "Arpegia cada tríada ascendiendo y descendiendo; luego empieza desde la tercera.",
      next: "Con los arpegios conectarás los acordes de una progresión.",
    },
    {
      objective: "Vas a pasar de un acorde a otro sin que la mano salte.",
      explain:
        "Entre dos acordes suele haber alguna nota compartida. Déjala puesta. Las demás, muévelas a la vecina más cercana. El cambio suena suave y tu mano casi no se entera.",
      listen: "Identifica qué nota se queda quieta en cada cambio de acorde.",
      practice: "Toca la progresión eligiendo la inversión más cercana a la anterior.",
      next: "Después aplicarás las tríadas a una melodía conocida.",
    },
    {
      objective: "Vas a tocar una melodía y a sostenerla con tus propios acordes.",
      explain:
        "La melodía es la protagonista y los acordes la acompañan. Para que se note, no los toques siempre a la vez y deja la melodía un poco más fuerte.",
      listen: "La melodía debe seguir sonando por encima del acorde.",
      practice: "Toca primero la melodía, luego añade la tríada solo en los tiempos fuertes.",
      next: "Los estudios de aplicación recorren inversiones, grupos de cuerdas y conducción.",
    },
  ],
  sevenths: [
    {
      objective: "Vas a añadir una cuarta nota al acorde y a escuchar cómo cambia de intención.",
      explain:
        "A la tríada le añadimos una tercera más y aparece la séptima. Contando semitonos, maj7 es 0, 4, 7, 11; el dominante 7 es 0, 4, 7, 10; m7 es 0, 3, 7, 10, y m7♭5 es 0, 3, 6, 10. En ese orden, cada acorde cambia una sola nota respecto al anterior.",
      listen: "La séptima mayor suena suspendida y luminosa; la séptima menor del dominante pide resolver.",
      practice:
        "Toca {1}maj7, {1}m7, {1}7 y {1}m7♭5 en la misma región y escucha qué nota cambia entre cada par.",
      next: "La escala mayor te dirá qué tétrada corresponde a cada grado.",
    },
    scale,
    {
      objective: "Vas a recorrer la familia completa de acordes con séptima y a encontrar el que empuja.",
      explain:
        "La familia de la escala, ahora con cuatro voces: Imaj7, iim7, iiim7, IVmaj7, V7, vim7 y viiø7. Solo hay un dominante, el del quinto grado. Por eso, cuando suena, todos sabemos adónde vamos.",
      listen: "Compara Imaj7 con V7: la diferencia está en la tercera y la séptima.",
      practice: "Toca las siete tétradas y nombra la cualidad antes de cada una.",
      next: "Despliega las tétradas como arpegios para oír la cuarta voz.",
    },
    {
      objective: "Vas a encontrar las dos notas que más dicen de cada acorde.",
      explain:
        "De las cuatro notas, dos cuentan casi todo: la tercera y la séptima. Se llaman notas guía. La quinta acompaña, y si un día te falta un dedo puedes dejarla fuera.",
      listen: "Escucha la tercera y la séptima de cada arpegio por encima de las demás.",
      practice: "Arpegia cada tétrada y detente en la tercera y en la séptima.",
      next: "Las notas guía te permitirán enlazar acordes con un movimiento mínimo.",
    },
    {
      objective: "Vas a cruzar una progresión entera siguiendo una sola línea.",
      explain:
        "En un ii–V–I, la séptima de cada acorde baja un paso y se convierte en la tercera del siguiente. Sigue esa línea y tendrás el resumen de toda la progresión en un par de notas.",
      listen: "Sigue la séptima de cada acorde hasta su llegada en el acorde siguiente.",
      practice: "Toca solo tercera y séptima de cada acorde y conéctalas por el camino más corto.",
      next: "Luego construirás frases que lleguen a esas notas guía.",
    },
    {
      objective: "Vas a hacer que tus frases lleguen a tiempo a una nota que importa.",
      explain:
        "Una frase suena segura cuando llega a una nota del acorde en un pulso fuerte. Las demás notas pueden pasear. Elige la llegada y deja que el resto te lleve hasta ella.",
      listen: "Identifica la nota de llegada de cada compás.",
      practice: "Toca la frase y luego cambia solo la última nota por otra nota guía.",
      next: "Los estudios de aplicación desarrollan notas guía, arpegios y resoluciones.",
    },
  ],
};

/** Guidance for each phase of an application unit. */
export const phaseGuides = [
  {
    title: "Escucha y observa",
    objective: "Escucha una vuelta entera y busca el sitio donde la frase descansa.",
  },
  {
    title: "Comprende el recurso",
    objective: "Escucha cada voz por separado. Cada una tiene algo que contar.",
  },
  { title: "Construye tu variante", objective: "Cambia una cosa, solo una, y escucha qué pasa." },
  { title: "Aplica el recurso", objective: "Llévatelo a una canción. Ahí es donde se queda contigo." },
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

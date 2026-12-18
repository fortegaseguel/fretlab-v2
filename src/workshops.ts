import type { Unit } from "./advanced-catalog";
import type { Attack, Example } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
import { noteName } from "./music";

// Four bars of 4/4. Each slot is an eighth, a quarter, a half or a whole
// according to the number of slots in that bar. A dot rests, a dash sustains.
// Pitches are scientific (C4 = 60). Simultaneous pitches run low to high.
const pcs: Record<string, number> = {
  C: 0,
  Db: 1,
  D: 2,
  Eb: 3,
  E: 4,
  F: 5,
  Gb: 6,
  G: 7,
  Ab: 8,
  A: 9,
  Bb: 10,
  B: 11,
  "C#": 1,
  "D#": 3,
  "F#": 6,
  "G#": 8,
  "A#": 10,
};
const qualities: Record<string, HarmonySpan["quality"]> = {
  "": "major",
  m: "minor",
  "7": "7",
  M7: "maj7",
  m7: "m7",
  alt: "7alt",
  "7b9": "7b9",
  half: "m7b5",
  m6: "m6",
  dim: "dim",
  dim7: "dim7",
  aug: "aug",
  mM7: "mMaj7",
};
function pitch(text: string) {
  const midi = pcs[text.slice(0, -1)] + 12 * (Number(text.slice(-1)) + 1);
  if (!Number.isInteger(midi)) throw new Error("Nota inválida " + text);
  return midi;
}
type Take = [title: string, instruction: string, music: string, changes?: string, strings?: number[]];
function example([title, intention, music, changes, strings]: Take, root: number, grid: string): Example {
  const attacks: Attack[] = [];
  const bars = music.split("|");
  const labels = (changes ?? grid).split(" ");
  if (bars.length !== 4 || labels.length !== 4) throw new Error(title);
  const chords = labels.map((name, i): HarmonySpan => {
    const [, key, suffix] = name.match(/^([A-G][b#]?)(.*)$/)!;
    if (!qualities[suffix] || pcs[key] === undefined) throw new Error(name);
    return {
      root: pcs[key],
      quality: qualities[suffix],
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    };
  });
  bars.forEach((bar, i) => {
    const slots = bar.trim().split(/\s+/);
    if (![1, 2, 4, 8, 16].includes(slots.length)) throw new Error(title + " · " + bar);
    const duration = 4 / slots.length;
    slots.forEach((symbol, j) => {
      const beat = 4 * i + j * duration;
      if (symbol === ".") return;
      if (symbol === "-") {
        const prev = attacks.at(-1);
        if (!j || !prev || prev.beat + prev.duration !== beat) throw new Error(title + " · " + bar);
        prev.duration += duration;
      } else attacks.push({ notes: symbol.split("+").map(pitch), beat, duration });
    });
  });
  return { title, intention, root, chords, beats: 16, meter: 4, attacks, suggestedStrings: strings };
}
function study(
  title: string,
  root: number,
  grid: string,
  theory: string,
  question: string,
  answer: string,
  challenge: string,
  ...takes: [Take, Take, Take, Take]
): Unit {
  const examples = takes.map((t) => example(t, root, grid));
  return {
    title,
    theory,
    question,
    answer,
    challenge,
    examples,
    discover: examples[0].intention,
    practice: examples[2].intention,
    application: examples[3].intention,
  };
}
const letters = ["C", "D", "E", "F", "G", "A", "B"];
// Letters travelled by each transposition: minor second, major second, minor third…
const letterSteps = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
/** Keeps the written interval, so F in A minor becomes E♭ in G minor and not D♯. */
function moved(key: string, delta: number) {
  const steps = ((delta % 12) + 12) % 12,
    target = (pcs[key] + steps) % 12,
    letter = letters[(letters.indexOf(key[0]) + letterSteps[steps]) % 7],
    diff = (target - pcs[letter] + 12) % 12;
  return diff === 0 ? letter : diff === 1 ? letter + "♯" : diff === 11 ? letter + "♭" : noteName(target);
}
// Braced names in instructional text follow the user's transposition.
export function localStudy(text: string, delta: number) {
  return text.replace(/\{([A-G][b#]?)\}/g, (_, key: string) =>
    delta % 12 ? moved(key, delta) : key.replace("#", "♯").replace("b", "♭"),
  );
}
const ii = "Dm7 G7 CM7 CM7",
  turn = "CM7 Am7 Dm7 G7",
  minor = "Dhalf G7b9 Cm Cm",
  am = "Am E7 Am Am",
  vamp = "Dm7 Dm7 Dm7 Dm7",
  c = "C C C C",
  blues = "A7 D7 A7 E7";
export const workshops: Record<string, Unit[]> = {
  navigation: [
    study(
      "CAGED · un acorde en cuatro posiciones",
      0,
      c,
      "Una forma es una referencia para encontrar intervalos. En la afinación estándar, toma las tres cuerdas agudas de las formas C, A, E y D. La forma G comparte dos voces con la de A y duplica la fundamental en las tres primeras cuerdas. Aquí la omitimos. Encuentra la fundamental, después la tercera y por último la quinta. El orden de las voces cambia aunque la función se mantenga.",
      "¿En qué compás está la fundamental en el bajo de la tríada?",
      "En el segundo compás, la forma A tiene {C} abajo. El primero y el cuarto comparten inversión y están separados por una octava.",
      "Usa dos inversiones vecinas. Contesta al arpegio con la misma tríada tocada en bloque.",
      [
        "Tres bajos",
        "Canta el bajo {G}–{C}–{E}–{G}. Sigue las formas C, A, E y D en las cuerdas 3, 2 y 1.",
        "G3+C4+E4|C4+E4+G4|E4+G4+C5|G4+C5+E5",
        undefined,
        [1, 2, 3],
      ],
      [
        "Ver dentro de la forma",
        "Desarma cada inversión desde el bajo. Compara los grados 5–1–3, 1–3–5 y 3–5–1.",
        "G3 C4 E4 -|C4 E4 G4 -|E4 G4 C5 -|G4 C5 E5 -",
        undefined,
        [1, 2, 3],
      ],
      [
        "Puentes de escala",
        "Intercala {D} entre fundamental y tercera y {F} entre tercera y quinta. Retíralos en la segunda vuelta.",
        "C4 D4 E4 G4|E4 F4 G4 C5|G4 F4 E4 D4|C4 G3 E3 C3",
      ],
      [
        "Una forma por acorde",
        "Sigue la línea superior {G}–{A}–{B}–{C} sin perseguir las fundamentales con la mano.",
        "C4+E4+G4 . E4 G4|C4+F4+A4 . F4 A4|D4+G4+B4 . G4 B4|E4+G4+C5 - G4 C5",
        "C F G C",
      ],
    ),
    study(
      "Arpegios verticales, horizontales y diagonales",
      9,
      "Am Am Am Am",
      "El mismo arpegio puede cruzar cuerdas dentro de una posición o recorrer una cuerda con varios cambios de mano. Para la diagonal, cambia de cuerda y de posición en una nota de apoyo. Compara en la tablatura cuántas veces desplazas el índice.",
      "¿Qué recorrido reduce los cambios de posición y cuál te permite deslizar entre las notas?",
      "La ruta vertical aprovecha varias cuerdas para mantener la mano en una zona. La horizontal conserva la cuerda y permite unir las notas con un slide.",
      "Haz una pregunta en una cuerda y responde en tres. Conserva el ritmo aunque cambie el recorrido.",
      [
        "Vertical",
        "Localiza {A}–{C}–{E} en cuerdas vecinas. Prueba la zona de los trastes 5 a 8 en la tonalidad original.",
        "A3 C4 E4 A4|C5 A4 E4 C4|A3 E4 C5 A4|E4 C4 A3 -",
      ],
      [
        "Horizontal",
        "Recorre la tercera cuerda. Anticipa el cambio de posición antes de la siguiente nota.",
        "A3 C4 E4 C4|A3 C4 E4 G4|E4 C4 A3 C4|E4 C4 A3 -",
        undefined,
        [3],
      ],
      [
        "Diagonal",
        "Compara las posiciones al subir dos octavas. Haz una pausa en la octava central para preparar la mano.",
        "A2 C3 E3 A3|C4 E4 A4 C5|A4 E4 C4 A3|E3 C3 A2 -",
      ],
      [
        "Cambios con destino",
        "Sal del arpegio de menor, toca la tercera de la dominante y vuelve a la fundamental por semitono.",
        "A3 C4 E4 A4|B4 G#4 E4 G#4|A4 E4 C4 A3|C4 B3 A3 -",
        am,
      ],
    ),
    study(
      "Saltos y notas comunes",
      0,
      turn,
      "Una nota común funciona como pivote. Conserva su altura mientras cambia el bajo y escucha cómo adquiere otro grado. Separar las voces deja una cuerda intermedia que debes apagar con ambas manos.",
      "¿Qué función tiene {E} sobre {C}maj7 y cuál tiene sobre {A}m7?",
      "{E} es tercera mayor de {C} y quinta justa de {A}. Canta la misma altura mientras escuchas cambiar el bajo.",
      "Restringe la mano a cinco trastes. Mantén una nota al cambiar de acorde y mueve solo la otra.",
      [
        "Pivote",
        "Sostén {E} primero como tercera y luego como quinta. Sigue su descenso a {D}.",
        "C3+E4|A2+E4|D3+F4|G2+D4",
      ],
      [
        "Salto alternado",
        "Toca el bajo con el pulgar y la voz superior con otro dedo. Evita que suenen las cuerdas de en medio.",
        "C3 E4 G3 E4|A2 E4 C3 E4|D3 F4 A3 F4|G2 D4 B2 D4",
      ],
      [
        "Dos rutas",
        "Activa el salto obligatorio en dobles notas. Compara la separación y el movimiento para llegar al siguiente par.",
        "C3+E4 G3+B3|A2+E4 E3+C4|D3+F4 A3+C4|G2+D4 F3+B3",
      ],
      [
        "Acordes y respuesta",
        "Ataca dos voces en el primer pulso y completa el compás con la línea superior.",
        "C3+E4 . G4 E4|A2+E4 . C4 B3|D3+F4 . E4 D4|G2+D4 . B3 C4",
      ],
    ),
  ],
  development: [
    study(
      "Secuencias por terceras y cuartas",
      0,
      ii,
      "Una secuencia conserva una regla mientras cambia la nota de partida. Al recorrer terceras diatónicas alternan distancias de tres y cuatro semitonos. En la respuesta, rompe la regla para llegar a la tercera de la tónica.",
      "¿En qué par cambia el tamaño de la tercera aunque el dibujo melódico se repita?",
      "{D}–{F} y {E}–{G} abarcan tres semitonos. El primer cambio aparece en {F}–{A}, que abarca cuatro.",
      "Construye dos pares por compás y rompe la secuencia al entrar en la tónica.",
      [
        "Terceras ascendentes",
        "Canta la primera nota de cada pareja y toca la segunda.",
        "D4 F4 E4 G4|F4 A4 G4 B4|A4 C5 B4 D5|C5 G4 E4 -",
      ],
      [
        "Invertir el orden",
        "Conserva las parejas y comienza por la nota de arriba. Escucha el acento nuevo.",
        "F4 D4 G4 E4|A4 F4 B4 G4|C5 A4 D5 B4|G4 E4 C4 -",
      ],
      [
        "Abrir a cuartas",
        "Compara el salto de {F} a {B} con las demás cuartas. Ese tritono pertenece al dominante.",
        "D4 G4 E4 A4|F4 B4 G4 C5|A4 D5 G4 C5|E4 A4 G4 -",
      ],
      [
        "Salir de la regla",
        "Detén la secuencia al final del dominante. Canta la tercera de llegada durante el silencio.",
        "D4 F4 E4 G4 A4 - . .|F4 A4 G4 B4 D5 B4 F4 .|E4 - G4 A4 G4 - . .|E4 D4 C4 - - - . .",
      ],
    ),
    study(
      "Enclosures · rodear la tercera",
      0,
      ii,
      "La tercera de la tónica es el destino. Su vecino superior está un semitono arriba y el inferior cromático un semitono abajo. Si cambias el orden de los vecinos también inviertes la dirección del último movimiento.",
      "¿Cuál de los dos vecinos te permite entrar a la tercera desde abajo?",
      "{D#} está un semitono debajo de {E}. En el enlace 2–3 de la tercera versión, el orden {F}–{D#}–{E} permite subir al objetivo.",
      "Elige una tercera distinta. Cántala antes de tocar sus dos vecinos y resuelve en el primer pulso.",
      [
        "Desde arriba",
        "Retén la séptima del dominante en el oído y bájala medio tono.",
        "D4 F4 A4 C5|B4 G4 D4 F4|E4 - G4 B4|G4 E4 C4 -",
      ],
      [
        "Desde abajo",
        "Sustituye el último ataque por la aproximación cromática inferior.",
        "D4 F4 A4 C5|B4 G4 D4 D#4|E4 - G4 B4|G4 E4 C4 -",
      ],
      [
        "Dos direcciones",
        "Rodea {E} con {F} y {D#}. En el cuarto compás invierte ese orden.",
        "D4 F4 A4 C5|B4 - G4 - D4 - F4 D#4|E4 - G4 B4|D#4 F4 E4 -",
      ],
      [
        "Nuevo destino",
        "Ahora rodea {C}, la tercera de {A}m. Escucha la diferencia entre una tercera mayor y una menor.",
        "B3 D4 F4 A4|G#4 E4 C#4 B3|C4 - E4 G4|E4 B3 C4 -",
        "Bhalf E7 Am Am",
      ],
    ),
    study(
      "Desplazar el acento sin perder el pulso",
      2,
      vamp,
      "Una célula de tres corcheas vuelve a empezar en lugares distintos dentro del 4/4. El bajo conserva el pulso. Si dejas dos corcheas libres tras dos células, el patrón vuelve a empezar sobre el uno.",
      "¿Dónde cae el segundo grupo de tres si el primero empieza en el uno?",
      "El segundo grupo empieza en el contratiempo del dos. Cuenta «uno y dos» y acentúa la siguiente «y».",
      "Marca negras con el pie. Improvisa dos grupos de tres corcheas y usa el último pulso para respirar.",
      [
        "Pulso estable",
        "Primero marca cuatro negras. Sitúa la tercera menor en el segundo pulso.",
        "D4 F4 A4 F4|D4 F4 A4 F4|D4 F4 A4 C5|A4 F4 D4 -",
      ],
      [
        "Tres más tres más dos",
        "Acentúa cada {D} y deja libre el cuarto pulso.",
        "D4 F4 A4 D4 F4 A4 . .|D4 F4 A4 D4 F4 A4 . .|D4 F4 C5 D4 F4 C5 . .|D4 - - - . . . .",
      ],
      [
        "Entrada tardía",
        "Desplaza la misma llamada una corchea. Compara el ataque contra el metrónomo.",
        " . D4 F4 A4 D4 F4 A4 .|. D4 F4 A4 D4 F4 A4 .|. D4 F4 C5 D4 F4 C5 .|. D4 - - - . . .",
      ],
      [
        "Respuesta con acordes",
        "Responde al grupo con dos notas simultáneas. Mantén secos los contratiempos.",
        "D4 F4 A4 D4 F4 A4 . .|. F4+C5 . . . E4+B4 . .|D4 F4 C5 D4 F4 C5 . .|. F4+C5 . E4+B4 D4+A4 - . .",
      ],
    ),
  ],
  colors: [
    study(
      "Menores paralelas · dos grados móviles",
      9,
      "Am Am Am Am",
      "La tríada menor se conserva. La sexta distingue eólico de dórico. La séptima distingue menor natural de armónica. En la menor melódica de jazz ambas se elevan y pueden mantenerse al descender. Escucha los grados sobre una tríada sin séptima para no imponer el color.",
      "Si subes solo la sexta, ¿qué grado sigue a un tono de la tónica?",
      "La séptima menor, {G}. Se mantiene tanto en eólico como en dórico. Al subirla también, aparece la sensible.",
      "Usa la misma frase dos veces. Cambia un solo grado y termina en la misma nota para aislar el efecto.",
      [
        "Eólico",
        "Memoriza la curva {E}–{F}–{G}–{A}. Cuenta desde la quinta hasta la tónica.",
        "A3 C4 E4 -|E4 F4 G4 A4|A4 G4 F4 E4|C4 B3 A3 -",
      ],
      [
        "Dórico",
        "Sube la sexta. Deja la séptima menor en su sitio y escucha la distancia entre ellas.",
        "A3 C4 E4 -|E4 F#4 G4 A4|A4 G4 F#4 E4|C4 B3 A3 -",
      ],
      [
        "Menor armónica",
        "Vuelve a la sexta menor. Eleva la séptima y canta la segunda aumentada que aparece.",
        "A3 C4 E4 -|E4 F4 G#4 A4|A4 G#4 F4 E4|C4 B3 A3 -",
      ],
      [
        "Menor melódica",
        "Combina sexta y séptima mayores. Comprueba dónde suena cada una como parte del acorde.",
        "A3 C4 E4 -|E4 F#4 G#4 A4|A4 G#4 F#4 E4|C4 B3 A3 -",
        "Am AmM7 Am6 Am",
      ],
    ),
    study(
      "Una pentatónica y tres dominantes",
      9,
      am,
      "En la tónica menor basta la pentatónica. En el dominante prueba primero tercera y séptima. La menor armónica de la tónica ofrece ♭9 y ♭13 sobre el V. La menor melódica de la tónica mantiene ♭13 pero recupera la novena natural.",
      "¿Qué cambia al comparar la novena menor con la natural sobre el mismo V7?",
      "{F} roza la fundamental {E} por semitono. {F#} queda a un tono. La ♭13, {C}, se mantiene en ambas versiones.",
      "Repite el primer y el tercer compás sin cambios. Inventa tres versiones del segundo y resuelve la sensible.",
      [
        "Marco pentatónico",
        "Escucha la séptima menor de la tónica. En el segundo compás localiza la tercera mayor del dominante.",
        "A3 C4 D4 E4|G#4 B4 D5 B4|A4 G4 E4 D4|C4 E4 A3 -",
      ],
      [
        "Frigio dominante",
        "Resuelve la ♭9 hacia la fundamental del dominante y la tercera hacia la tónica menor.",
        "A3 C4 D4 E4|F4 E4 C5 B4 D5 B4 E4 G#4|A4 G4 E4 D4|C4 E4 A3 -",
      ],
      [
        "Mixolidio ♭13",
        "Conserva {C}, pero acerca {F#} a {E} por tono. Compara con la versión anterior.",
        "A3 C4 D4 E4|F#4 E4 C5 B4 D5 B4 E4 G#4|A4 G4 E4 D4|C4 E4 A3 -",
      ],
      [
        "Cambiar en el V",
        "Alterna ♭9 y novena natural en dos dominantes. Anticipa la tónica al final del cuarto compás.",
        "A3 C4 E4 G4|F4 E4 D4 G#3|A3 C4 E4 A4|F#4 E4 C4 B3 G#3 A3 - -",
        "Am E7 Am E7",
      ],
    ),
    study(
      "Lidio dominante y escala alterada",
      0,
      ii,
      "Sobre el V, el lidio dominante aporta ♯11 y conserva quinta y novena naturales. Nace del cuarto grado de la menor melódica. La alterada nace del séptimo y permite ♭9, ♯9, ♭5 y ♭13. Una misma altura puede oírse como ♯11 o ♭5 según las otras voces.",
      "¿Qué escuchas si la quinta justa sigue presente junto al tritono de la fundamental?",
      "En el segundo ejemplo, {C#} se escucha como ♯11 y conduce a {D}. En el tercero, la quinta justa desaparece y esa misma altura se entiende como {Db}, quinta disminuida.",
      "Mantén tercera y séptima del dominante. Prueba ♯11 y después ♭9, resolviendo cada color por semitono.",
      [
        "Mixolidio",
        "Reconoce la cuarta justa de paso antes de la tercera en el dominante.",
        "F4 A4 C5 A4|G4 A4 C5 B4|C5 B4 G4 E4|D4 E4 C4 -",
      ],
      [
        "Lidio dominante",
        "Usa {D} menor melódica sobre {G}7. Oye {C#} subir a {D}, la quinta justa.",
        "F4 A4 C5 A4|G4 A4 C#5 D5|C5 B4 G4 E4|D4 E4 C4 -",
      ],
      [
        "Alterada",
        "Usa {Ab} menor melódica sobre {G}7. La ♭13 asciende a la tercera de la tónica.",
        "F4 A4 C5 A4|B4 Bb4 Ab4 G4 F4 Db4 F4 Eb4|E4 G4 B4 C5|G4 E4 C4 -",
        "Dm7 Galt CM7 CM7",
      ],
      [
        "Sustituto lidio",
        "Reutiliza {Ab} menor melódica sobre {Db}7. {G} pasa de fundamental a ♯11. Sigue la bajada del bajo.",
        "F4 A4 C5 A4|Ab4 G4 F4 Eb4|E4 G4 B4 C5|G4 E4 C4 -",
        "Dm7 Db7 CM7 CM7",
      ],
    ),
  ],
  timing: [
    study(
      "Llegar antes, a tiempo o después",
      0,
      ii,
      "La séptima del V desciende a la tercera del I. Si la tercera aparece al final del V, anticipa la llegada. Si mantienes la séptima sobre el I y la resuelves después, creas un retardo 4–3. En el ejemplo se rearticula la nota al cruzar la barra.",
      "¿El cambio del bajo coincide con la llegada melódica?",
      "Solo coinciden en la primera versión. En la segunda la melodía se adelanta una corchea y en la tercera llega un pulso después.",
      "Improvisa tres finales. Cambia solo el instante de llegada de la tercera y deja dos pulsos libres después.",
      [
        "En el uno",
        "Canta {F}–{E} justo cuando el bajo cambia del V al I.",
        "D4 F4 A4 C5|B4 G4 D4 F4|E4 - G4 B4|C5 G4 E4 -",
      ],
      [
        "Anticipación",
        "Adelanta {E} una corchea. Sobre el dominante es la trecena, después se convierte en tercera.",
        "D4 F4 A4 C5|B4 - G4 - D4 - F4 E4|E4 - G4 B4|C5 G4 E4 -",
      ],
      [
        "Retardo 4–3",
        "Toca {F} de nuevo sobre la tónica y espera un pulso. ¿Cuándo descansa la frase?",
        "D4 F4 A4 C5|B4 G4 D4 F4|F4 E4 G4 B4|C5 G4 E4 -",
      ],
      [
        "Dos voces",
        "Conserva la voz inferior al resolver el retardo superior. Aísla cada voz con la guitarra.",
        "F3+C4 A3+C4|F3+B3 B3+F4|C4+F4 C4+E4 G3+E4 -|E3+C4 - G3+B3 C4+E4",
        "Dm7 G7 C C",
      ],
    ),
    study(
      "iiø–V–i · resolver en menor",
      0,
      minor,
      "La quinta disminuida del iiø puede mantenerse como ♭9 del V. La tercera del dominante asciende medio tono y su séptima desciende un tono hacia la tercera menor. Compara con la resolución mayor, en la que esa segunda voz recorre solo medio tono.",
      "¿Qué distancia cambia al pasar del final mayor al menor?",
      "La séptima del dominante baja de {F} a {E} en mayor y de {F} a {Eb} en menor. La sensible {B} asciende a {C} en ambos casos.",
      "Toca primero las dos voces que resuelven. Después intercala la ♭9 sin mover el punto de llegada.",
      [
        "Referencia mayor",
        "Sigue la séptima del dominante al bajar un semitono.",
        "F3+C4|F3+B3|E3+C4|G3+E4",
        ii,
      ],
      [
        "Cambiar de modo",
        "Baja la tercera de llegada otro semitono. Observa el movimiento contrario de las voces.",
        "F3+C4|F3+B3|Eb3+C4|G3+Eb4",
      ],
      [
        "Pivote ♭9",
        "Sostén mentalmente {Ab} sobre los dos primeros acordes. Resuelve hacia {G}.",
        "D4 F4 C5 Ab4|Ab4 F4 B3 Ab4|G4 Eb4 D4 C4|Eb4 G4 C5 -",
      ],
      [
        "Dos destinos",
        "Haz oír primero la sensible que sube y después la séptima que cae sobre la tercera menor.",
        "D4 F4 Ab4 C5|B4 C5 B4 Ab4 G4 F4 D4 B3|C4 Eb4 G4 F4|Eb4 D4 C4 -",
      ],
    ),
    study(
      "Cadencia rota y retorno",
      0,
      "C G7 C C",
      "El V puede ir al vi. La sensible sigue subiendo y la séptima sigue bajando, pero el bajo cambia el significado de las mismas notas. En la menor relativa esas llegadas se convierten en tercera y quinta.",
      "¿Cómo podría cambiar el acorde sin que cambien las voces superiores?",
      "Las dos voces de llegada, {C} y {E}, pertenecen a I y a vi. El bajo de {A} cambia su función sin cambiar su altura.",
      "Haz que alguien elija I o vi para el tercer compás. Conserva las dos voces guía y cambia solo la respuesta final.",
      [
        "Reposo",
        "Canta las dos voces de los compases dos y tres sobre el bajo de tónica.",
        "G3+E4|B3+F4|C4+E4|G3+C4",
      ],
      [
        "Desvío al vi",
        "Repite exactamente las voces. Escucha la nueva fundamental en el bajo de la base.",
        "G3+E4|B3+F4|C4+E4|G3+C4",
        "C G7 Am C",
      ],
      [
        "Revelar el bajo",
        "Incluye la fundamental en la guitarra para que se entienda el desvío aun con la base apagada.",
        "C3+G3+E4|G2+B3+F4|A2+C4+E4|C3+G3+C4",
        "C G7 Am C",
      ],
      [
        "Volver por el V",
        "Toca la misma resolución dos veces. La primera aterriza sobre vi y la segunda sobre I.",
        "B3+F4 . D4 B3|C4+E4 . E4 A4|B3+F4 . D4 B3|C4+E4 - G3 C4",
        "G7 Am G7 C",
      ],
    ),
  ],
  harmony: [
    study(
      "Estructuras superiores sobre el dominante",
      0,
      ii,
      "Una tríada sobre un bajo distinto puede describir tensiones con una forma conocida. Sobre {G}7, {A} mayor aporta 9, ♯11 y 13. {Ab} menor aporta ♭9, tercera mayor por enarmonía y ♭13. La base conserva el tritono que identifica al dominante.",
      "¿Qué grado de la tríada mayor se convierte en ♯11 sobre el bajo dominante?",
      "La tercera de la tríada de {A} mayor es {C#}. Está seis semitonos por encima de {G} y funciona como ♯11.",
      "Alterna una tríada brillante y otra alterada en el V. Termina las dos frases en la misma tercera del I.",
      [
        "Escuchar el soporte",
        "Toca solo las guías. Canta la séptima que desciende a la tercera de la tónica.",
        "F3+C4|F3+B3|E3+B3|E3+C4",
      ],
      [
        "Tríada de II mayor",
        "Arpegia {A} mayor sobre {G}7. Detente en {C#} y resuelve por semitono hacia {C}.",
        "D4 F4 A4 C5|A4 C#5 E5 C#5|C5 B4 G4 E4|D4 E4 C4 -",
      ],
      [
        "Tríada de ♭II menor",
        "Arpegia {Ab} menor en el V. Escucha cómo {Eb} conduce a {E}.",
        "D4 F4 A4 C5|Ab4 B4 Eb5 Eb4|E4 G4 B4 C5|G4 E4 C4 -",
        "Dm7 Galt CM7 CM7",
      ],
      [
        "Bloque y respuesta",
        "Toca la tríada superior en bloque y contesta con una línea que libere la tensión.",
        "F3+C4 . A3 C4|A3+C#4+E4 . E4 C#4|C4+E4+G4 . B3 C4|G3+B3+E4 - . .",
      ],
    ),
    study(
      "Disminuido simétrico y sustituto tritonal",
      0,
      ii,
      "Al quitar la fundamental de {G}7♭9 quedan {B}, {D}, {F} y {Ab}. Son terceras menores consecutivas. Desplazar el conjunto tres semitonos mantiene las mismas clases de altura. El sustituto {Db}7 comparte el tritono, aunque cambia el bajo.",
      "¿Cuál de las cuatro notas del disminuido resuelve medio tono hacia la quinta de la tónica?",
      "{Ab}, la ♭9 del dominante, baja a {G}. Compruébalo repitiendo los compases 2–3 del primer ejemplo.",
      "Cambia el bajo de la dominante sin cambiar sus dos guías. Luego añade una nota que revele qué bajo elegiste.",
      [
        "Dominante sin raíz",
        "Encuentra la ♭9 al final del arpegio y bájala un semitono.",
        "D4 F4 A4 C5|B3 D4 F4 Ab4|G4 E4 C4 B3|C4 - . .",
        "Dm7 G7b9 CM7 CM7",
      ],
      [
        "Rotar por terceras",
        "Comienza la segunda célula tres semitonos más arriba. Comprueba las notas comunes.",
        "F4 A4 C5 A4|B3 D4 F4 Ab4 D4 F4 Ab4 B4|C5 G4 E4 D4|C4 - . .",
        "Dm7 G7b9 CM7 CM7",
      ],
      [
        "Mismo tritono, otro bajo",
        "Canta las guías {B} y {F}. Sobre el sustituto se intercambian tercera y séptima por enarmonía.",
        "F3+C4|F3+B3|E3+C4|E3+B3",
        "Dm7 Db7 CM7 CM7",
      ],
      [
        "Descenso cromático",
        "Traza las fundamentales {D}–{Db}–{C} y deja que la melodía suba al resolver.",
        "D3+F3+C4 . A3 C4|Db3+F3+B3 . Ab3 B3|C3+E3+C4 . G3 B3|C4 - . .",
        "Dm7 Db7 CM7 CM7",
      ],
    ),
    study(
      "Voicings · cerrado, drop 2 y drop 3",
      0,
      "CM7 CM7 CM7 CM7",
      "Numera las voces desde la más aguda. En {C}maj7 cerrado, de grave a agudo, tienes {C}–{E}–{G}–{B}. Drop 2 baja {G} una octava. Drop 3 baja {E}. La melodía permanece arriba. Los tres primeros ejemplos arpegian las voces para comparar registros sin forzar una postura cerrada.",
      "¿Por qué la misma nota sigue arriba aunque cambie la inversión?",
      "La voz superior {B} es la primera contando desde arriba. En drop 2 se desplaza la segunda y en drop 3 la tercera. La primera conserva su registro.",
      "Elige una nota superior y dos bajos posibles. Toca cada disposición en arpegio antes de intentar el bloque.",
      [
        "Orden cerrado",
        "Canta la nota más alta. Cada pareja consecutiva es una tercera.",
        "C4 E4 G4 B4|B4 G4 E4 C4|C4 E4 G4 B4|B4 - . .",
      ],
      [
        "Drop 2",
        "Mueve la segunda voz contando desde arriba. Comienza ahora por la quinta.",
        "G3 C4 E4 B4|B4 E4 C4 G3|G3 C4 E4 B4|B4 - . .",
      ],
      [
        "Drop 3",
        "Baja la tercera voz. Escucha el espacio grande entre el bajo y la siguiente voz.",
        "E3 C4 G4 B4|B4 G4 C4 E3|E3 C4 G4 B4|B4 - . .",
      ],
      [
        "Enlace en drop 2",
        "Compara las dos primeras posiciones. Baja el bajo y la melodía mientras retienes las dos voces centrales.",
        "A3+D4+F4+C5|G3+D4+F4+B4|G3+C4+E4+B4|G3+C4+E4+B4",
        ii,
      ],
    ),
  ],
  solos: [
    study(
      "Un solo en cuatro frases",
      0,
      turn,
      "Un solo puede crecer sin sumar escalas. Conserva tres puntos de referencia: un ritmo, una dirección y una nota larga. Repite la primera célula, desplázala y reserva la nota más aguda para la tercera frase. El último compás debe dejar claro cómo empieza la siguiente vuelta.",
      "¿Qué parte del motivo original reconoces después del cambio de acorde?",
      "En las dos primeras versiones siguen presentes el ascenso de tres notas y el reposo en la última, aunque cambien las alturas y el comienzo rítmico.",
      "Escribe cuatro compases propios. Repite, desplaza, alcanza un único punto alto y deja espacio para volver al inicio.",
      [
        "Presentar",
        "Canta el gesto de tres notas. Repite el ritmo dando a cada acorde su propia tercera.",
        "E4 G4 B4 - . . . .|C4 E4 G4 - . . . .|F4 A4 C5 - . . . .|B3 D4 F4 - . . . .",
      ],
      [
        "Desarrollar",
        "Empieza la segunda frase a contratiempo. Mantén la nota larga como firma del motivo.",
        "E4 G4 B4 - . . G4 E4|. C4 E4 G4 - . E4 C4|F4 A4 C5 - . . A4 F4|B3 D4 F4 - . . . .",
      ],
      [
        "Construir el punto alto",
        "Guarda {E} agudo para la novena de ii y baja por grados hacia el dominante.",
        "E4 G4 B4 - . . G4 E4|. C4 E4 G4 - A4 B4 C5|F4 A4 C5 E5 - D5 C5 A4|B4 A4 G4 F4 . . . .",
      ],
      [
        "Cerrar el círculo",
        "En la última corchea toca la séptima del V. Comprueba en bucle si resuelve sobre el primer ataque.",
        "E4 G4 B4 - . . G4 E4|. C4 E4 G4 - A4 B4 C5|F4 A4 C5 E5 - D5 C5 A4|B4 - A4 G4 . . D4 F4",
      ],
    ),
    study(
      "Del blues al funk · tocar con el silencio",
      9,
      blues,
      "La pentatónica menor da unidad. La tercera mayor de cada dominante perfila los cambios. Acortar ataques, desplazar acentos y responder con dobles notas convierte una misma idea en acompañamiento rítmico. Prueba una base blues y después una funk en el transporte.",
      "¿Qué notas distinguen al IV7 del I7 aunque conserves el mismo ritmo?",
      "En {A}7 las guías son {C#} y {G}. En {D}7 son {F#} y {C}. Cada altura puede conectarse a la nueva pareja bajando un semitono.",
      "Improvisa en los huecos. Limita la respuesta a dos ataques por compás y termina en una tercera mayor.",
      [
        "Llamada de blues",
        "Desliza mentalmente la tercera menor hacia la mayor. Repite el gesto una cuarta arriba.",
        "A3 C4 C#4 E4 - . . .|D4 F4 F#4 A4 - . . .|A3 C4 C#4 E4 - . . .|E4 G4 G#4 B4 - . . .",
      ],
      [
        "Respuesta corta",
        "Entra después del primer pulso y corta el sonido al llegar al cuarto.",
        " . . C4 C#4 E4 G4 . .|. . F4 F#4 A4 C5 . .|. . C4 C#4 E4 G4 . .|. . G4 G#4 B4 D5 . .",
      ],
      [
        "Contratiempos funk",
        "En cada pareja ataca tercera y séptima. Alterna dos posiciones del mismo tritono.",
        " . C#4+G4 . . . G3+C#4 . .|. C4+F#4 . . . F#3+C4 . .|. C#4+G4 . . . G3+C#4 . .|. D4+G#4 . . . G#3+D4 . .",
      ],
      [
        "Integrar línea y corte",
        "Contesta con las guías en el último contratiempo. Deja salir el bajo en el primer pulso.",
        " . . A3 C4 C#4 . . C#4+G4|. . D4 F4 F#4 . . C4+F#4|. . A3 C4 C#4 . . C#4+G4|. . E4 G4 G#4 . . D4+G#4",
      ],
    ),
    study(
      "Rearmonizar una melodía sin perderla",
      0,
      "C Am F G7",
      "Una misma nota cambia de función si mueves el bajo. La línea {E}–{E}–{F}–{D} se oye primero con tríadas, después sobre séptimas y finalmente con una dominante secundaria. Comprueba la función de la melodía antes de añadir cada voz interior.",
      "¿En qué compás deja de ser quinta la segunda nota para convertirse en novena?",
      "En el segundo compás. {E} es quinta de {A}m y novena de {D}m7. Compara las dos primeras etapas sin cambiar el tempo.",
      "Elige cuatro notas de una canción. Mantén su ritmo y cambia solo el segundo acorde. Verifica la resolución sin la base.",
      [
        "Contorno",
        "Canta las cuatro notas largas antes de tocar. El segundo {E} es quinta de {A}m.",
        "E4|E4|F4|D4",
      ],
      [
        "Mover el bajo",
        "Escucha el segundo {E} como novena de {D}m7. La melodía no se mueve.",
        "E4|E4|F4|D4",
        "CM7 Dm7 FM7 G7",
      ],
      [
        "Dominante secundario",
        "Usa {A}7 para llegar a {D}m7. Busca en la base la tercera que sube a la nueva fundamental.",
        "E4|E4|F4|D4",
        "CM7 A7 Dm7 G7",
      ],
      [
        "Chord melody",
        "Apaga la base. Mantén la voz superior y conecta la tercera del dominante secundario con la fundamental de ii.",
        "C3+B3+E4|A2+C#4+E4|D3+D4+F4|G2+B3+D4",
        "CM7 A7 Dm7 G7",
      ],
    ),
  ],
};

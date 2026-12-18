import { midi, pitchClass, values } from "./masterworks";
import type { Attack, Example } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
import type { StyleId } from "./style-backing";
import type { Technique } from "./components/model";

// Complete studies for the workshops of levels 3 to 7. One line per bar:
//   chords | pitches:value/technique …
// Several chords share the bar equally. Techniques: h hammer-on, p pull-off,
// s slide from the previous note, b1 b2 bend in semitones, r2 bend and release,
// v vibrato, m palm mute, x dead note, k short note.
const qualities: Record<string, HarmonySpan["quality"]> = {
  "": "major",
  m: "minor",
  "7": "7",
  m7: "m7",
  maj7: "maj7",
  "7alt": "7alt",
  "7b9": "7b9",
  m7b5: "m7b5",
  m6: "m6",
  dim: "dim",
  dim7: "dim7",
  aug: "aug",
  mMaj7: "mMaj7",
};
type Feel = { key: string; style: StyleId; tempo: number; meter?: number };

function technique(code: string, rising: boolean): Technique {
  const t: Technique = {};
  for (const [, letter, size] of code.matchAll(/([a-z])(\d?)/g)) {
    if (letter === "v") t.vibrato = true;
    else if (letter === "m") t.palm = true;
    else if (letter === "h") t.articulation = "hammer-on";
    else if (letter === "p") t.articulation = "pull-off";
    else if (letter === "s") t.articulation = rising ? "slide-up" : "slide-down";
    else if (letter === "x") t.articulation = "dead";
    else if (letter === "k") t.articulation = "staccato";
    else if (letter === "b" || letter === "r") {
      t.articulation = letter === "b" ? "bend" : "bend-release";
      t.bend = Number(size);
    } else throw new Error("Técnica desconocida " + code);
  }
  return t;
}

export function compose(title: string, intention: string, feel: Feel, text: string): Example {
  const meter = feel.meter ?? 4;
  const attacks: Attack[] = [];
  const chords: HarmonySpan[] = [];
  const lines = text.trim().split("\n");
  lines.forEach((line, i) => {
    const [symbols, music] = line.split("|").map((x) => x.trim());
    const here = symbols.split(/\s+/);
    here.forEach((symbol, j) => {
      const [, root, suffix] = symbol.match(/^([A-G][b#]?)(.*)$/)!;
      if (!qualities[suffix]) throw new Error(title + " · " + symbol);
      const width = (meter * 480) / here.length;
      chords.push({
        root: pitchClass(root),
        quality: qualities[suffix],
        start: i * meter * 480 + j * width,
        end: i * meter * 480 + (j + 1) * width,
        origin: "pedagogical",
        ...(/^dim/.test(suffix) && root.endsWith("b") && { lowered: true }),
      });
    });
    let beat = i * meter;
    for (const token of music.split(/\s+/)) {
      const [body, code] = token.split("/");
      const [pitches, value] = body.split(":");
      const duration = values[value];
      if (!duration) throw new Error(title + " · " + token);
      if (pitches !== "r") {
        const notes = pitches.split("+").map(midi);
        const before = attacks.at(-1)?.notes[0] ?? notes[0];
        attacks.push({
          notes,
          beat,
          duration,
          ...(code && { technique: technique(code, notes[0] > before) }),
        });
      }
      beat += duration;
    }
    if (Math.abs(beat - (i + 1) * meter) > 1e-6) throw new Error(title + " · compás " + (i + 1));
  });
  return {
    title,
    intention,
    attacks,
    chords,
    meter,
    root: pitchClass(feel.key),
    beats: lines.length * meter,
    style: feel.style,
    tempo: feel.tempo,
  };
}

/** One study per unit, in the order of each workshop. */
export const advancedStudies: Record<string, Example[]> = {
  navigation: [
    compose(
      "Subir por el mástil con tríadas",
      "Cada compás empieza con una tríada en las cuerdas agudas y la melodía sale de su nota más alta. Esa nota sube de {E} a {C} a lo largo del estudio. Busca siempre la tríada más cercana y deja que la mano avance con la melodía.",
      { key: "C", style: "pop", tempo: 92 },
      `
      C | G3+C4+E4:q. D4:e E4:e/h G4:e E4:q
      F | A3+C4+F4:q. G4:e A4:q F4:q
      C | C4+E4+G4:q. A4:e G4:e/p E4:e G4:q
      G | B3+D4+G4:q. A4:e B4:e/h A4:e/p G4:q
      Am | C4+E4+A4:q. B4:e C5:h/v
      F | C4+F4+A4:q C5:q A4:q F4:q
      G | D4+G4+B4:q. C5:e D5:e/h C5:e/p B4:q
      C | E4+G4+C5:h. r:q`,
    ),
    compose(
      "El arpegio dentro de la frase",
      "El bajo recorre el ciclo de quintas de {A} menor y cada arpegio empieza cerca de donde terminó el anterior, nunca a más de tono y medio. Sube en un acorde y baja en otro. Así el arpegio deja de sonar a ejercicio.",
      { key: "A", style: "swing", tempo: 112 },
      `
      Am7 | A3:e C4:e E4:e G4:e A4:e G4:e E4:e C4:e
      Dm7 | D4:e F4:e A4:e C5:e A4:e/p F4:e D4:q
      G7 | B3:e D4:e F4:e G4:e B4:q F4:e D4:e/p
      Cmaj7 | E4:q. G4:e B4:h/v
      Fmaj7 | A4:e C5:e E5:e C5:e F4:e A4:e C5:q
      Bm7b5 | D5:e B4:e A4:e F4:e D4:t F4:t A4:t B4:q/h
      E7b9 | G#4:e B4:e D5:e B4:e F4:e E4:e D4:e B3:e
      Am7 | C4:q. A3:e E4:h/v`,
    ),
    compose(
      "Décimas y respuestas",
      "El bajo y la melodía forman décimas: {C}–{E}, {A}–{C}, {D}–{F} y {G}–{B}. Las cuerdas de en medio responden con la quinta y la séptima. Pulsa el bajo con el pulgar y evita que suene la cuerda que saltas.",
      { key: "C", style: "ballad", tempo: 76 },
      `
      Cmaj7 | C3+E4:q G3:e B3:e E4:q D4:q
      Am7 | A2+C4:q E3:e G3:e C4:e D4:e/h E4:q/v
      Dm7 | D3+F4:q A3:e C4:e F4:q E4:q
      G7 | G2+B3:q D3:e F3:e B3:e C4:e/h D4:q
      Em7 | E3+G4:q B3:e D4:e G4:h/v
      A7 | A2+C#4:q E3:e G3:e C#4:q E4:q
      Dm7 G7 | D3+F4:q A3:e C4:e G2+B3:q D3:e F3:e
      Cmaj7 | C3+E4:h G3+B3+E4:h`,
    ),
  ],
  development: [
    compose(
      "La secuencia que se rompe",
      "Las terceras en semicorcheas crean una expectativa y cada final la contradice. Acentúa la primera nota de cada pareja. En el sexto compás, la línea baja por tensiones de {G}7 hasta su tercera, {B}, y resuelve en {C}.",
      { key: "C", style: "fusion", tempo: 92 },
      `
      Dm7 | D4:s F4:s E4:s G4:s F4:e A4:e r:e G4:s B4:s A4:e C5:e
      G7 | B4:s D5:s C5:s B4:s/p A4:e G4:e r:e F4:e D4:q
      Cmaj7 | E4:e. G4:s B4:e D5:e r:e C5:e B4:e/p G4:e
      A7b9 | C#5:e Bb4:e G4:e E4:e r:e Bb3:e C#4:e E4:e
      Dm7 | F4:s A4:s G4:s B4:s A4:e C5:e r:e B4:s D5:s C5:e E5:e
      G7alt | Eb5:e C#5:e B4:e G#4:e F4:e Eb4:e C#4:e B3:e
      Cmaj7 | C4:q. E4:e G4:e A4:e/h B4:q
      Cmaj7 | D5:q. B4:e/p G4:h/v`,
    ),
    compose(
      "Rodear para llegar",
      "Cada llegada espera a su vecina superior y a la inferior. En el primer compás el objetivo es {B}; en el segundo, {G#}; en el tercero, {C}. Toca el rodeo ligero y deja caer el peso en la llegada.",
      { key: "A", style: "swing", tempo: 138 },
      `
      Bm7b5 | r:e C5:e Bb4:e B4:e A4:e F4:e D4:e F4:e
      E7b9 | A4:e G4:e G#4:e B4:e D5:t C5:t B4:t A4:e G#4:e
      Am7 | D5:e B4:e C5:e E5:e D5:e C5:e/p A4:e G4:e
      Am7 | E4:q. G4:e A4:h/v
      Dm7 | r:e G4:e E4:e F4:e A4:e C5:e E5:e C5:e
      G7 | C5:e Bb4:e B4:e G4:e F4:e D4:e F4:e Eb4:e
      Cmaj7 | E4:e G4:e B4:e D5:e r:e F4:e Eb4:e E4:e/h
      E7b9 | r:e F4:e E4:e D4:e B3:e D4:e G#4:q`,
    ),
    compose(
      "Grupos de tres sobre cuatro",
      "La célula tiene tres semicorcheas, así que su acento se desplaza hasta encontrarse con el cuarto pulso. Marca negras con el pie. En la segunda mitad el mismo desplazamiento pasa a corcheas con puntillo.",
      { key: "D", style: "funk", tempo: 92 },
      `
      Dm7 | D4:s F4:s G4:s D4:s F4:s G4:s D4:s F4:s G4:s D4:s F4:s G4:s A4:q
      Dm7 | r:e C5:e A4:e G4:s A4:s/h C5:e A4:e/p r:q
      G7 | B4:s A4:s G4:s B4:s A4:s G4:s B4:s A4:s G4:s F4:s D4:s F4:s G4:q
      G7 | r:e F4:e D4:e C4:s D4:s/h F4:q r:q
      Dm7 | F4+A4:e. F4+A4:e. F4+A4:e. F4+A4:e. F4+A4:q
      Dm7 | E4+G4:e. E4+G4:e. E4+G4:e D4+F4:h
      G7 | F4:e. B4:e. D5:e. B4:e. D5:q
      Dm7 | C5:e A4:e/p F4:e D4:e D4:h/v`,
    ),
  ],
  colors: [
    compose(
      "Tres menores en cinco por cuatro",
      "Cuenta tres más dos. {F#} da el color dórico sobre {D}7, {F} lo oscurece en el quinto compás y {G#} aparece al final para volver a {A}. Un solo grado cambia cada vez.",
      { key: "A", style: "fusion", tempo: 112, meter: 5 },
      `
      Am7 | A3:e C4:e E4:e A4:e G4:e F#4:e E4:q D4:q
      D7 | F#4:q. E4:e D4:q C4:e D4:e/h E4:q
      Am7 | A3:e C4:e E4:e A4:e B4:e C5:e/h B4:q/p G4:q
      D7 | A4:q. F#4:e E4:q r:h
      Fmaj7 | A4:e C5:e E5:e C5:e A4:e G4:e F4:q E4:q
      G | B4:q. A4:e/p G4:q D4:e E4:e/h G4:q
      Am7 | E4:e G4:e A4:e/h C5:e B4:e G4:e F#4:q E4:q
      E7b9 | G#4:q. B4:e D5:q B4:h/v`,
    ),
    compose(
      "Blues menor con tres dominantes",
      "Doce compases. Los bends de {G} y {D} cantan la tónica y la quinta: escucha la altura de llegada antes de empujar. Los compases nueve y diez preparan el regreso y el último usa la escala alterada de {E}.",
      { key: "A", style: "blues", tempo: 84 },
      `
      Am7 | r:e E4:e G4:q/b2 A4:e G4:e/p E4:q
      Dm7 | D4:e F4:e A4:q/v r:h
      Am7 | r:e E4:e G4:q/b2 C5:e A4:e G4:e/p E4:e
      Am7 | D4:q/b2 C4:e A3:e r:h
      Dm7 | r:e A4:e C5:q/b2 A4:e F4:e D4:q
      Dm7 | F4:t G4:t/h A4:t C5:q A4:h/v
      Am7 | G4:q/r2 E4:e C4:e A3:q r:q
      Am7 | r:h E4:e G4:e A4:e C5:e
      F7 | Eb5:q C5:e A4:e F4:q A4:q
      E7b9 | G#4:e B4:e D5:e B4:e F4:e E4:e D4:e G#3:e
      Am7 | A3:e C4:e D4:e Eb4:e/h G4:e E4:e A4:q/v
      E7alt | G4:e F4:e D4:e C4:e Bb3:q G#3:q`,
    ),
    compose(
      "Del lidio al alterado",
      "{Db}7 sustituye a {G}7 y su ♯11 es {G}, la nota que los une. Los dos dominantes alterados resuelven por semitono: {C#} sube a {D} y {F} baja a {E}. El final se queda en {G} tras rozar la ♯11 de {C}.",
      { key: "C", style: "swing", tempo: 116 },
      `
      Dm7 | r:e F4:e A4:e C5:e E5:q. C5:e
      Db7 | B4:e Ab4:e G4:e F4:e Eb4:e F4:e G4:e B4:e
      Cmaj7 | B4:q. G4:e E4:h/v
      A7alt | r:e C#4:e F4:e G4:e Bb4:t G4:t F4:t Eb4:e C#4:e
      Dm7 | D4:e F4:e A4:e E4:e F4:q r:e A4:e
      G7alt | Bb4:e Ab4:e B4:e Eb5:e Db5:e B4:e Ab4:e F4:e
      Cmaj7 | E4:e G4:e D5:q B4:e A4:e/p G4:q
      Cmaj7 | F#4:q G4:h./hv`,
    ),
  ],
  timing: [
    compose(
      "Adelantarse, llegar, hacerse esperar",
      "En el primer compás, {B} suena antes que su acorde. Hacia la mitad la melodía cae sobre el pulso. En los dos últimos, {F} y {C} esperan un tiempo antes de bajar a {E} y {B}. Son tres formas de resolver la misma armonía.",
      { key: "C", style: "latin", tempo: 108 },
      `
      Dm7 | r:e F4:e A4:e C5:q. B4:q
      G7 | r:q B4:e A4:e/p G4:e F4:e r:e E4:e
      Cmaj7 | r:q E4:e G4:e B4:q. C5:e/h
      Am7 | r:q C5:e A4:e/p E4:h/v
      Dm7 | F4:q E4:e F4:e/h A4:h
      G7 | B4:e A4:e/p G4:e D4:e F4:h
      Cmaj7 | F4:q E4:e/p G4:e D5:q C5:q
      Cmaj7 | C5:q B4:h./pv`,
    ),
    compose(
      "Vals en menor",
      "Doce compases de tres tiempos. La frase viaja de {C} menor a {Eb} y vuelve por un dominante alterado. Al llegar a {C} menor sube hasta {D}, la novena, y baja a {C} en el compás siguiente.",
      { key: "C", style: "swing", tempo: 132, meter: 3 },
      `
      Dm7b5 | r:e D4:e F4:e Ab4:e C5:q
      G7b9 | B4:q Ab4:e F4:e D4:q
      Cm7 | Eb4:q. D4:e/p Eb4:e/h G4:e
      Cm7 | Bb4:h./v
      Fm7 | r:e Ab4:e C5:e Eb5:e C5:q
      Bb7 | D5:q C5:e/p Bb4:e Ab4:q
      Ebmaj7 | G4:q. F4:e/p G4:e/h Bb4:e
      Abmaj7 | C5:h./v
      Dm7b5 | r:e F4:e Ab4:e C5:e D5:e C5:e/p
      G7alt | B4:e Ab4:e Eb4:e F4:e B3:q
      CmMaj7 | C4:e Eb4:e G4:e B4:e D5:q
      Cm6 | C5:q A4:e G4:e/p Eb4:q`,
    ),
    compose(
      "Dos desvíos y un regreso",
      "{G}7 promete {C} tres veces. La primera va a {A}m7. La segunda cae en {Ab}maj7, un acorde prestado de la menor, sin mover {C} ni {G}. La última cumple. Haz que cada desvío suene a sorpresa bajando el volumen.",
      { key: "C", style: "ballad", tempo: 68 },
      `
      C | G3+C4+E4:q. D4:e/p E4:e/h G4:e E4:q
      G7 | B3+F4:q. E4:e D4:h
      Am7 | C4+E4:q. G4:e A4:h/v
      Fmaj7 | A3+C4+E4:q A4:e G4:e/p E4:h
      C | G3+C4+E4:q. G4:e C5:q B4:q
      G7 | B3+F4:q D4+B4:q C4+A4:q B3+G4:q
      Abmaj7 | C4+Eb4+G4:h C5:e Bb4:e/p G4:q
      G7 | D4+F4+B4:q. A4:e G4:e F4:e D4:q
      C | C4+E4+G4:h. r:q`,
    ),
  ],
  harmony: [
    compose(
      "Guías abajo, tríada arriba",
      "El primer tiempo toca tercera y séptima; el tresillo responde con una tríada ajena al acorde. Sobre {G}7 suenan {A} mayor y después {Ab} menor; sobre {A}7, {Bb} menor; y sobre el {C}maj7 del séptimo compás, {D} mayor.",
      { key: "C", style: "fusion", tempo: 88 },
      `
      Dm7 | F3+C4:q A4:t C5:t E5:t D5:q C5:q/p
      G7 | F3+B3:q C#4:t E4:t A4:t C#5:q A4:e E4:e
      Cmaj7 | E3+B3:q D4:t G4:t B4:t D5:h/v
      A7alt | G3+C#4:q F4:t Bb4:t C#5:t Bb4:q F4:q
      Dm7 | F3+C4:e. A4:s C5:e E5:e D5:e C5:e/p A4:q
      G7alt | F3+B3:q Eb4:t Ab4:t B4:t Eb5:q B4:e Ab4:e
      Cmaj7 | E3+B3+D4:q F#4:t A4:t D5:t B4:h/v
      Cmaj7 | G4:e A4:e/h B4:h./hv`,
    ),
    compose(
      "Disminuidos de paso y tritono",
      "El motivo sube con un bajo cromático: {C}, {C#}, {D}, {Eb}, {E}. Cada disminuido empuja hacia el acorde siguiente. En el séptimo compás, {Db}7 sustituye al dominante y la línea cae por semitono hasta {C}.",
      { key: "C", style: "swing", tempo: 120 },
      `
      Cmaj7 | E4:e G4:e B4:e G4:e E4:q. C4:e
      C#dim | C#4:e E4:e G4:e Bb4:e G4:q E4:q
      Dm7 | D4:e F4:e A4:e C5:e A4:q/p F4:q
      Ebdim | Eb4:e F#4:e A4:e C5:e A4:q/p F#4:q
      Em7 | G4:e B4:e D5:e E5:e/h D5:e/p B4:e G4:q
      A7b9 | Bb4:t G4:t E4:t C#4:e E4:e G4:e Bb4:e C#5:q
      Dm7 Db7 | C5:e A4:e F4:e D4:e B4:e Ab4:e F4:e Db4:e
      Cmaj7 | C4:e E4:e G4:e B4:e D5:h/v`,
    ),
    compose(
      "Balada en drop 2",
      "Cuatro voces en cuatro cuerdas vecinas y la melodía siempre arriba. Cambia de acorde moviendo las voces interiores por grados. Termina en cuartas: {E}, {A}, {D} y {G} dejan el acorde suspendido y abierto.",
      { key: "C", style: "ballad", tempo: 64 },
      `
      Dm7 | A3+D4+F4+C5:q. A4:e F4:h
      G7 | G3+D4+F4+B4:q. A4:e/p G4:h
      Cmaj7 | G3+C4+E4+B4:q C5:e/h B4:e/p D5:h/v
      A7b9 | G3+C#4+E4+Bb4:h A4:q G4:q
      Dm7 | F3+C4+D4+A4:q r:e C5:e E5:q C5:q
      G7alt | F3+B3+Eb4+Ab4:h r:e G4:e F4:q
      Cmaj7 | E3+B3+D4+G4:q. A4:e/h B4:h/v
      Cmaj7 | E3+A3+D4+G4:h. r:q`,
    ),
  ],
  solos: [
    compose(
      "Dieciséis compases con un solo arco",
      "Cuatro frases de cuatro compases. El ritmo del primero vuelve en el tercero y el quinto. Las semicorcheas aparecen en la tercera frase y la cima, {E} agudo, se sostiene en el compás catorce. Después, baja: un solo también sabe terminar.",
      { key: "C", style: "rock", tempo: 84 },
      `
      Cmaj7 | r:e E4:e G4:e B4:q. A4:q/p
      Am7 | G4:h E4:q r:q
      Fmaj7 | r:e F4:e A4:e C5:q. A4:q
      G | B4:h/v r:h
      Cmaj7 | r:e E4:e G4:e D5:q. B4:q
      Am7 | C5:e B4:e/p A4:e G4:e A4:h/v
      Fmaj7 | r:e A4:e C5:e E5:q. C5:q
      G | D5:q/r2 B4:e G4:e B4:h/v
      Am7 | A4:s C5:s D5:s E5:s/h D5:e C5:e A4:e G4:e E4:q
      Em7 | G4:s A4:s/h B4:s D5:s B4:e A4:e/p G4:q r:q
      Fmaj7 | A4:s C5:s D5:s E5:s/h D5:e C5:e r:e C5:e E5:q
      G | D5:q/b2 D5:e B4:e G4:h/v
      Fmaj7 | C5:q/b2 E5:e D5:e C5:q A4:q
      G | B4:q D5:q E5:h/v
      Am7 | C5:e A4:e G4:e E4:e D4:e E4:e/h G4:q
      Cmaj7 | E4:h./v r:q`,
    ),
    compose(
      "Funk con golpes y tritonos",
      "Bajo con palm mute, golpe apagado y ligado de {C} a {C#}: ese es el motor. Los tritonos contestan cortos y casi siempre a contratiempo. Si dudas, quita notas antes que golpes: el ritmo es la frase.",
      { key: "A", style: "funk", tempo: 92 },
      `
      A7 | A3:e/m r:s A3:s/x C4:s C#4:s/h E4:e r:q r:e C#4+G4:e/k
      A7 | A3:e/m r:s A3:s/x C4:s C#4:s/h E4:e G4:e E4:e r:q
      D7 | A3:e/m r:s A3:s/x F4:s F#4:s/h A4:e r:q r:e C4+F#4:e/k
      D7 | C5:e A4:e/p F#4:e D4:e F4:s F#4:s/h D4:e r:q
      A7 | G4:q/b2 E4:e G4:e A4:e C5:e A4:q/v
      A7 | r:e C#4+G4:s/k C#4+G4:s/k r:e C#4+G4:e/k r:e C#4+G4:e/k r:q
      E7 D7 | D4+G#4:e/k r:e B4:e G#4:e C4+F#4:e/k r:e A4:e F#4:e
      A7 | E4:s G4:s A4:e C5:e C#5:e/h A4:h/v`,
    ),
    compose(
      "Una melodía, tres armonías",
      "La melodía se repite tres veces sin cambiar una nota. Primero con tríadas mayores y {D} menor; después, en {A} menor, donde {G} se vuelve ♯9 de {E}7; al final, con acordes completos y {Db}7, donde {G} es la ♯11. Cántala siempre por encima.",
      { key: "C", style: "ballad", tempo: 76 },
      `
      C | E4:q. D4:e/p E4:q/h G4:q
      F | A4:h G4:h/p
      Dm | F4:q. E4:e/p F4:q/h A4:q
      G | G4:h./v r:q
      Am7 | C4+E4:q. B3+D4:e C4+E4:q E4+G4:q
      Dm7 | F4+A4:h C4+G4:h
      Bm7b5 | A3+F4:q. E4:e A3+F4:q D4+A4:q
      E7alt | G#3+D4+G4:h. r:q
      Fmaj7 | A3+C4+E4:q. D4:e E4:q G4:q
      A7 | G3+C#4+A4:h G4:h
      Dm7 | F3+C4+F4:q. E4:e F4:q A4:q
      Db7 | F3+B3+G4:h. r:q`,
    ),
  ],
  // Only the first units of this chapter have a complete study.
  interchange: [
    compose(
      "Dos familias, un centro",
      "Ocho compases en {C} con cinco acordes que vienen de {C} menor. Las notas largas son casi siempre las que cambian o las que se quedan: {Eb}, {E}, {D}, {C}. Empieza despacio y canta cada llegada antes de tocarla.",
      { key: "C", style: "ballad", tempo: 72 },
      `
      Cmaj7 | E4+G4+B4:q. C5:e D5:q B4:q
      Abmaj7 | Eb4+G4+C5:q. D5:e Eb5:h/v
      Cmaj7 | B4:e C5:e/h B4:e/p G4:e E4:h
      Fm6 | F4+Ab4+C5:q. D5:e C5:e Ab4:e F4:q
      Ebmaj7 | G4:e Bb4:e D5:e Eb5:e/h D5:h/v
      Bb7 | Ab4+D5:q. C5:e Bb4:e Ab4:e F4:q
      Dm7b5 G7b9 | F4:e Ab4:e C5:e D5:e B4:q Ab4:q
      Cmaj7 | G4:e A4:e/h B4:q E4+G4+C5:h`,
    ),
    compose(
      "La nota que se apaga",
      "{E}, {Eb} y {D}: esa línea es todo el estudio. Aparece en la voz aguda en los compases 2 a 4 y vuelve en la última cadencia. Lo demás la rodea.",
      { key: "G", style: "ballad", tempo: 76 },
      `
      G | D4+G4+B4:q. A4:e B4:e D5:e G4:q
      C | E4+G4+C5:q. D5:e E5:h/v
      Cm6 | Eb4+G4+C5:q. D5:e Eb5:h
      G | D5:e B4:e G4:e A4:e/h B4:h/v
      Em7 | G4:s A4:s/h B4:s D5:s E5:e D5:e/p B4:h
      Cmaj7 | E5:q. D5:e C5:q B4:q
      Cm6 F7 | Eb5:q. D5:e C5:q A4:q
      G | B4:e A4:e/p G4:h./v`,
    ),
    compose(
      "Riff con la séptima prestada",
      "{C} es el motor de este riff. No es una nota de paso: es la séptima de {D} mixolidio y la fundamental del ♭VII. En el compás 7 se suma {Bb}, el ♭VI, y la subida final va por tonos hasta {D}.",
      { key: "D", style: "rock", tempo: 104 },
      `
      D | D4:e/m D4:e/m F#4:e A4:e C5:e B4:e/p A4:q
      C | E4+G4+C5:e/k r:e G4:e E4:e D4:e E4:e G4:q
      G | G4:e B4:e D5:q B4:e A4:e/p G4:q
      D | F#4:e A4:e D4:q r:h
      D | D4:e/m D4:e/m F#4:e A4:e C5:e D5:e/s C5:q
      C G | E4+G4+C5:q. G4:e D4+G4+B4:q. A4:e
      Bb C | F4+Bb4+D5:q. C5:e E4+G4+C5:q E5:q
      D | F#4+A4+D5:h. r:q`,
    ),
  ],
};

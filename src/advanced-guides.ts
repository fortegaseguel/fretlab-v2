import type { Example } from "./guided-material";
import type { Material } from "./session";
import { compose } from "./advanced-studies";

/**
 * Guided reading of the advanced studies. Each passage takes a few bars, says why they work
 * and puts two short examples beside them: the same place without the idea, and the idea
 * used somewhere else. The three are played on the same neck, at the same tempo.
 */
export interface Passage {
  from: number;
  to: number;
  title: string;
  /** Why it works, in terms of the notes on screen. */
  idea: string;
  /** What to notice when comparing the versions. */
  listen: string;
  /** What to do with the instrument. */
  yours: string;
  simple: Comparison;
  other: Comparison;
}
export type Comparison = { label: string; text: string };
export type Take = "simple" | "study" | "other";

export const passage = (
  bars: [number, number],
  title: string,
  idea: string,
  listen: string,
  yours: string,
  simple: [string, string],
  other: [string, string],
): Passage => ({
  from: bars[0],
  to: bars[1],
  title,
  idea,
  listen,
  yours,
  simple: { label: simple[0], text: simple[1] },
  other: { label: other[0], text: other[1] },
});

/** A short example in the key, meter, tempo and style of its study. */
export function comparison(study: Example, { label, text }: Comparison): Example {
  return {
    ...compose(
      label,
      study.intention,
      { key: "C", style: study.style!, tempo: study.tempo!, meter: study.meter },
      text,
    ),
    root: study.root,
    exact: true,
  };
}

/** Some bars of a study as an example of their own. */
export function excerptOf(study: Example, p: Passage): Example {
  const start = (p.from - 1) * study.meter,
    end = p.to * study.meter;
  return {
    ...study,
    title: "Compases " + p.from + "–" + p.to + " · " + p.title,
    attacks: study.attacks
      .filter((a) => a.beat >= start - 1e-6 && a.beat < end - 1e-6)
      .map((a) => ({ ...a, beat: a.beat - start })),
    chords: study.chords
      .filter((c) => c.start >= start * 480 && c.start < end * 480)
      .map((c) => ({ ...c, start: c.start - start * 480, end: c.end - start * 480 })),
    beats: end - start,
    exact: true,
  };
}

const joined = new Set(["hammer-on", "pull-off", "slide-up", "slide-down"]);
/** The same bars cut from the fingered study, so that the hand plays them as in the whole piece. */
export function excerptMaterial(whole: Material, p: Passage): Material {
  const width = whole.score.beatsPerBar * 480;
  const start = (p.from - 1) * width,
    end = p.to * width;
  const events = whole.score.events
    .filter((e) => e.startTick >= start && e.startTick < end)
    .map((e) => ({
      ...e,
      startTick: e.startTick - start,
      // Nothing sounds before the first note, so it has to be picked.
      articulation: e.startTick === start && joined.has(e.articulation ?? "") ? undefined : e.articulation,
    }));
  return {
    ...whole,
    id: whole.id + ":" + p.from + "-" + p.to,
    score: { ...whole.score, events, durationTicks: end - start },
    harmony: whole.harmony
      ?.filter((h) => h.start >= start && h.start < end)
      .map((h) => ({ ...h, start: h.start - start, end: h.end - start })),
  };
}

export const advancedGuides: Record<string, Passage[]> = {
  "Subir por el mástil con tríadas": [
    passage(
      [1, 2],
      "La tríada más cercana",
      "{G}–{C}–{E} y {A}–{C}–{F} comparten {C} en la voz central. Las otras dos suben un tono y un semitono. Con tan poco movimiento, el oído sigue las voces y no el salto de la mano.",
      "En la versión simple la misma forma se traslada entera y las tres voces saltan una cuarta. ¿Cuál de las dos suena a acompañamiento y cuál a frase?",
      "Deja puesto el dedo de {C} durante todo el cambio. Toca solo las tríadas y después añade la melodía.",
      ["Trasladar la forma", "C | G3+C4+E4:h G3+C4+E4:h\nF | C4+F4+A4:h C4+F4+A4:h"],
      ["El mismo enlace en menor", "Am | C4+E4+A4:q. G4:e A4:h\nDm | D4+F4+A4:q. G4:e F4:h"],
    ),
    passage(
      [3, 5],
      "Una nota fija arriba",
      "{G} es la quinta de {C} y la fundamental de {G}. Se queda arriba mientras {C} baja a {B} y {E} baja a {D}. Al llegar a {A}m las tres voces suben, y por eso ese compás se siente como un paso adelante.",
      "Escucha la nota aguda en la versión simple. Permanece durante dos compases y se mueve en el tercero.",
      "Canta {G} mientras cambias de {C} a {G}. Después busca otra pareja de acordes con una nota común y mantenla arriba.",
      [
        "Solo las tríadas",
        "C | C4+E4+G4:h C4+E4+G4:h\nG | B3+D4+G4:h B3+D4+G4:h\nAm | C4+E4+A4:h C4+E4+A4:h",
      ],
      ["Dos notas comunes", "C | E4+G4+C5:q. B4:e C5:h\nEm | E4+G4+B4:q. A4:e B4:h"],
    ),
    passage(
      [6, 8],
      "Subir hasta la tónica",
      "De {F} a {G} la forma completa sube un tono. De {G} a {C} cambia el mecanismo: {G} se mantiene, {D} sube un tono a {E} y {B} sube un semitono a {C}. Ese semitono es el que cierra la frase.",
      "La versión simple usa los mismos acordes con la melodía hacia abajo. ¿Cuál de los dos finales concluye con más fuerza?",
      "Toca {B} y espera antes de {C}. Repite acortando la espera hasta que la llegada suene inevitable.",
      ["La melodía baja", "F | C4+F4+A4:h C4+F4+A4:h\nG | B3+D4+G4:h B3+D4+G4:h\nC | C4+E4+G4:h. r:q"],
      ["Cadencia en menor", "Dm | D4+F4+A4:q. G4:e A4:h\nE | E4+G#4+B4:q. A4:e B4:h\nAm | E4+A4+C5:h. r:q"],
    ),
  ],
  "El arpegio dentro de la frase": [
    passage(
      [1, 2],
      "Terminar cerca del siguiente",
      "El primer arpegio baja hasta {C} y el segundo empieza en {D}, un tono más arriba. {C} es la tercera de {A}m7 y también la séptima de {D}m7, así que ya anuncia el acorde que viene.",
      "En la versión simple cada compás vuelve a la fundamental. El ritmo es igual, pero se oyen dos ejercicios en lugar de una línea.",
      "Elige dos acordes. Toca el primero en cualquier dirección y encuentra la nota del segundo que quede más cerca.",
      [
        "Siempre desde la fundamental",
        "Am7 | A3:e C4:e E4:e G4:e A3:e C4:e E4:e G4:e\nDm7 | D4:e F4:e A4:e C5:e D4:e F4:e A4:e C5:e",
      ],
      ["Enlazar por {A}", "Am7 | A3:e C4:e E4:e G4:e A4:h\nDm7 | A4:e F4:e D4:e C4:e F4:h"],
    ),
    passage(
      [3, 4],
      "De tercera a tercera",
      "El arpegio de {G}7 empieza en {B}, su tercera, y termina en {D}. Un tono más arriba espera {E}, la tercera de {C}maj7. El bajo da las fundamentales, de modo que la guitarra puede ocuparse de lo que distingue a cada acorde.",
      "En la versión simple la guitarra repite lo que ya dice el bajo. Compara cuánto tarda en reconocerse el color de cada acorde.",
      "Toca la base y quédate solo con las terceras, una por compás. Después rellena el camino entre ellas.",
      ["Desde la fundamental", "G7 | G3:e B3:e D4:e F4:e G4:h\nCmaj7 | C4:e E4:e G4:e B4:e C5:h"],
      ["Resolver la séptima", "G7 | B3:e D4:e F4:e G4:e F4:h\nCmaj7 | E4:e G4:e B4:e G4:e E4:h"],
    ),
    passage(
      [6, 8],
      "El ii–V que devuelve a casa",
      "En {E}7 aparece {F}, la ♭9, que baja a {E} dentro del mismo compás. El arpegio termina en {B} y sube un semitono hasta {C}, la tercera de {A}m7. {G#} distingue el dominante del resto de la tonalidad.",
      "La versión simple quita {F}. Se entiende el camino, pero pierde la caída que anuncia el modo menor.",
      "Aísla los compases siete y ocho. Canta {B}–{C} antes de tocarlo.",
      ["Sin la ♭9", "Bm7b5 | B3:e D4:e F4:e A4:e B4:h\nE7 | G#4:e B4:e G#4:e E4:e B3:h\nAm7 | C4:h r:h"],
      ["Por terceras menores", "E7b9 | G#3:e B3:e D4:e F4:e G#4:h\nAm7 | A4:q G4:q E4:h"],
    ),
  ],
  "Décimas y respuestas": [
    passage(
      [1, 2],
      "Qué dice una décima",
      "Una décima es una tercera con una octava de distancia. {C}–{E} es mayor y {A}–{C} es menor, así que dos notas bastan para conocer el modo. El espacio entre ambas deja sitio para la quinta y la séptima.",
      "La versión simple tiene las mismas notas juntas. Suena más densa y ya no cabe nada en medio.",
      "Toca la décima y espera dos pulsos. Comprueba que las cuerdas intermedias están en silencio.",
      ["Terceras cerradas", "Cmaj7 | C4+E4:h C4+E4:h\nAm7 | A3+C4:h A3+C4:h"],
      ["Décimas por grados", "C | C3+E4:q D3+F4:q E3+G4:h\nC | E3+G4:q D3+F4:q C3+E4:h"],
    ),
    passage(
      [3, 4],
      "La respuesta también conduce",
      "Entre bajo y melodía suenan {A} y {C}. Esa {C}, séptima de {D}m7, baja un semitono hasta {B}, la tercera de {G}7. La resolución pasa de la voz de en medio a la melodía.",
      "Sin la respuesta, la décima {D}–{F} cambia a {G}–{B} de golpe. Con ella se oye el semitono que las une.",
      "Toca únicamente {C} y {B} sobre la base. Añade después el resto sin perder ese enlace.",
      ["Solo bajo y melodía", "Dm7 | D3+F4:h D3+F4:h\nG7 | G2+B3:h G2+B3:h"],
      ["Responder en bloque", "Dm7 | D3+F4:q A3+C4:q D3+F4:h\nG7 | G2+B3:q D3+F3:q G2+B3:h"],
    ),
    passage(
      [6, 8],
      "Un dominante prestado",
      "{C#} convierte {A}m7 en {A}7 y lo hace apuntar a {D}m7. La melodía termina en {E} y sube un semitono a {F}. En el compás siete los acordes duran dos pulsos: la armonía se acelera justo antes del reposo.",
      "En la versión simple {A} es menor. El camino es correcto, pero nada empuja hacia {D}m7.",
      "Encuentra otro acorde menor del estudio y prueba su dominante delante.",
      ["Sin dominante prestado", "Am7 | A2+C4:h E4:h\nDm7 G7 | D3+F4:h G2+B3:h\nCmaj7 | C3+E4:h. r:q"],
      ["Camino a {E}m7", "B7 | B2+D#4:q F#3:e A3:e D#4:h\nEm7 | E3+G4:h E3+G4:h"],
    ),
  ],
  "La secuencia que se rompe": [
    passage(
      [1, 2],
      "Enseñar la regla y romperla",
      "{D}–{F}, {E}–{G} y {F}–{A}: cada pareja es una tercera y empieza un grado más arriba. Cuando el oído ya espera la cuarta, aparece un silencio. La pareja {G}–{B} llega tarde y por eso llama la atención.",
      "La versión simple cumple la regla hasta el final. ¿En qué momento dejas de escuchar con interés?",
      "Construye tres parejas y decide dónde interrumpirlas: con un silencio, una nota larga o un cambio de dirección.",
      ["La regla completa", "Dm7 | D4:e F4:e E4:e G4:e F4:e A4:e G4:e B4:e\nG7 | A4:e C5:e B4:e D5:e B4:h"],
      [
        "Grupos de cuatro notas",
        "Dm7 | D4:s E4:s F4:s G4:s E4:s F4:s G4:s A4:s F4:s G4:s A4:s B4:s C5:q\nG7 | B4:h r:h",
      ],
    ),
    passage(
      [3, 4],
      "De la escala al arpegio",
      "Sobre {C}maj7 las terceras se encadenan: {E}–{G}–{B}–{D}, de la tercera a la novena. Sobre {A}7♭9 ocurre lo mismo con {C#}–{Bb}–{G}–{E}. Entre estas cuatro siempre hay tres semitonos, y esa simetría produce el color disminuido.",
      "La versión simple empieza en las fundamentales. Busca las dos notas que dan color en el estudio y que aquí no aparecen.",
      "Toca la base y empieza cada arpegio por la tercera. Comprueba que el acorde sigue siendo reconocible.",
      ["Desde la fundamental", "Cmaj7 | C4:e E4:e G4:e B4:e C5:h\nA7 | A3:e C#4:e E4:e G4:e A4:h"],
      ["El disminuido asciende", "A7b9 | C#4:e E4:e G4:e Bb4:e C#5:h\nDm7 | D5:h r:h"],
    ),
    passage(
      [6, 7],
      "Tensión que desciende",
      "La línea de {G}7 contiene {Eb} (♭13), {Db} (♭5) y {Ab} (♭9) junto a la tercera {B} y la séptima {F}. Termina en {B}, que sube un semitono a {C}. La dirección constante ayuda a aceptar las notas extrañas.",
      "La versión simple tiene el mismo perfil con las notas naturales. La llegada es igual de clara, con menos necesidad de resolver.",
      "Toca el compás en negras, luego en corcheas. Acentúa solo {B} y la llegada.",
      ["Sin alteraciones", "G7 | E5:e D5:e B4:e A4:e F4:e E4:e D4:e B3:e\nCmaj7 | C4:q. E4:e G4:h"],
      ["Pocas notas, misma tensión", "G7alt | Eb5:q Db5:q B4:q Ab4:q\nCmaj7 | G4:h r:h"],
    ),
  ],
  "Rodear para llegar": [
    passage(
      [1, 2],
      "El gesto de tres notas",
      "{C} y {Bb} rodean a {B}. {A} y {G} rodean a {G#}. La primera llegada cae a contratiempo y la segunda en el segundo pulso: el mismo gesto cambia de acento sin cambiar de forma.",
      "En la versión simple las llegadas aparecen desnudas. Comprueba que la frase ya tiene sentido antes de adornarla.",
      "Toca primero solo las llegadas con la base. Después añade los vecinos con menos volumen.",
      ["Solo las llegadas", "Bm7b5 | B4:q A4:q F4:q D4:q\nE7b9 | G#4:q B4:q D5:q G#4:q"],
      ["Solo desde abajo", "Bm7b5 | Bb4:e B4:q. A4:e F4:e D4:q\nE7b9 | G4:e G#4:q. B4:e D5:e G#4:q"],
    ),
    passage(
      [3, 4],
      "Un vecino lejano y otro cercano",
      "{D} está a un tono de {C} y {B} a un semitono. El vecino superior suele venir de la escala y el inferior se acerca por semitono. {C} llega en el segundo pulso, y la nota larga {A} confirma el acorde en el compás siguiente.",
      "La versión simple usa el arpegio directo. Compara cuánto pesa {C} con y sin preparación.",
      "Aplica el mismo rodeo a {E}. Usa {F} por arriba y {D#} por abajo.",
      ["Arpegio sin rodeo", "Am7 | C5:q E5:q C5:q A4:q\nAm7 | E4:q. G4:e A4:h"],
      ["Rodear la quinta", "Am7 | r:e F4:e D#4:e E4:e G4:e A4:e C5:e A4:e\nAm7 | E4:h r:h"],
    ),
    passage(
      [6, 7],
      "Rodear a través de la barra",
      "{F} y {Eb} suenan todavía sobre {G}7 y {E} llega con el nuevo acorde. El rodeo cruza la barra, así que la melodía y la armonía se resuelven a la vez. Al final del compás siete el mismo gesto vuelve sin cambio de acorde.",
      "La versión simple llega a {E} directamente desde {F}. Es clara, pero avisa menos.",
      "Practica las dos últimas corcheas y la primera del compás siguiente en bucle. Ese es el enlace.",
      ["Llegada directa", "G7 | B4:e G4:e F4:e D4:e F4:h\nCmaj7 | E4:q. G4:e B4:h"],
      ["Invertir el orden", "G7 | B4:q G4:q D4:q Eb4:e F4:e\nCmaj7 | E4:h r:h"],
    ),
  ],
  "Grupos de tres sobre cuatro": [
    passage(
      [1, 2],
      "Una célula que no encaja",
      "{D}–{F}–{G} dura tres semicorcheas. La segunda {D} se adelanta al pulso dos, la tercera cae en su mitad y la cuarta llega poco después del tres. En el cuarto pulso, {A} vuelve a coincidir con la base.",
      "La versión simple usa grupos de cuatro y cada {D} cae en el pulso. Las alturas son casi las mismas. Lo que cambia es la tensión con la batería.",
      "Di «uno, dos, tres, cuatro» en voz alta mientras tocas. Si pierdes la cuenta, baja el tempo.",
      [
        "Grupos de cuatro",
        "Dm7 | D4:s F4:s G4:s F4:s D4:s F4:s G4:s F4:s D4:s F4:s G4:s F4:s A4:q\nDm7 | C5:q A4:q r:h",
      ],
      [
        "Grupos de cinco",
        "Dm7 | D4:s F4:s G4:s A4:s G4:s D4:s F4:s G4:s A4:s G4:s D4:s F4:s G4:s A4:s G4:s D4:s\nDm7 | F4:q r:q r:h",
      ],
    ),
    passage(
      [5, 6],
      "El mismo dibujo, más ancho",
      "Las terceras duran tres semicorcheas cada una. Sus ataques caen exactamente donde empezaban las células del primer compás. Al quitar las notas intermedias se descubre el esqueleto del ritmo.",
      "La versión simple coloca las terceras en negras. La armonía es idéntica y el impulso desaparece.",
      "Alterna el compás uno y el cinco. Intenta que los acentos del primero coincidan con los acordes del segundo.",
      ["Sobre el pulso", "Dm7 | F4+A4:q F4+A4:q F4+A4:q F4+A4:q\nDm7 | E4+G4:q E4+G4:q D4+F4:h"],
      ["Con una sola nota", "Dm7 | D4:e. D4:e. D4:e. D4:e. F4:q\nDm7 | G4:e. G4:e. G4:e D4:h"],
    ),
    passage(
      [7, 8],
      "Ritmo desplazado con armonía clara",
      "{F}, {B} y {D} son séptima, tercera y quinta de {G}7. Como las notas dejan claro el acorde, el ritmo puede arriesgar más. En el último compás regresan las corcheas y la tensión rítmica descansa.",
      "Escucha el mismo arpegio en negras. ¿Qué parte del interés venía del ritmo y qué parte de las notas?",
      "Conserva el ritmo y cambia las notas por otro acorde. Termina siempre con corcheas regulares.",
      ["En negras", "G7 | F4:q B4:q D5:q B4:q\nDm7 | C5:q A4:q D4:h"],
      ["Subir y responder", "G7 | B3:e. D4:e. F4:e. G4:e. B4:q\nDm7 | A4:e. F4:e. D4:e r:h"],
    ),
  ],
  "Tres menores en cinco por cuatro": [
    passage(
      [1, 2],
      "Tres más dos con una sexta mayor",
      "Seis corcheas ocupan los tres primeros pulsos y dos negras, {E} y {D}, los otros dos. {F#} es la sexta mayor de {A} y la tercera de {D}7. Por eso el color dórico suena natural cuando cambia el acorde.",
      "La versión simple usa {F}. Escucha cómo el segundo acorde se vuelve menor y la frase se oscurece.",
      "Cuenta «uno, dos, tres, uno, dos». Acentúa el primer pulso de cada grupo.",
      ["Con sexta menor", "Am7 | A3:e C4:e E4:e A4:e G4:e F4:e E4:q D4:q\nDm7 | F4:q. E4:e D4:q C4:h"],
      ["Solo el tres más dos", "Am7 | A4:h. E4:h\nD7 | F#4:h. D4:h"],
    ),
    passage(
      [5, 6],
      "Oscurecer con un grado",
      "{F} natural reemplaza a {F#} y trae dos acordes nuevos, {F}maj7 y {G}. Son el sexto y el séptimo grado de {A} menor natural. Suben por tonos y preparan el regreso.",
      "La versión simple conserva {F#}. Busca el momento en que la frase cambia de luz.",
      "Toca la frase dos veces seguidas, una con cada sexta. Termina las dos en {E}.",
      ["Seguir en dórico", "Am7 | A4:e C5:e E5:e C5:e A4:e G4:e F#4:q E4:q\nD7 | A4:q. F#4:e D4:q F#4:h"],
      ["Acentos 3+3+2+2", "Fmaj7 | A4:q. C5:q. A4:q F4:q\nG | B4:q. D5:q. B4:q G4:q"],
    ),
    passage(
      [7, 8],
      "La sensible aparece al final",
      "Hasta aquí la séptima era {G}. En {E}7 aparece {G#}, a un semitono de {A}. El estudio termina en {B}, la quinta del dominante, para que el oído pida volver al primer compás.",
      "La versión simple resuelve en {A}. Compara un final que se cierra con otro que abre una vuelta más.",
      "Toca los compases siete y ocho en bucle y después enlaza con el primero.",
      ["Cerrar la frase", "E7b9 | G#4:q. B4:e D5:q G#4:h\nAm7 | A4:h. r:h"],
      [
        "Tres colores seguidos",
        "Am7 | E4:q F4:q G4:q E4:h\nAm7 | E4:q F#4:q G4:q E4:h\nE7b9 | E4:q F4:q G#4:q E4:h",
      ],
    ),
  ],
  "Blues menor con tres dominantes": [
    passage(
      [1, 2],
      "El bend y su referencia",
      "Empujas {G} hasta que suene {A}. Enseguida tocas {A} en su traste, así que la propia frase te dice si el bend estaba afinado. En {D}m7, la melodía se apoya en {F} y {A}, tercera y quinta.",
      "La versión simple pulsa {A} dos veces. Las alturas coinciden y lo que se pierde es el recorrido, que es la voz del blues.",
      "Toca {A} pulsada, cántala y después busca la misma altura con el bend. Repite hasta no distinguirlas.",
      ["Sin bend", "Am7 | r:e E4:e A4:q A4:e G4:e E4:q\nDm7 | D4:e F4:e A4:q r:h"],
      ["Bend hasta la quinta", "Am7 | r:e C4:e D4:q/b2 E4:e D4:e C4:q\nAm7 | A3:h r:h"],
    ),
    passage(
      [7, 8],
      "Subir y volver en un ataque",
      "El bend con retorno dibuja {G}–{A}–{G} con una sola pulsación. La bajada también tiene ritmo: suelta la cuerda despacio y no la dejes caer. Los dos pulsos de silencio hacen que la respuesta entre con más peso.",
      "La versión simple ataca las tres notas por separado. Cuenta los golpes de púa y compara la respiración.",
      "Haz el retorno en dos pulsos y luego en uno. Mantén la presión hasta que vuelva a sonar {G}.",
      ["Tres ataques", "Am7 | G4:e A4:e G4:e E4:e C4:e A3:e r:q\nAm7 | r:h E4:e G4:e A4:e C5:e"],
      ["Retorno desde {D}", "Am7 | D4:q/r2 C4:e A3:e C4:h\nAm7 | A3:h r:h"],
    ),
    passage(
      [9, 11],
      "Caer al dominante por semitono",
      "{F}7 está un semitono por encima de {E}7. Su tercera, {A}, baja a {G#}, la tercera del dominante. Después {G#} sube a {A} y cierra el blues. Dos semitonos en direcciones opuestas sostienen todo el tramo.",
      "La versión simple pasa de {D}m7 a {E}7. Funciona, pero no tiene la caída de {F}7.",
      "Toca solo {A}–{G#}–{A} sobre los tres acordes. Después añade el resto de la línea.",
      ["Sin {F}7", "Dm7 | D4:e F4:e A4:h.\nE7b9 | G#4:e B4:e D5:e B4:e G#4:h\nAm7 | A4:h r:h"],
      ["Cómo resuelve el último compás", "E7alt | G4:e F4:e D4:e C4:e Bb3:q G#3:q\nAm7 | A3:h r:h"],
    ),
  ],
  "Del lidio al alterado": [
    passage(
      [1, 3],
      "Mismo tritono, otro bajo",
      "{Db}7 y {G}7 comparten {F} y {B}, así que pueden ocupar el mismo lugar. La melodía usa {G}, fundamental de uno y ♯11 del otro. {B} se mantiene al llegar a {C}maj7 y se convierte en su séptima.",
      "En la versión simple suena {G}7. Escucha el bajo: en el estudio baja por semitonos y aquí salta.",
      "Toca la segunda línea sobre cada uno de los dos acordes. Nombra el grado de {G} en ambos.",
      [
        "Con {G}7",
        "Dm7 | r:e F4:e A4:e C5:e E5:q. C5:e\nG7 | B4:e A4:e G4:e F4:e D4:e F4:e G4:e B4:e\nCmaj7 | B4:q. G4:e E4:h",
      ],
      ["Con cuarta justa", "Db7 | B4:e Ab4:e Gb4:e F4:e Eb4:e F4:e Gb4:e B4:e\nCmaj7 | B4:q. G4:e E4:h"],
    ),
    passage(
      [4, 5],
      "Alterar sin perder el acorde",
      "{C#} y {G} son tercera y séptima de {A}7 y mantienen su identidad. Alrededor aparecen {Bb} (♭9), {F} (♭13) y {Eb} (♭5). La última nota, {C#}, sube un semitono a {D}.",
      "La versión simple conserva las guías y quita las tensiones. ¿En cuál de las dos pide más resolver la línea?",
      "Toca {C#} y {G} en bloque. Añade una sola tensión cada vez y resuélvela.",
      ["Sin tensiones", "A7 | r:e C#4:e E4:e G4:e A4:t G4:t E4:t D4:e C#4:e\nDm7 | D4:q F4:q A4:h"],
      ["Solo ♭9 y ♭13", "A7alt | C#4:q Bb4:q F4:q C#4:q\nDm7 | D4:h r:h"],
    ),
    passage(
      [6, 8],
      "Dos finales por semitono",
      "Sobre {G}7 suenan {Bb} (♯9), {Ab} (♭9), {Eb} (♭13) y {Db} (♭5). La línea termina en {F} y cae a {E}. Ya en reposo, {F#} es la ♯11 de {C} y sube a {G}: una última tensión, ahora sin dominante.",
      "La versión simple resuelve igual en {E}, pero con notas naturales. Compara el contraste entre tensión y reposo.",
      "Detente en {F} y canta {E}. Haz lo mismo con {F#} y {G}.",
      [
        "Sin alteraciones",
        "G7 | B4:e A4:e B4:e E5:e D5:e B4:e A4:e F4:e\nCmaj7 | E4:e G4:e D5:q B4:e A4:e G4:q\nCmaj7 | G4:h r:h",
      ],
      ["♯9 y ♭9 hacia {G}", "G7alt | Bb4:q Ab4:h.\nCmaj7 | G4:h r:h"],
    ),
  ],
  "Adelantarse, llegar, hacerse esperar": [
    passage(
      [1, 3],
      "Llegar antes",
      "{B} suena en el cuarto pulso de {D}m7, antes que {G}7. Al final del segundo compás, {E} se adelanta una corchea a {C}maj7. La melodía conoce el acorde siguiente y el bajo lo confirma después.",
      "En la versión simple {B} y {E} coinciden con el cambio. Se entiende mejor y empuja menos.",
      "Marca el pulso con el pie y no lo adelantes. Solo se anticipa la melodía.",
      ["A tiempo", "Dm7 | r:e F4:e A4:e C5:e C5:h\nG7 | B4:e A4:e G4:e F4:e F4:h\nCmaj7 | E4:e G4:e B4:h."],
      [
        "Siempre una corchea antes",
        "Dm7 | F4:q. A4:e C5:q. B4:e\nG7 | r:q B4:q F4:q. E4:e\nCmaj7 | r:q E4:h r:q",
      ],
    ),
    passage(
      [5, 6],
      "Llegar con el bajo",
      "Después de tanto contratiempo, {F} y {B} caen en el primer pulso. La frase se asienta porque la melodía y el bajo dicen lo mismo. {F} queda sonando al final y prepara lo que sigue.",
      "La otra versión retrasa las mismas notas una corchea. Un solo silencio basta para cambiar el carácter.",
      "Toca las llegadas con más peso que las notas de paso. Deja durar {F} los dos pulsos.",
      ["Solo las llegadas", "Dm7 | F4:h A4:h\nG7 | B4:h F4:h"],
      ["Una corchea tarde", "Dm7 | r:e F4:e E4:e F4:e A4:h\nG7 | r:e B4:e A4:e G4:e F4:h"],
    ),
    passage(
      [7, 8],
      "Hacerse esperar",
      "{F} pertenecía al acorde anterior y aún suena cuando llega {C}maj7. Es una cuarta que baja a la tercera, {E}. En el último compás {C} retrasa a {B} de la misma forma. El reposo se siente más porque tarda.",
      "La versión simple entra directamente en {E} y en {B}. ¿Qué final te deja respirar antes?",
      "Acentúa la nota que espera y suaviza la resolución. El volumen también resuelve.",
      ["Sin espera", "Cmaj7 | E4:h D5:q B4:q\nCmaj7 | B4:h. r:q"],
      ["Dos voces esperan", "G7 | B3+F4:h D4+F4:h\nC | D4+F4:q C4+E4:h."],
    ),
  ],
  "Vals en menor": [
    passage(
      [1, 3],
      "Frase en tres tiempos",
      "{C} baja a {B} al entrar el dominante y {D} sube a {Eb} al llegar a la tónica. Dos semitonos en direcciones opuestas unen los tres acordes. {Ab} pertenece a los dos primeros y los mantiene juntos.",
      "La versión simple toca una nota por pulso. Escucha cómo el silencio inicial del estudio evita que el vals suene pesado.",
      "Apóyate en el primer pulso y aligera los otros dos. Canta los dos semitonos por separado.",
      ["Una nota por pulso", "Dm7b5 | D4:q F4:q C5:q\nG7b9 | B4:q Ab4:q D4:q\nCm7 | Eb4:h."],
      ["Acento en el dos", "Dm7b5 | r:q C5:h\nG7b9 | r:q B4:h\nCm7 | r:q Eb4:h"],
    ),
    passage(
      [5, 7],
      "El mismo ritmo en otra tonalidad",
      "El ritmo de los tres primeros compases vuelve sin cambios, ahora camino de {Eb}. {Ab}, séptima de {Bb}7, baja un semitono a {G}. Repetir el ritmo permite cambiar de tonalidad sin que la frase se pierda.",
      "La versión simple muestra las guías en bloque. {Ab} y {D} permanecen o se mueven un semitono.",
      "Toca primero las guías y luego la melodía. Localiza en ella las mismas notas.",
      ["Solo las guías", "Fm7 | Ab4+Eb5:h.\nBb7 | Ab4+D5:h.\nEbmaj7 | G4+D5:h."],
      ["Seguir hasta {Ab}", "Bbm7 | r:e Db4:e F4:e Ab4:e F4:q\nEb7 | G4:q F4:e Eb4:e Db4:q\nAbmaj7 | C4:h."],
    ),
    passage(
      [10, 12],
      "Dos luces para la tónica menor",
      "{G}7 alterado aporta {Ab} y {Eb} y resuelve {B} en {C}. La tónica llega con {B}, séptima mayor, y continúa con {A}, sexta mayor. Las dos notas vienen de la menor melódica y evitan un final oscuro.",
      "La versión simple usa {Bb}. Compara los dos finales y describe el color con una palabra.",
      "Sostén el acorde de {C} menor y toca sobre él {B}, {Bb} y {A}. Decide cuál sirve para terminar.",
      [
        "Con séptima menor",
        "G7b9 | B4:e Ab4:e D4:e F4:e B3:q\nCm7 | C4:e Eb4:e G4:e Bb4:e D5:q\nCm7 | C5:q Bb4:e G4:e Eb4:q",
      ],
      ["La línea que desciende", "Cm | C5:h.\nCmMaj7 | B4:h.\nCm7 | Bb4:h.\nCm6 | A4:h."],
    ),
  ],
  "Dos desvíos y un regreso": [
    passage(
      [2, 3],
      "Las mismas voces, otro bajo",
      "{B} sube a {C} y {F} baja a {E}. Esa resolución sirve para {C} y también para {A}m7, porque ambos acordes contienen las dos notas. El desvío lo produce el bajo.",
      "La versión simple va a {C}. La guitarra hace casi lo mismo y, sin embargo, una frase termina y la otra continúa.",
      "Toca solo las dos voces. Pide a alguien que elija el bajo, o apaga y enciende la base.",
      ["La cadencia esperada", "G7 | B3+F4:q. E4:e D4:h\nC | C4+E4:q. G4:e C5:h"],
      ["Solo las dos voces", "G7 | B3+F4:h. r:q\nAm7 | C4+E4:h. r:q"],
    ),
    passage(
      [6, 7],
      "Un acorde prestado",
      "Las sextas bajan hasta {B}–{G}. {G} se mantiene arriba, {C} también pertenece al acorde nuevo y solo {E} cambia por {Eb}. {Ab}maj7 viene de {C} menor: suena lejos, aunque su bajo está a un semitono de {G}.",
      "Compara {E} y {Eb} en el segundo compás. Es la única diferencia en la mano.",
      "Entra en {Ab}maj7 más suave que en {C}. Deja un instante antes de seguir.",
      ["Reposo en {C}", "G7 | B3+F4:q D4+B4:q C4+A4:q B3+G4:q\nC | C4+E4+G4:h. r:q"],
      ["Otro préstamo", "G7 | B3+F4:h D4+G4:h\nFm | C4+F4+Ab4:h. r:q"],
    ),
    passage(
      [8, 9],
      "La tercera vez se cumple",
      "{G}7 aparece completo, con {B} en la voz aguda. La línea baja por {A}, {G} y {F} hasta {D}, y el acorde final contiene {E}, la resolución de {F}. Después de dos desvíos, un final sencillo suena a premio.",
      "La versión simple resuelve en bloques, con {B} hacia {C} en la voz aguda. ¿Cuál cierra más rápido?",
      "Frena un poco la línea descendente. Coloca el último acorde sin prisa.",
      ["En dos bloques", "G7 | D4+F4+B4:h. r:q\nC | E4+G4+C5:h. r:q"],
      ["Alargar la espera", "G7 | C4+F4+G4:q B3+F4+G4:q r:h\nC | C4+E4+G4:h. r:q"],
    ),
  ],
  "Guías abajo, tríada arriba": [
    passage(
      [1, 3],
      "Una tríada conocida, tres tensiones",
      "{F} y {B} identifican {G}7. Encima suena {A} mayor: {A} es la novena, {C#} la ♯11 y {E} la trecena. No hace falta pensar en tres tensiones, porque la mano ya conoce la tríada.",
      "La versión simple deja solo las guías. La armonía completa ya está ahí y la tríada añade color, no función.",
      "Toca las guías, calla un pulso y responde con la tríada. Dila en voz alta: «{A} mayor sobre {G}».",
      ["Solo las guías", "Dm7 | F3+C4:h. r:q\nG7 | F3+B3:h. r:q\nCmaj7 | E3+B3:h. r:q"],
      [
        "Con su propia tríada",
        "G7 | F3+B3:q D4:t G4:t B4:t D5:q B4:e G4:e\nCmaj7 | E3+B3:q D4:t G4:t B4:t D5:h",
      ],
    ),
    passage(
      [4, 5],
      "Una tríada menor para el dominante",
      "{Bb} menor sobre {A}7 da {Bb} (♭9), {C#} (tercera) y {F} (♭13). La tríada contiene la tercera del acorde, y por eso la tensión no se desprende de él. Las guías {G} y {C#} bajan un semitono o un tono hasta {F} y {C}.",
      "La versión simple usa el arpegio de {A}7. Escucha qué dos notas cambian y hacia dónde quieren ir.",
      "Para cualquier dominante, busca la tríada menor que está un semitono por encima de su fundamental.",
      ["Arpegio del acorde", "A7 | G3+C#4:q E4:t A4:t C#5:t A4:q E4:q\nDm7 | F3+C4:h. r:q"],
      ["La misma tríada hacia abajo", "A7alt | G3+C#4:q C#5:t Bb4:t F4:t C#4:h\nDm7 | F3+C4:q D4:h r:q"],
    ),
    passage(
      [6, 7],
      "Oscuro y después brillante",
      "{Ab} menor sobre {G}7 aporta ♭9 y ♭13. En el reposo, {D} mayor sobre {C}maj7 aporta {D}, {F#} y {A}: novena, ♯11 y trecena. El mismo recurso sirve para tensar y para iluminar.",
      "En la versión simple el dominante ya es brillante. Al desaparecer el contraste, el reposo pierde efecto.",
      "Elige una tríada oscura para el dominante y otra clara para la tónica. Une las dos por la nota más cercana.",
      [
        "Brillante desde el dominante",
        "G7 | F3+B3:q E4:t A4:t C#5:t E5:q C#5:e A4:e\nCmaj7 | E3+B3+D4:q G4:h.",
      ],
      ["Las tríadas en bloque", "G7alt | F3+B3:q Eb4+Ab4+B4:h.\nCmaj7 | E3+B3:q F#4+A4+D5:h."],
    ),
  ],
  "Disminuidos de paso y tritono": [
    passage(
      [1, 3],
      "Un puente cromático",
      "{C}, {C#} y {D} unen los tres primeros compases por semitonos. {C#}–{E}–{G}–{Bb} son también las notas de {A}7♭9 sin su fundamental. El disminuido funciona como dominante de {D}m7 con un bajo que camina.",
      "La versión simple pasa por {A}m7. La progresión es correcta y el bajo deja de empujar.",
      "Toca las primeras notas de cada compás. Después compara el disminuido con {A}7♭9.",
      [
        "Pasar por {A}m7",
        "Cmaj7 | E4:e G4:e B4:e G4:e E4:q. C4:e\nAm7 | A3:e C4:e E4:e G4:e E4:q C4:q\nDm7 | D4:e F4:e A4:e C5:e A4:q F4:q",
      ],
      ["Con {A}7♭9 en el bajo", "Cmaj7 | E4:h. C4:q\nA7b9 | C#4:e E4:e G4:e Bb4:e G4:q E4:q\nDm7 | D4:h r:h"],
    ),
    passage(
      [3, 5],
      "Repetir el truco un tono arriba",
      "{D}m7 y {Eb} disminuido comparten {A} y {C}. Las otras dos notas suben un semitono. El arpegio termina en {F#}, que sube a {G}, la tercera de {E}m7.",
      "Sin el disminuido, la frase salta de un acorde menor a otro. Con él, cada cambio tiene dirección.",
      "Prueba un disminuido entre dos acordes separados por un tono. Su fundamental es la nota que queda en medio.",
      ["Salto directo", "Dm7 | D4:e F4:e A4:e C5:e A4:q F4:q\nEm7 | G4:e B4:e D5:e E5:e D5:e B4:e G4:q"],
      ["El dominante oculto", "B7b9 | D#4:e F#4:e A4:e C5:e A4:q F#4:q\nEm7 | G4:h r:h"],
    ),
    passage(
      [7, 8],
      "Bajar por el tritono",
      "{Db}7 comparte {F} y {B} con {G}7. Cada arpegio termina en su fundamental: {D}, {Db} y, en el compás siguiente, {C}. La melodía hace oír la bajada del bajo aunque la base esté apagada.",
      "Con {G}7 la línea termina en {D} dos veces y el cromatismo desaparece.",
      "Toca el séptimo compás sin base. Comprueba que se reconocen los dos acordes.",
      ["Con {G}7", "Dm7 G7 | C5:e A4:e F4:e D4:e B4:e G4:e F4:e D4:e\nCmaj7 | C4:e E4:e G4:e B4:e D5:h"],
      [
        "Subir mientras el bajo baja",
        "Dm7 Db7 | D4:e F4:e A4:e C5:e F4:e Ab4:e B4:e Db5:e\nCmaj7 | C5:h r:h",
      ],
    ),
  ],
  "Balada en drop 2": [
    passage(
      [1, 3],
      "Cambiar moviendo dos dedos",
      "De {D}m7 a {G}7 solo bajan {A} a {G} y {C} a {B}. {D} y {F} se quedan. Al llegar a {C}maj7 ocurre lo contrario: se mantienen {G} y {B} y bajan las voces centrales. La segunda voz del acorde cerrado ha bajado una octava, y eso es un drop 2.",
      "La versión simple arpegia los acordes cerrados. Tienen las mismas notas, pero la mano no puede pulsarlos en bloque con comodidad.",
      "Coloca el primer acorde y mueve solo los dedos que cambian. Nombra los que permanecen.",
      [
        "Posición cerrada",
        "Dm7 | D4:q F4:q A4:q C5:q\nG7 | D4:q F4:q G4:q B4:q\nCmaj7 | C4:q E4:q G4:q B4:q",
      ],
      ["Las voces que se mueven", "Dm7 | A3+C5:h. r:q\nG7 | G3+B4:h. r:q"],
    ),
    passage(
      [4, 5],
      "Un disminuido disfrazado",
      "{G}–{C#}–{E}–{Bb} es {A}7♭9 sin fundamental y también un acorde disminuido. {Bb} baja a {A}, {E} a {D}, {C#} a {C} y {G} a {F}. Las cuatro voces descienden hacia {D}m7.",
      "La versión simple cambia {Bb} por {A}. La voz aguda ya no tiene adónde caer.",
      "Desplaza la forma tres trastes. Obtendrás las mismas cuatro notas en otro orden.",
      ["Sin la ♭9", "A7 | G3+C#4+E4+A4:h A4:q G4:q\nDm7 | F3+C4+D4+A4:h r:h"],
      ["Mover tres trastes", "A7b9 | G3+C#4+E4+Bb4:h Bb3+E4+G4+C#5:h\nDm7 | A3+D4+F4+C5:h r:h"],
    ),
    passage(
      [7, 8],
      "Terminar sin fundamental",
      "{E}–{B}–{D}–{G} son tercera, séptima, novena y quinta de {C}maj7. El bajo pone {C}. Después solo {B} baja a {A} y el acorde queda en cuartas justas: {E}–{A}–{D}–{G}.",
      "La versión simple incluye {C}. Es más firme y deja menos espacio al bajo.",
      "Toca el último acorde sin base y luego con ella. Escucha cómo el bajo decide su significado.",
      ["Con fundamental", "Cmaj7 | G3+C4+E4+B4:q. C5:e B4:h\nCmaj7 | G3+C4+E4+B4:h. r:q"],
      ["Cuartas sobre {D}m7", "Dm7 | E3+A3+D4+G4:q D3+G3+C4+F4:h.\nDm7 | D3+G3+C4+F4:h. r:q"],
    ),
  ],
  "Dieciséis compases con un solo arco": [
    passage(
      [1, 4],
      "Presentar un motivo",
      "Silencio, tres notas que suben y una nota larga. {E}–{G}–{B} se convierte en {F}–{A}–{C}: cada altura sube un grado y el ritmo no cambia. El oído reconoce la idea y a la vez nota que avanza.",
      "La versión simple toca corcheas seguidas con notas correctas. Después de escucharla, intenta cantarla de memoria.",
      "Inventa tres notas y una pausa. Repite el ritmo sobre el acorde siguiente con las notas más cercanas.",
      [
        "Sin motivo",
        "Cmaj7 | E4:e G4:e B4:e C5:e D5:e B4:e G4:e E4:e\nAm7 | C5:e A4:e G4:e E4:e D4:e E4:e G4:e A4:e",
      ],
      ["El motivo al revés", "Cmaj7 | r:e B4:e G4:e E4:q. G4:q\nAm7 | A4:h r:h"],
    ),
    passage(
      [9, 11],
      "Guardar la velocidad",
      "Las semicorcheas aparecen después de ocho compases más tranquilos. {A}–{C}–{D}–{E} suena sobre {A}m7 y vuelve sobre {F}maj7, donde son tercera, quinta, trecena y séptima. Cambia el significado y la mano repite el gesto.",
      "La versión simple toca la misma idea en corcheas. ¿Se pierden notas importantes o solo energía?",
      "Practica la célula sola a mitad de tempo. Después colócala una única vez en tu improvisación.",
      [
        "En corcheas",
        "Am7 | A4:e C5:e D5:e E5:e D5:e C5:e A4:q\nEm7 | G4:e A4:e B4:e D5:e B4:h\nFmaj7 | A4:e C5:e D5:e E5:e D5:q C5:q",
      ],
      [
        "La célula con aire",
        "Am7 | A4:s C5:s D5:s E5:s/h r:q A4:s C5:s D5:s E5:s/h r:q\nFmaj7 | A4:s C5:s D5:s E5:s/h r:q E5:h/v",
      ],
    ),
    passage(
      [13, 15],
      "Sostener la cima y bajar",
      "{E} ya había sonado de paso. Aquí se sostiene dos pulsos sobre {G}, donde es la trecena: una nota alta que todavía no descansa. El compás siguiente la deja caer por {C}, {A}, {G} y {E}.",
      "La versión simple toca la cima al principio. Todo lo que viene después suena a retirada.",
      "Decide dónde estará tu nota más alta antes de empezar. Resérvala.",
      ["La cima demasiado pronto", "Fmaj7 | E5:q D5:q C5:q A4:q\nG | B4:q G4:q D4:h\nAm7 | C4:h r:h"],
      [
        "Cima en una nota del acorde",
        "Fmaj7 | C5:q/b2 E5:e D5:e C5:q A4:q\nG | B4:q C5:q D5:h/v\nAm7 | C5:h r:h",
      ],
    ),
  ],
  "Funk con golpes y tritonos": [
    passage(
      [1, 2],
      "El golpe también es una nota",
      "{A} con la palma apoyada marca el uno. El golpe apagado ocupa la última semicorchea del pulso y empuja hacia el ligado {C}–{C#}. La tercera menor y la mayor en un solo ataque son el sabor del blues dentro del funk.",
      "La versión simple toca las alturas en negras. Las notas están y el funk no.",
      "Empieza por el ritmo sin alturas. Cuando el pie y la mano derecha coincidan, añade las notas.",
      ["Solo las alturas", "A7 | A3:q C#4:q E4:q C#4+G4:q\nA7 | A3:q C#4:q G4:q E4:q"],
      [
        "Solo el ritmo",
        "A7 | A3:e/m r:s A3:s/x A3:s/x A3:s/x A3:e/m r:q r:e A3:e/k\nA7 | A3:e/m r:s A3:s/x r:q A3:e/m r:e r:q",
      ],
    ),
    passage(
      [3, 4],
      "Cambiar de acorde medio traste",
      "En {A}7 el tritono era {C#}–{G}. En {D}7 es {C}–{F#}: las dos notas bajan un semitono. El ligado también se traslada, ahora de {F} a {F#}, para caer en la tercera del acorde nuevo.",
      "La versión simple sigue en la pentatónica de {A}. No choca, pero no se oye el cambio de acorde.",
      "Alterna los dos tritonos sin mover el resto de la mano. Hazlo cada vez más corto.",
      ["Quedarse en la pentatónica", "D7 | A3:e r:e C4:e D4:e E4:e D4:e C4:q\nD7 | A3:h r:h"],
      [
        "Solo los tritonos",
        "A7 | r:e C#4+G4:e/k r:q r:e C#4+G4:e/k r:q\nD7 | r:e C4+F#4:e/k r:q r:e C4+F#4:e/k r:q\nA7 | C#4+G4:q r:q r:h",
      ],
    ),
    passage(
      [7, 8],
      "Dos acordes en un compás",
      "{E}7 y {D}7 duran dos pulsos cada uno. El tritono {D}–{G#} baja un tono a {C}–{F#} y la respuesta {B}–{G#} baja a {A}–{F#}. Repetir el dibujo mantiene clara una armonía que va más deprisa.",
      "La versión simple dedica un compás a cada acorde. Compara cuánta energía aporta acelerar el cambio.",
      "Toca solo los acordes cortos, en el primer y el tercer pulso. Después añade las respuestas.",
      [
        "Un acorde por compás",
        "E7 | D4+G#4:e/k r:e B4:e G#4:e B4:h\nD7 | C4+F#4:e/k r:e A4:e F#4:e A4:h\nA7 | A4:h r:h",
      ],
      ["Contestar con silencio", "E7 D7 | D4+G#4:e/k r:e r:q C4+F#4:e/k r:e r:q\nA7 | C#4+G4:q r:q r:h"],
    ),
  ],
  "Una melodía, tres armonías": [
    passage(
      [1, 4],
      "Escuchar la melodía sola",
      "{E} es la tercera de {C}, {A} la de {F} y {F} la de {D}m. La melodía se apoya en terceras y por eso define los acordes sin acompañamiento. La única nota ajena que dura es {G} sobre {F}, la novena.",
      "La versión simple deja las notas largas. Si todavía reconoces la canción, has encontrado su estructura.",
      "Canta la melodía entera antes de armonizarla. Lo que no puedas cantar, tampoco lo podrás acompañar bien.",
      ["Solo las notas largas", "C | E4:h G4:h\nF | A4:h G4:h\nDm | F4:h A4:h\nG | G4:h. r:q"],
      ["Con otro ritmo", "C | r:e E4:e D4:e E4:e G4:h\nF | r:e A4:q. G4:h"],
    ),
    passage(
      [7, 8],
      "La misma nota cambia de papel",
      "{F} era la tercera de {D}m y ahora es la quinta disminuida de {B}m7♭5. {G} era la fundamental de {G} y pasa a ser la ♯9 de {E}7, en roce con {G#}. La melodía no se ha movido.",
      "Compara estos dos compases con su primera armonización. Canta la melodía en ambas sin corregirla.",
      "Toca {G#} y {G} juntas y después separadas por un pulso. Decide cuánto roce quieres.",
      ["La primera armonía", "Dm | F4:q. E4:e F4:q A4:q\nG | G4:h. r:q"],
      ["Resolver en {A}m7", "E7alt | G#3+D4+G4:h. r:q\nAm7 | G3+C4+E4:h. r:q"],
    ),
    passage(
      [11, 12],
      "Un bajo que lo cambia todo",
      "{F}, {B} y {G} podrían ser {G}7. Con {Db} en el bajo son tercera, séptima y ♯11 de {Db}7. La guitarra toca lo mismo y el oído escucha otra cosa.",
      "La versión simple tiene exactamente las mismas notas en la guitarra. Escucha solo el bajo.",
      "Apaga la base y toca el último acorde. Canta primero {G} y después {Db} como bajo.",
      ["Con {G}7", "Dm7 | F3+C4+F4:q. E4:e F4:q A4:q\nG7 | F3+B3+G4:h. r:q"],
      ["Y la resolución", "Db7 | F3+B3+G4:h. r:q\nCmaj7 | E3+B3+G4:h. r:q"],
    ),
  ],
};

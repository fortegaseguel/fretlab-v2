// Contextual tutor for guided lessons. Pure functions: they read the lesson state and return
// what the learner is looking at, what their last change did musically, and what to try next.
// Suggestions are operations the lesson can actually apply; nothing here evaluates performance.
import type { Example } from "./guided-material";
import { chordName, formulas, type HarmonySpan } from "./harmonic-map";
import { noteName } from "./music";
import { chordDegrees, pc, spell, spellOver } from "./theory";
import type { MusicalEvent } from "./components/model";
import { textureInsights, textureLabels, textureLadder, type TextureId } from "./textures";

export type TutorAction =
  | { type: "variation"; mode: string }
  | { type: "transpose"; delta: number }
  | { type: "plan"; plan: string; resource: string }
  | { type: "resource"; resource: string }
  | { type: "seed" }
  | { type: "phase"; phase: number }
  | { type: "skip"; value: boolean }
  | { type: "example"; index: number }
  | { type: "version"; key: string }
  | { type: "listen" }
  | { type: "demo" }
  | { type: "playground" }
  | { type: "texture"; texture: string }
  | { type: "mute"; voice: string };

export type Suggestion = { id: string; label: string; why: string; action: TutorAction };

/** Lesson state the tutor watches. Keep it flat so it can be diffed. */
export type TutorSnapshot = {
  phase: number;
  mode: string;
  delta: number;
  plan: string;
  resource: string;
  seed: number;
  example: number;
  version: string;
  skip: boolean;
  strings: number;
  region: string;
  edits: number;
  texture: string;
  voices: string;
  reach: number;
};

export const variantInsights: Record<string, { name: string; text: string }> = {
  original: { name: "Original", text: "El ejemplo tal como fue escrito, sin voces añadidas." },
  thirds: {
    name: "Terceras inferiores",
    text: "Cada nota de la melodía suma una tercera diatónica por debajo. Es la segunda voz más cercana: compacta y dulce, porque las dos notas suelen pertenecer al mismo acorde.",
  },
  sixths: {
    name: "Sextas inferiores",
    text: "La voz inferior queda una sexta por debajo: es la tercera invertida. Hay más aire entre las voces y en guitarra suele aparecer una cuerda saltada.",
  },
  mixed: {
    name: "Intervalos combinados",
    text: "La voz inferior alterna terceras, cuartas y sextas diatónicas según una semilla. Escucha cuáles suenan estables y cuáles piden moverse.",
  },
  chord: {
    name: "Melodía con apoyo armónico",
    text: "En los ataques fuertes se añaden notas del acorde por debajo de la melodía: el primer paso hacia el chord melody. La melodía sigue arriba.",
  },
  targets: {
    name: "Notas objetivo",
    text: "En los ataques fuertes la melodía se ajusta a la nota del acorde más próxima. Así se oyen los puntos de apoyo de la frase.",
  },
};

const resourceFor: Record<string, string> = {
  thirds: "thirds",
  triads: "triads",
  sevenths: "sevenths",
  pent: "pent",
  voice: "guides",
};

/** Plain description of the material on screen, derived from the example itself. */
export function describeMaterial(
  example: Example,
  delta: number,
  realized?: { bars?: number; frets?: [number, number]; voices?: number },
): string[] {
  const frets = realized?.frets;
  const key = noteName((example.root + delta) % 12);
  const beatsPerBar = example.meter || 4;
  const bars = realized?.bars ?? Math.max(1, Math.ceil(example.beats / beatsPerBar));
  const symbols: string[] = [];
  for (const h of example.chords) {
    const root = (h.root + delta) % 12,
      tonic = (example.root + delta) % 12;
    const name = chordName({ ...h, root }, tonic);
    if (symbols[symbols.length - 1] !== name) symbols.push(name);
  }
  const voices = realized?.voices ?? Math.max(1, ...example.attacks.map((a) => a.notes.length));
  const shortest = Math.min(...example.attacks.map((a) => a.duration));
  const rests = example.attacks.some((a, i) => {
    const following = example.attacks[i + 1];
    return following && following.beat - (a.beat + a.duration) > 0.01;
  });
  const texture =
    voices === 1
      ? "una sola voz"
      : voices === 2
        ? "dos voces a la vez"
        : "hasta " + voices + " notas simultáneas";
  const triplets = example.attacks.some((a) => Math.round(a.duration * 480) % 120 !== 0);
  const rhythm = triplets
    ? "tresillos"
    : shortest < 0.5
      ? "semicorcheas"
      : shortest < 1
        ? "corcheas"
        : "negras o valores largos";
  const lines = [bars + (bars === 1 ? " compás" : " compases") + " en " + key + ", con " + texture + "."];
  if (symbols.length) lines.push("Acordes: " + symbols.join(" – ") + ".");
  lines.push(
    "Ritmo con " +
      rhythm +
      (rests ? " y silencios que dejan respirar la frase." : ", sin silencios intermedios."),
  );
  if (frets)
    lines.push(
      frets[0] === frets[1]
        ? "Todo se toca en el traste " + frets[0] + "."
        : "La digitación usa los trastes " +
            frets[0] +
            " a " +
            frets[1] +
            (frets[0] === 0 ? " (incluye cuerdas al aire)" : "") +
            (frets[1] - frets[0] <= 4
              ? ": cabe en una sola posición de la mano."
              : ": la mano tiene que desplazarse; observa dónde cambia de posición."),
    );
  return lines;
}

/** What the last change did, in musical terms. Returns null when nothing meaningful changed. */
export function explainChange(
  before: TutorSnapshot,
  after: TutorSnapshot,
  ctx: {
    root: number;
    planLabel?: string;
    resourceLabel?: string;
    exampleTitle?: string;
    versionTitle?: string;
    separated?: boolean;
  },
): string | null {
  const parts: string[] = [];
  if (before.phase !== after.phase) {
    parts.push(
      after.phase === 0
        ? "Volviste a Descubrir: escucha el ejemplo completo sin analizarlo todavía."
        : after.phase === 1
          ? ctx.separated
            ? "Ahora las voces suenan por separado, de grave a agudo, para que reconozcas qué hace cada una."
            : "Ahora suena otra versión del mismo material: compara qué se conserva y qué cambia."
          : after.phase === 2
            ? "Etapa de experimentación: el ejemplo ya trae una variante; cámbiala y compara."
            : "Etapa de aplicación: el recurso pasa a una melodía o progresión nueva.",
    );
  }
  if (before.texture !== after.texture)
    parts.push(
      textureLabels[after.texture as TextureId] + ". " + textureInsights[after.texture as TextureId],
    );
  else if (before.voices !== after.voices && after.voices)
    parts.push(
      "Silenciaste " +
        after.voices +
        ". Toca tú esa voz mientras suena el resto: así se aprende a sostener una línea dentro de la textura.",
    );
  else if (before.voices !== after.voices)
    parts.push("Vuelven a sonar todas las voces. Escucha cómo encaja la que practicaste.");
  if (before.mode !== after.mode && after.texture === "original" && variantInsights[after.mode])
    parts.push(variantInsights[after.mode].name + ". " + variantInsights[after.mode].text);
  if (before.delta !== after.delta)
    parts.push(
      "Transportaste a " +
        noteName((ctx.root + after.delta) % 12) +
        ". Las distancias y funciones no cambian; cambian las alturas y la posición en el mástil. Fíjate si la mano tuvo que desplazarse.",
    );
  if (before.plan !== after.plan)
    parts.push(
      after.plan === "original"
        ? "Volviste al ejemplo original de la unidad."
        : "Ahora el recurso se aplica sobre " +
            (ctx.planLabel ?? "otra progresión") +
            ". Sigue qué nota cae en cada cambio de acorde.",
    );
  else if (before.resource !== after.resource && after.plan !== "original")
    parts.push(
      "Mismo recorrido armónico, otro recurso: " +
        (ctx.resourceLabel ?? after.resource) +
        ". Compara qué notas elige en cada acorde.",
    );
  if (before.seed !== after.seed && before.plan === after.plan && before.mode === after.mode)
    parts.push(
      "Nueva realización con las mismas restricciones. Compárala con la anterior: ¿llega mejor a los acordes?",
    );
  if (before.example !== after.example)
    parts.push(
      "Cambiaste de ejemplo" +
        (ctx.exampleTitle ? ": " + ctx.exampleTitle : "") +
        ". Busca qué recurso comparte con el anterior.",
    );
  if (before.version !== after.version && before.example === after.example)
    parts.push(
      "Cambiaste a la versión «" +
        (ctx.versionTitle ?? after.version) +
        "». Compara con la anterior: qué notas son nuevas y sobre qué acorde aparecen.",
    );
  if (before.skip !== after.skip)
    parts.push(
      after.skip
        ? "Las dobles notas ahora saltan una cuerda: más espacio entre voces y otra forma de mano."
        : "Sin salto obligatorio: se busca la posición más compacta.",
    );
  if (before.strings !== after.strings)
    parts.push("Cambiaste las cuerdas disponibles; la digitación se recalculó con las que quedan.");
  if (before.region !== after.region)
    parts.push("Cambiaste la región: el ejemplo se redigitó dentro de los nuevos trastes.");
  if (before.reach !== after.reach)
    parts.push(
      "Cambiaste la extensión máxima de la mano a " +
        (after.reach + 1) +
        " trastes. El motor sigue buscando primero la posición compacta; solo usa la apertura si la necesita.",
    );
  if (before.edits !== after.edits)
    parts.push(
      "Modificaste la progresión. La original se conserva; escucha qué notas de la melodía pasan a ser tensión o resolución.",
    );
  return parts.length ? parts.join(" ") : null;
}

/** Up to three explorations that make sense now and have not been tried yet. */
export function suggestFor(ctx: {
  chapter: string;
  phase: number;
  introStep?: number;
  mode: string;
  plan: string;
  resource: string;
  delta: number;
  root: number;
  skip: boolean;
  examples: number;
  example: number;
  variantsAvailable: boolean;
  separable: boolean;
  versions?: { key: string; title: string }[];
  version?: string;
  firstCadence: { id: string; label: string };
  tried: string[];
  texture?: string;
  texturesAvailable?: boolean;
}): Suggestion[] {
  const out: Suggestion[] = [];
  const transposeBy = ctx.delta === 0 ? 5 : 0;
  const transpose: Suggestion = {
    id: "transpose:" + transposeBy,
    label: transposeBy
      ? "Repite desde " + noteName((ctx.root + transposeBy) % 12)
      : "Vuelve a la tonalidad original",
    why: "Si la idea es la misma en otra tonalidad, entiendes la relación y no solo una posición.",
    action: { type: "transpose", delta: transposeBy },
  };
  const playground: Suggestion = {
    id: "playground",
    label: "Llévalo al Playground",
    why: "Allí puedes cambiar región, acordes y recursos sin límites y volver a esta lección.",
    action: { type: "playground" },
  };
  if (ctx.introStep !== undefined) {
    if (ctx.introStep === 0)
      out.push({
        id: "listen",
        label: "Escúchalo en el instrumento",
        why: "Ver la distancia en el mástil y oírla fija la relación entre sonido y forma.",
        action: { type: "listen" },
      });
    out.push(transpose);
    if (ctx.chapter === "thirds" && ctx.introStep === 2 && !ctx.skip)
      out.push({
        id: "skip:true",
        label: "Exige salto de cuerda",
        why: "Las sextas suelen tocarse saltando una cuerda: compara la forma de la mano.",
        action: { type: "skip", value: true },
      });
    out.push(playground);
  } else {
    if (
      ctx.versions &&
      ctx.versions.length > 1 &&
      ctx.plan === "original" &&
      ctx.tried.filter((t) => t.startsWith("version:")).length < 2
    ) {
      const i = Math.max(
        0,
        ctx.versions.findIndex((v) => v.key === ctx.version),
      );
      const following = ctx.versions[(i + 1) % ctx.versions.length];
      out.push({
        id: "version:" + following.key,
        label: "Escucha la versión «" + following.title + "»",
        why: "La misma idea con otro material: identifica qué notas cambian y cómo cambia el color sobre el acorde.",
        action: { type: "version", key: following.key },
      });
    }
    if (ctx.texturesAvailable) {
      const at = textureLadder.indexOf((ctx.texture ?? "original") as TextureId);
      const following = textureLadder[at + 1];
      if (following)
        out.push({
          id: "texture:" + following,
          label: at < 0 ? "Quédate solo con la melodía" : "Añade: " + textureLabels[following].toLowerCase(),
          why:
            at < 0
              ? "Antes de armonizar, toca la línea sola: es lo que el oyente debe reconocer en cualquier arreglo."
              : textureInsights[following],
          action: { type: "texture", texture: following },
        });
    }
    if (ctx.texture && ["bass", "three", "full"].includes(ctx.texture))
      out.push({
        id: "mute:melody",
        label: "Silencia la melodía y tócala tú",
        why: "El acompañamiento sigue sonando: comprueba que tu melodía cae sobre cada acorde.",
        action: { type: "mute", voice: "melody" },
      });
    if (ctx.phase === 0 && ctx.separable)
      out.push({
        id: "phase:1",
        label: "Escucha las voces por separado",
        why: "Separar lo que suena junto es el primer paso para entender cómo está construido.",
        action: { type: "phase", phase: 1 },
      });
    if (ctx.plan === "original" && ctx.variantsAvailable) {
      for (const mode of ["thirds", "sixths", "chord", "targets"])
        if (mode !== ctx.mode)
          out.push({
            id: "variation:" + mode,
            label: "Prueba " + variantInsights[mode].name.toLowerCase(),
            why: variantInsights[mode].text,
            action: { type: "variation", mode },
          });
    }
    if (ctx.examples > 1)
      out.push({
        id: "example:" + ((ctx.example + 1) % ctx.examples),
        label: "Escucha el ejemplo siguiente",
        why: "Otro ejemplo del mismo recurso muestra qué es esencial y qué es decorado.",
        action: { type: "example", index: (ctx.example + 1) % ctx.examples },
      });
    if (ctx.plan === "original" && ctx.chapter !== "cadences" && ctx.chapter !== "repertoire")
      out.push({
        id: "plan:" + ctx.firstCadence.id,
        label: "Aplícalo sobre " + ctx.firstCadence.label,
        why: "Un recurso se entiende de verdad cuando sigue cambios de acorde.",
        action: { type: "plan", plan: ctx.firstCadence.id, resource: resourceFor[ctx.chapter] ?? "motif" },
      });
    if (ctx.plan !== "original" && ctx.resource !== "designed")
      out.push({
        id: "seed",
        label: "Genera otra realización",
        why: "Misma progresión y restricciones, otra solución: compara cuál llega mejor a los acordes.",
        action: { type: "seed" },
      });
    if (ctx.plan !== "original" && ctx.resource !== "guides")
      out.push({
        id: "resource:guides",
        label: "Cámbialo a notas guía",
        why: "Terceras y séptimas resumen la progresión: escucha cómo se mueven por semitono o tono.",
        action: { type: "resource", resource: "guides" },
      });
    out.push(transpose, playground);
  }
  return out.filter((s) => !ctx.tried.includes(s.id)).slice(0, 3);
}

/** Short names for the exploration log. */
export function triedLabel(id: string, root: number): string | null {
  const [kind, value] = id.split(":");
  if (kind === "variation") return variantInsights[value]?.name ?? null;
  if (kind === "transpose") return "Transportar a " + noteName((root + Number(value)) % 12);
  if (kind === "plan") return "Otra progresión";
  if (kind === "resource") return "Otro recurso";
  if (kind === "seed") return "Otra realización";
  if (kind === "example") return "Otro ejemplo";
  if (kind === "version") return "Otra versión";
  if (kind === "skip") return "Salto de cuerda";
  if (kind === "strings") return "Cuerdas";
  if (kind === "region") return "Región";
  if (kind === "edits") return "Editar progresión";
  if (kind === "listen") return "Escuchar en el instrumento";
  if (kind === "demo") return "Demostración";
  if (kind === "phase") return null;
  if (kind === "mute") return "Tocar la melodía con acompañamiento";
  if (kind === "texture") return textureLabels[value as TextureId] ?? null;
  return null;
}

const degreeBySemitones = ["1", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];
/** Note name spelled from its degree over the tonic, e.g. E♭ (♭5) in A. */
export function degreeName(pitch: number, tonic: number) {
  const semis = (((pitch - tonic) % 12) + 12) % 12;
  const degree = degreeBySemitones[semis];
  return spell(tonic, semis, degree) + " (" + degree + ")";
}

/** Notes whose chord gives them another name than the key, e.g. A♯ (3 de F♯7) in A. */
export function chordSpellings(events: MusicalEvent[], harmony: HarmonySpan[], tonic: number) {
  const names = new Map<number, string>();
  for (const e of events) {
    if (e.track !== "lead" || e.pitch === undefined) continue;
    const h = harmony.find((c) => c.start <= e.startTick && e.startTick < c.end);
    const index = h ? formulas[h.quality].map(pc).indexOf(pc(e.pitch - h.root)) : -1;
    if (!h || index < 0) continue;
    const name = spellOver(e.pitch, h, tonic);
    if (name !== degreeName(e.pitch, tonic).split(" ")[0])
      names.set(
        pc(e.pitch),
        name + " (" + chordDegrees[h.quality][index] + " de " + chordName(h, tonic) + ")",
      );
  }
  return names;
}

/** Which pitch classes appeared or disappeared after a change (ignored when transposing). */
export function pitchDiff(
  before: number[],
  after: number[],
  tonic = 0,
  chordNames: Map<number, string> = new Map(),
): string | null {
  const b = new Set(before.map((p) => ((p % 12) + 12) % 12)),
    a = new Set(after.map((p) => ((p % 12) + 12) % 12));
  const order = (x: number, y: number) => ((x - tonic + 12) % 12) - ((y - tonic + 12) % 12);
  const added = [...a].filter((p) => !b.has(p)).sort(order);
  const removed = [...b].filter((p) => !a.has(p)).sort(order);
  if (!added.length && !removed.length) return null;
  const names = (ps: number[]) => ps.map((p) => chordNames.get(p) ?? degreeName(p, tonic)).join(", ");
  return [
    added.length ? "Notas nuevas: " + names(added) + "." : "",
    removed.length ? "Ya no suenan: " + names(removed) + "." : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** What the fingering asks of the left hand, in plain words. */
export function describeFingering(
  f: {
    span: number;
    reach: number;
    revoiced: string[];
    shifts: { beat: number; from: number; to: number }[];
  },
  meter: number,
): string[] {
  const lines: string[] = [];
  lines.push(
    f.span <= 3
      ? "Postura compacta: un dedo por traste. El número junto a cada nota que suena indica el dedo (1 índice … 4 meñique)."
      : "Postura extendida: en algún momento la mano cubre " +
          (f.span + 1) +
          " trastes. Los dedos marcados en naranja se estiran fuera de la caja de cuatro trastes.",
  );
  if (!f.shifts.length) lines.push("Toda la frase se toca sin mover la mano.");
  else {
    const first = f.shifts
      .slice(0, 2)
      .map(
        (x) => "compás " + (Math.floor(x.beat / meter) + 1) + " (del traste " + x.from + " al " + x.to + ")",
      )
      .join(" y ");
    lines.push(
      "La mano cambia de posición " +
        f.shifts.length +
        (f.shifts.length === 1 ? " vez" : " veces") +
        ": " +
        first +
        (f.shifts.length > 2 ? ", entre otros" : "") +
        ". Prepara el cambio con el dedo que queda en común o con una cuerda al aire.",
    );
  }
  for (const r of f.revoiced.slice(0, 2)) lines.push("Disposición adaptada: " + r);
  return lines;
}

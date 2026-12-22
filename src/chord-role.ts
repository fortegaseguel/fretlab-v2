import { chordName, formulas, type HarmonySpan } from "./harmonic-map";
import { pc } from "./theory";

const has = (h: HarmonySpan, n: number) => formulas[h.quality].map(pc).includes(n);
const isDominant = (h: HarmonySpan) => has(h, 4) && has(h, 10);
const isDiminished = (h: HarmonySpan) => has(h, 3) && has(h, 6) && !has(h, 10);

/**
 * What a chord does in the progression, in a few words: where it pushes, where it rests, where it
 * comes from. It reads the chord, the one that follows and the key, as a guitarist would.
 */
export function chordRole(
  h: HarmonySpan,
  next: HarmonySpan | undefined,
  tonic: number,
  harmony: HarmonySpan[],
) {
  const degree = pc(h.root - tonic);
  const to = next && pc(next.root - h.root);
  const there = next ? chordName(next, tonic) : "";
  const home = harmony.find((x) => pc(x.root) === pc(tonic));
  const minorKey = !!home && has(home, 3);
  const scale = minorKey ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11];
  const outside = formulas[h.quality].some((n) => !scale.includes(pc(h.root - tonic + n)));
  if (degree === 0)
    return isDominant(h) && !minorKey ? "Tónica con séptima: blues" : "Tónica: aquí se descansa";
  if (isDominant(h)) {
    if (to === 5)
      return pc(next!.root - tonic) === 0
        ? "Dominante: empuja a " + there
        : "Dominante secundario: va a " + there;
    if (to === 11) return "Sustituto tritonal: baja a " + there;
    if (degree === 10) return "♭VII7: la puerta de atrás";
    if (degree === 5) return "IV7: el color del blues";
    return "Dominante que no resuelve";
  }
  if (isDiminished(h) && to === 1) return "Disminuido de paso: sube a " + there;
  if (isDiminished(h) || h.quality === "m7b5")
    return next && isDominant(next) && to === 5
      ? (h.quality === "m7b5" ? "Semidisminuido" : "Disminuido") + ": prepara el " + there
      : "Tensión: pide moverse";
  if (h.quality === "aug") return next ? "Aumentado: empuja a " + there : "Aumentado: queda en el aire";
  if (next && isDominant(next) && to === 5 && has(h, 3)) return "Prepara el dominante " + there;
  if (outside) return minorKey ? "Prestado del mayor" : "Prestado del menor";
  if (degree === 5 || degree === 2) return "Subdominante: se aleja de casa";
  if (degree === 7) return "Dominante sin séptima: pide volver";
  if ((degree === 9 && !minorKey) || (degree === 8 && minorKey) || degree === 4 || degree === 3)
    return "Sustituye a la tónica";
  return "Color de paso";
}

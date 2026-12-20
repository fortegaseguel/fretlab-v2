import { usePreference } from "./preferences";
import { pc } from "./theory";

// One key for the whole app. Everything opens in C until the student chooses another one, and that
// one stays in the lessons, the final pieces and the Playground.
const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < 12;
export const useTonic = () => usePreference<number>("tonic", 0, valid);
/** The key, for what does not need to follow its changes. */
export function readTonic() {
  try {
    const n = JSON.parse(localStorage.getItem("fretlab.pref.tonic") ?? "0");
    return valid(n) ? (n as number) : 0;
  } catch {
    return 0;
  }
}
/** Semitones from a written key to the chosen one, by the shortest way. */
export function offsetTo(tonic: number, written: number) {
  const up = pc(tonic - written);
  return up > 6 ? up - 12 : up;
}

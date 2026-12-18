import type { Example } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
import { pc } from "./theory";
// A chord edit is [offset from the key root, quality]; null keeps the original chord.
export type ChordEdit = [number, HarmonySpan["quality"]] | null;
export const editableQualities: HarmonySpan["quality"][] = [
  "major",
  "minor",
  "dim",
  "aug",
  "maj7",
  "m7",
  "7",
  "m7b5",
  "dim7",
  "7b9",
  "7alt",
  "mMaj7",
  "m6",
];
export function hasEdits(edits?: ChordEdit[]) {
  return !!edits?.some((e) => e !== null);
}
// Reharmonize: the melody is kept, only the harmony changes, marked as "modified".
export function editChords(e: Example, edits?: ChordEdit[]): Example {
  if (!hasEdits(edits)) return e;
  const chords = e.chords.map((h, i) => {
    const edit = edits![i];
    return edit ? { ...h, root: pc(e.root + edit[0]), quality: edit[1], origin: "modified" as const } : h;
  });
  return { ...e, chords, title: e.title + " · rearmonizada" };
}

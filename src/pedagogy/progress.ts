import { courseChapters } from "./sequence";
import { DONE } from "../sync";

// The student's state, kept apart from the content. Four states, each one a step further:
//   explored  – the lesson was opened;
//   practised – the examples were played in Experimentar or Aplicar;
//   completed – the student went through the lesson to its end;
//   assessed  – a check with an answer was passed (the ear training of the lesson).
// Visiting a lesson never counts as knowing it. The log is a list of «id@state» strings, so two devices
// join their copies by adding, as with the rest of the synced data (src/sync.ts).
export type ProgressState = "explored" | "practised" | "completed" | "assessed";
export const states: ProgressState[] = ["explored", "practised", "completed", "assessed"];
export const stateLabels: Record<ProgressState, string> = {
  explored: "Explorada",
  practised: "Practicada",
  completed: "Completada",
  assessed: "Comprobada",
};
/** The new log. The previous course kept «chapter:unit» keys in fretlab.guided.done; they are not read. */
export const PROGRESS = DONE;

export const entry = (id: string, state: ProgressState) => id + "@" + state;
export function readProgress(storage: Pick<Storage, "getItem"> = localStorage): string[] {
  try {
    const value = JSON.parse(storage.getItem(PROGRESS) || "[]");
    return Array.isArray(value) ? value.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
/** Adds a state to the log, joined with what another device may have written meanwhile. */
export function record(log: string[], id: string, state: ProgressState, storage: Storage = localStorage) {
  const key = entry(id, state);
  if (log.includes(key) && readProgress(storage).includes(key)) return log;
  const next = [...new Set([...readProgress(storage), ...log, key])];
  storage.setItem(PROGRESS, JSON.stringify(next));
  return next;
}
export const has = (log: string[], id: string, state: ProgressState) => log.includes(entry(id, state));
/** The furthest state reached in a lesson. */
export function stateOf(log: string[], id: string): ProgressState | undefined {
  for (let i = states.length - 1; i >= 0; i--) if (has(log, id, states[i])) return states[i];
  return undefined;
}
/** How many lessons of a list reached each state. Completing implies practising; assessing is apart. */
export function tally(log: string[], ids: string[]) {
  const count = (test: (id: string) => boolean) => ids.filter(test).length;
  return {
    total: ids.length,
    explored: count((id) => stateOf(log, id) !== undefined),
    practised: count((id) => has(log, id, "practised") || has(log, id, "completed")),
    completed: count((id) => has(log, id, "completed")),
    assessed: count((id) => has(log, id, "assessed")),
  };
}
export const chapterTally = (log: string[], chapter: string) =>
  tally(log, courseChapters.find((c) => c.id === chapter)?.lessons ?? []);
export const blockTally = (log: string[], block: number) =>
  tally(
    log,
    courseChapters.filter((c) => c.block === block).flatMap((c) => c.lessons),
  );

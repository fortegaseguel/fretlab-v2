import { designedCadence } from "./cadence-studies";
import { realize, type Example } from "./guided-material";
import { progressionExample, type Resource } from "./progression-study";
import { editChords, type ChordEdit } from "./progression-edit";
import type { Material } from "./session";
// Everything needed to rebuild a lesson example outside the lesson, without reconstructing it by hand.
export type LessonContext = {
  label: string;
  kind: "designed" | "generated" | "fixed";
  studyId?: string;
  plan?: string;
  resource?: Resource;
  seed: number;
  variant: number;
  base: Example;
  edits: ChordEdit[];
  delta: number;
  register: number | "auto";
  strings: number[];
  skip: boolean;
  /** Widest hand opening allowed (3 compact … 5 wide). */
  reach?: number;
  min: number;
  max: number;
};
export function lessonExample(l: LessonContext): Example {
  if (l.kind === "designed" && l.studyId)
    return editChords(designedCadence(l.studyId, l.base.root, l.variant), l.edits);
  if (l.kind === "generated" && l.plan && l.resource)
    return progressionExample(l.plan, l.resource, l.base.root, l.seed, l.edits);
  return editChords(l.base, l.edits);
}
export function realizeLesson(l: LessonContext): Material {
  const m = realize(
    lessonExample(l),
    Math.min(l.min, l.max),
    Math.max(l.min, l.max),
    { maxSpan: 3, maxReach: l.reach ?? 4, stringPolicy: l.skip ? "skip" : "auto", strings: l.strings },
    l.delta,
    l.register,
  );
  return { ...m, lesson: l };
}

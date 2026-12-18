import { advancedGuides, type Passage } from "./advanced-guides";
import { completeGuides } from "./complete-guides";

/** Guided reading of every complete study, by the title of the study. */
export const studyGuides: Record<string, Passage[] | undefined> = { ...completeGuides, ...advancedGuides };

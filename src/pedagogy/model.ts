// The pedagogical architecture of FretLab, in six separate pieces:
//   1. content repository: the modules where lessons are written (src/units, guides, V1 studies);
//   2. concepts and relations: grammar.ts (principles) and degrees.ts (relations between degrees);
//   3. recommended prerequisites: sequence.ts (per chapter) and the lesson context;
//   4. pedagogical sequences: sequence.ts (Chapter 0 and seven blocks) and routes.ts (eight routes);
//   5. the student's state: progress.ts;
//   6. presentation and navigation: CourseHome, Guided and the panels in src/components.
// A lesson is identified by its id. Its place in the course is never its identity.

/** What the refactor did with each lesson of the previous course. */
export type Decision =
  "conservar" | "reordenar" | "contextualizar" | "ampliar" | "dividir" | "integrar" | "crear";

export type RouteId =
  "mastil" | "terceras" | "frase" | "color" | "oido" | "tecnica" | "estilos" | "nofuncional";

export type PrincipleId =
  | "intervalos"
  | "terceras"
  | "arpegios"
  | "quintas"
  | "semitonos"
  | "escalas"
  | "transformo"
  | "motivos"
  | "modulaciones"
  | "oido";

/** Where a lesson is written: a unit of a content module or one of its introductory steps. */
export type Source = { chapter: string; unit: number } | { chapter: string; step: number };

export type Lesson = {
  id: string;
  at: Source;
  decision: Decision;
  routes: RouteId[];
  principles: PrincipleId[];
  /** Why the lesson is here and what it adds, in the student's words. */
  context?: string;
};

export type Block = {
  /** 0 is the introductory chapter; 1 to 7 are the blocks. */
  n: number;
  title: string;
  question: string;
  summary: string;
  /** Stages of the harmonic axis of the audit that the block covers. */
  stages: string;
};

export type CourseChapter = {
  id: string;
  block: number;
  title: string;
  question: string;
  lessons: string[];
  /** Chapters worth having practised before. A suggestion: nothing is locked. */
  needs: string[];
};

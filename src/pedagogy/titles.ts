import { introStepsFor, unitTitlesFor } from "../course";
import { lessons } from "./lessons";

// Titles as the course shows them. The content modules repeat generic titles («Escuchar la escala» in
// three chapters); in one sequence they need to say what makes each one different.
const own: Record<string, string> = {
  "escuchar-escala-intervalos": "Escuchar la escala por intervalos",
  "escuchar-escala-triadas": "Escuchar la escala en tríadas",
  "escuchar-escala-tetradas": "Escuchar la escala en tétradas",
  "progresiones-basicas-intervalos": "Progresiones básicas a dos voces",
  "progresiones-basicas-triadas": "Progresiones básicas con tríadas",
  "progresiones-tetradas": "Progresiones básicas con tétradas",
  "fraseo-aplicacion-intervalos": "Fraseo con intervalos",
  "fraseo-aplicacion-triadas": "Fraseo con tríadas",
  "fraseo-aplicacion-tetradas": "Fraseo con tétradas",
  "arpegios-triadas": "Arpegios de tríadas",
  "arpegios-tetradas": "Arpegios de tétradas",
  "pregunta-respuesta-cadencia": "Pregunta y respuesta: semicadencia y cadencia",
  "oido-triadas": "Oído: qué canta arriba y si reposa",
  "sonoridad-triadas": "Sonoridad de las tríadas",
  "frases-triadas": "Frases con tríadas",
  "progresiones-inversiones": "Progresiones con inversiones",
  "chord-melody-triadas": "Chord melody con tríadas",
};

export function titleOf(id: string): string {
  if (own[id]) return own[id];
  const l = lessons[id];
  if (!l) return id;
  return "step" in l.at
    ? introStepsFor(l.at.chapter)[l.at.step]
    : (unitTitlesFor(l.at.chapter)[l.at.unit] ?? id);
}

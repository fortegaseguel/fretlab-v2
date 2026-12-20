// The original studies and the songs keep their full name in their data. On screen, one line.
const short: Record<string, string> = {
  "Am · E7 · Am — de pentatónica a tensión dirigida": "Am–E7–Am: de la pentatónica a la tensión",
  "11 · Conducción bidireccional y combinación de escalas: I–V7–I": "Conducción en dos direcciones",
  "When the Saints Go Marching In · tradicional": "When the Saints · tradicional",
};
export const shortTitle = (title: string) => (short[title] ?? title).replace(/^\d+ · /, "");

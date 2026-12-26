// Content repository: the modules where lessons are written, by subject. They are not the course.
// The order of study, the blocks and the routes live in src/pedagogy (sequence.ts and routes.ts); a
// lesson is found there by its id, and a module only says where its material is written.
export const chapterLabels: Record<string, string> = {
  navigation: "Rutas y posiciones",
  development: "Desarrollo melódico y ritmo",
  chromatic: "Cromatismos y disminuidos de paso",
  colors: "Escalas sobre el dominante",
  timing: "El momento de resolver",
  interchange: "Intercambio modal",
  harmony: "Estructuras superiores y voicings",
  solos: "Del motivo al solo",
  layers: "Por capas: una nota, dos, tres",
  thirds: "Intervalos y segunda voz",
  triads: "Tríadas y construcción",
  sevenths: "Tétradas y arpegios",
  pent: "Pentatónicas y fraseo",
  phrasing: "Construcción de frases",
  modes: "Modos y escalas menores",
  voice: "Conducción y resolución",
  cadences: "Cuatro progresiones de referencia",
  original: "Estudios de lenguaje",
  styles: "Estilos",
  repertoire: "Repertorio aplicado",
  welcome: "Cómo aprenderás música con FretLab",
  spiral: "Lecciones del eje armónico",
};
/** Every content module. The order is the order of the files, not of study. */
export const chapterOrder = Object.keys(chapterLabels);

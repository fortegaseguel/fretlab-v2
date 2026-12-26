import { describe, expect, it } from "vitest";
import { markNotes, speakable, spanishVoices } from "./narration";
import { localStudy } from "./workshops";

describe("narrador", () => {
  it("lee las notas marcadas en solfeo, transpuestas", () => {
    expect(speakable(localStudy(markNotes("{G}7 resuelve en {C}."), 0))).toBe("Sol siete resuelve en Do.");
    expect(speakable(localStudy(markNotes("{D}m7 y {B}m7♭5"), 0))).toBe(
      "Re menor séptima y Si semidisminuido",
    );
    expect(speakable(localStudy(markNotes("{C}"), 1))).toMatch(/^Re bemol$|^Do sostenido$/);
  });
  it("lee acordes sin marcar pero no confunde la palabra «A»", () => {
    expect(speakable("A veces Dm7 va a G7.")).toBe("A veces Re menor séptima va a Sol siete.");
    expect(speakable("Sobre B♭ suena bien.")).toBe("Sobre Si bemol suena bien.");
  });
  it("lee los grados de una progresión y deja los verbos", () => {
    expect(speakable("El I–V–I y el ii–V7–I.")).toBe("El uno, cinco, uno y el dos, cinco siete, uno.");
    expect(speakable("Lo vi ayer.")).toBe("Lo vi ayer.");
    expect(speakable("Toca el viiø.")).toBe("Toca el siete semidisminuido.");
  });
  it("prefiere voces en español", () => {
    const v = (lang: string) => ({ lang }) as SpeechSynthesisVoice;
    expect(spanishVoices([v("en-US"), v("es-ES"), v("es-CL")]).map((x) => x.lang)).toEqual([
      "es-CL",
      "es-ES",
    ]);
  });
});

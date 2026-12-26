import { describe, expect, it } from "vitest";
import { markNotes, speakable, spanishVoices } from "./narration";
import { localStudy } from "./workshops";
import { chunks } from "./voice-client";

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

describe("frases para la voz del servidor", () => {
  it("empieza con una frase corta y agrupa el resto sin pasar del límite", () => {
    const text =
      "Reposo, movimiento y resolución. Subunidad uno: Escucha. " + "Toca la voz de arriba. ".repeat(20);
    const c = chunks(text, 120);
    expect(c[0]).toBe("Reposo, movimiento y resolución.");
    expect(c.every((x) => x.length <= 120)).toBe(true);
    expect(c.join(" ").replace(/\s+/g, " ")).toBe(text.trim().replace(/\s+/g, " "));
  });
  it("corta una frase demasiado larga por comas o espacios", () => {
    const long = Array.from({ length: 40 }, (_, i) => "nota " + i).join(", ") + ".";
    const c = chunks(long, 80);
    expect(c.length).toBeGreaterThan(1);
    expect(c.every((x) => x.length <= 80)).toBe(true);
  });
});

import {
  textureLabels,
  textureLadder,
  voiceLabels,
  type TextureId,
  type TextureOptions,
  type VoiceRole,
} from "../textures";

/** Texture ladder (melody → chord melody), custom voices and per-voice muting for practice. */
export function TextureControls({
  texture,
  onTexture,
  custom,
  onCustom,
  voices,
  muted,
  onMuted,
  report,
  span,
}: {
  texture: TextureId;
  onTexture: (t: TextureId) => void;
  custom: TextureOptions;
  onCustom: (o: TextureOptions) => void;
  voices: VoiceRole[];
  muted: VoiceRole[];
  onMuted: (v: VoiceRole[]) => void;
  report: string[];
  span: number;
}) {
  const options: TextureId[] = ["original", ...textureLadder, "custom"];
  const set = <K extends keyof TextureOptions>(k: K, v: TextureOptions[K]) => onCustom({ ...custom, [k]: v });
  return (
    <section className="texture-controls" aria-labelledby="texture-title">
      <div className="texture-head">
        <h3 id="texture-title">Textura</h3>
        <p className="meta">De la melodía sola al acorde completo: cada voz se escribe, se digita y suena.</p>
      </div>
      <div className="texture-ladder" role="group" aria-label="Textura">
        {options.map((id, i) => (
          <button
            key={id}
            type="button"
            aria-pressed={texture === id}
            className={texture === id ? "selected" : ""}
            onClick={() => onTexture(id)}
          >
            {id !== "original" && id !== "custom" ? <span className="step-index">{i}</span> : null}
            {textureLabels[id]}
          </button>
        ))}
      </div>
      {texture === "custom" && (
        <div className="texture-custom">
          <fieldset>
            <legend>Voces</legend>
            <label>
              <input
                type="checkbox"
                checked={custom.second}
                onChange={(e) => set("second", e.target.checked)}
              />{" "}
              Segunda voz
            </label>
            <label>
              <input type="checkbox" checked={custom.bass} onChange={(e) => set("bass", e.target.checked)} />{" "}
              Bajo
            </label>
            <label>
              <input
                type="checkbox"
                checked={custom.inner}
                onChange={(e) => set("inner", e.target.checked)}
              />{" "}
              Voz interna (notas guía)
            </label>
            <label>
              <input type="checkbox" checked={custom.full} onChange={(e) => set("full", e.target.checked)} />{" "}
              Acorde completo
            </label>
          </fieldset>
          <label>
            Segunda voz{" "}
            <select
              value={custom.secondInterval}
              onChange={(e) => set("secondInterval", e.target.value as TextureOptions["secondInterval"])}
            >
              <option value="auto">Tercera o sexta según el acorde</option>
              <option value="third">Siempre terceras</option>
              <option value="sixth">Siempre sextas</option>
            </select>
          </label>
          <label>
            Bajo{" "}
            <select
              value={custom.bassLine}
              onChange={(e) => set("bassLine", e.target.value as TextureOptions["bassLine"])}
            >
              <option value="root">Fundamentales</option>
              <option value="smooth">Conducido (inversiones para moverse poco)</option>
            </select>
          </label>
          <label>
            Apoyos{" "}
            <select
              value={custom.supports}
              onChange={(e) => set("supports", e.target.value as TextureOptions["supports"])}
            >
              <option value="chord">En cada cambio de acorde y de compás</option>
              <option value="strong">También en los tiempos fuertes</option>
            </select>
          </label>
        </div>
      )}
      {voices.length > 1 && (
        <div className="voice-toggles" role="group" aria-label="Voces que suenan">
          <span className="meta">Suenan:</span>
          {voices.map((v) => {
            const on = !muted.includes(v);
            return (
              <button
                key={v}
                type="button"
                className={"voice-chip voice-" + v}
                aria-pressed={on}
                title={on ? "Silenciar para tocarla tú" : "Volver a escucharla"}
                onClick={() => onMuted(on ? [...muted, v] : muted.filter((x) => x !== v))}
              >
                {voiceLabels[v]}
              </button>
            );
          })}
          {muted.length ? (
            <span className="meta">Lo silenciado se sigue viendo: tócalo tú con el resto.</span>
          ) : null}
        </div>
      )}
      {(report.length > 0 || span > 3) && (
        <div className="texture-report" role="status">
          {span > 3 && (
            <p>Para que quepan todas las voces la mano se abre a {span + 1} trastes en algunos momentos.</p>
          )}
          {report.length > 0 && (
            <ul>
              {report.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

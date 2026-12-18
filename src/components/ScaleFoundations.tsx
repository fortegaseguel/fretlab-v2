import { useMemo, useState } from "react";
import { scaleOptions, buildDegrees, foundationExample, type FoundationKind } from "../scale-foundations";
import { realize } from "../guided-material";
import { noteName } from "../music";
import { spell } from "../theory";
import { usePreference, fretValid } from "../preferences";
import { Instrument } from "./Instrument";
import { RegionBar } from "./RegionBar";
import type { Material } from "../session";
const kinds: [FoundationKind, string][] = [
  ["scale", "Escala completa"],
  ["intervals", "Intervalos"],
  ["triads", "Tríadas"],
  ["sevenths", "Tétradas"],
  ["arpeggios", "Arpegios"],
];
export function ScaleFoundations({
  scope = "guided",
  initialKind = "scale",
  initialRoot = 0,
  fixedKind,
  initialVoices = 4,
  externalRegion,
  tonic,
  onTonic,
  onSave,
  onJam,
}: {
  scope?: string;
  initialKind?: FoundationKind;
  initialRoot?: number;
  fixedKind?: FoundationKind;
  initialVoices?: number;
  externalRegion?: { min: number; max: number; register: number | "auto"; strings: number[]; skip: boolean };
  /** Key of the lesson. When given, it decides the tonic and the selector changes the lesson. */
  tonic?: number;
  onTonic?: (root: number) => void;
  onSave: (m: Material) => void;
  onJam: (m: Material) => void;
}) {
  const [ownRoot, setOwnRoot] = usePreference(scope + ".foundation.root", initialRoot),
    [scaleId, setScaleId] = usePreference(scope + ".foundation.scale", scaleOptions[0].id),
    [selectedKind, setKind] = useState<FoundationKind>(initialKind),
    [interval, setInterval] = usePreference(scope + ".foundation.interval", 3),
    [voices, setVoices] = useState(initialVoices),
    [degree, setDegree] = useState<number | undefined>(),
    [min, setMin] = usePreference<number>(scope + ".foundation.min", 0, fretValid),
    [max, setMax] = usePreference<number>(scope + ".foundation.max", 12, fretValid),
    [register, setRegister] = usePreference<number | "auto">(scope + ".foundation.register", "auto");
  const root = tonic ?? ownRoot,
    setRoot = onTonic ?? setOwnRoot;
  const kind = fixedKind ?? selectedKind;
  const [demo, setDemo] = useState(0);
  const scale = scaleOptions.find((s) => s.id === scaleId) ?? scaleOptions[0];
  const rows = useMemo(
    () =>
      buildDegrees(
        root,
        scale.notes,
        kind === "intervals" ? 2 : kind === "triads" ? 3 : kind === "sevenths" ? 4 : voices,
        interval,
      ),
    [root, scale, kind, voices, interval],
  );
  const effective = externalRegion ?? { min, max, register, strings: [1, 2, 3, 4, 5, 6], skip: false };
  const result = useMemo(() => {
    try {
      const m = realize(
        foundationExample(root, scale.notes, kind, interval, voices, degree),
        Math.min(effective.min, effective.max),
        Math.max(effective.min, effective.max),
        { maxSpan: 3, strings: effective.strings, stringPolicy: effective.skip ? "skip" : "auto" },
        0,
        effective.register,
      );
      return {
        material: { ...m, source: scope === "playground" ? ("playground" as const) : ("study" as const) },
        error: "",
      };
    } catch (e) {
      return { material: null, error: String(e) };
    }
  }, [
    root,
    scale,
    kind,
    interval,
    voices,
    degree,
    effective.min,
    effective.max,
    effective.register,
    externalRegion?.strings,
    externalRegion?.skip,
    scope,
  ]);
  return (
    <section className="foundation-workshop">
      <div className="sectionhead">
        <h2>De la escala al acorde</h2>
        <small>FUNDAMENTOS SONOROS</small>
      </div>
      <div className="controls">
        <label>
          Tónica{" "}
          <select value={root} onChange={(e) => setRoot(+e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {noteName(i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Escala / modo{" "}
          <select
            value={scale.id}
            onChange={(e) => {
              setScaleId(e.target.value);
              setDegree(undefined);
            }}
          >
            {scaleOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.family}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="scale-notes">
        {scale.notes.map((n, i) => (
          <span className="degree-card" key={i}>
            <small>{i + 1}</small>
            <strong>{spell(root, n, String(i + 1))}</strong>
            <small>{n} st</small>
          </span>
        ))}
      </div>
      {!fixedKind && (
        <div className="foundation-tabs controls">
          {kinds.map(([id, label]) => (
            <button
              key={id}
              className={kind === id ? "selected" : ""}
              onClick={() => {
                setKind(id);
                setDegree(undefined);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {kind === "intervals" && (
        <label>
          Intervalo diatónico{" "}
          <select value={interval} onChange={(e) => setInterval(+e.target.value)}>
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}ª
              </option>
            ))}
          </select>
        </label>
      )}
      {kind === "arpeggios" && (
        <label>
          Estructura{" "}
          <select value={voices} onChange={(e) => setVoices(+e.target.value)}>
            <option value={3}>Tríadas</option>
            <option value={4}>Tétradas</option>
          </select>
        </label>
      )}
      {kind !== "scale" && (
        <>
          <p>
            {kind === "intervals"
              ? "Cuenta grados desde cada nota de la escala. El número de semitonos determina su cualidad."
              : "Superpone terceras diatónicas desde cada grado. Las notas resultantes determinan la calidad, no una fórmula impuesta."}
          </p>
          <div className="foundation-degrees">
            <button className={degree === undefined ? "selected" : ""} onClick={() => setDegree(undefined)}>
              Todos los grados
            </button>
            {rows.map((d, i) => (
              <button key={i} className={degree === i ? "selected" : ""} onClick={() => setDegree(i)}>
                <small>Grado {d.degree}</small>
                <strong>{d.symbol}</strong>
                <span>{d.notes.join(" · ")}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {!externalRegion && (
        <>
          <RegionBar
            min={min}
            max={max}
            onChange={(a, b) => {
              setMin(a);
              setMax(b);
            }}
          />
          <label>
            Registro{" "}
            <select
              value={register}
              onChange={(e) => setRegister(e.target.value === "auto" ? "auto" : +e.target.value)}
            >
              <option value="auto">Automático</option>
              {[-24, -12, 0, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n / 12} oct.
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {result.material ? (
        <>
          <div className="controls">
            <button className="primary" onClick={() => setDemo((n) => n + 1)}>
              Escuchar demostración
            </button>
            <button onClick={() => onSave(result.material!)}>Guardar</button>
            <button onClick={() => onJam(result.material!)}>Practicar en FretJam</button>
          </div>
          <p className="hint">
            Región efectiva {result.material.min}–{result.material.max} · registro{" "}
            {(result.material.registerShift ?? 0) / 12} oct.
          </p>
          <Instrument
            key={result.material.id + ":" + demo}
            material={result.material}
            compact
            autoPlay={demo > 0}
          />
        </>
      ) : (
        <p role="status">{result.error}</p>
      )}
    </section>
  );
}

import type { Diagnosis, Fix } from "../fingering";

/** Explains why a passage cannot be fingered and offers the single changes that would fix it. */
export function FingeringProblem({
  diagnosis,
  fallback,
  onFix,
}: {
  diagnosis?: Diagnosis;
  fallback: string;
  onFix: (fix: Fix) => void;
}) {
  return (
    <div className="fingering-problem" role="alert">
      <p className="fingering-problem-title">No se puede digitar con la configuración actual</p>
      <p>{diagnosis?.message ?? fallback}</p>
      {diagnosis?.fixes.length ? (
        <div className="fingering-fixes">
          <span>Para continuar puedes:</span>
          {diagnosis.fixes.map((f) => (
            <button key={f.label} type="button" onClick={() => onFix(f)}>
              {f.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="meta">Prueba otra textura, otra variante o una región diferente.</p>
      )}
    </div>
  );
}

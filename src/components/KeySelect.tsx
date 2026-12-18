import { noteName } from "../music";
import { scaleOptions } from "../scale-foundations";
export function KeySelect({
  root,
  onRoot,
  scale,
  onScale,
}: {
  root: number;
  onRoot: (n: number) => void;
  scale: string;
  onScale: (id: string) => void;
}) {
  return (
    <>
      <label>
        Tónica
        <select value={root} onChange={(e) => onRoot(+e.target.value)}>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i}>
              {noteName(i)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Escala o modo
        <select value={scale} onChange={(e) => onScale(e.target.value)}>
          {["Mayor", "Menor armónica", "Menor melódica"].map((family) => (
            <optgroup key={family} label={"Familia " + family.toLowerCase()}>
              {scaleOptions
                .filter((s) => s.family === family)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
    </>
  );
}

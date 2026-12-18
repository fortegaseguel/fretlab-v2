import { Region } from "./Region";
export function RegionSettings({
  min,
  max,
  onChange,
}: {
  min: number;
  max: number;
  onChange: (a: number, b: number) => void;
}) {
  return (
    <details className="region-settings">
      <summary>
        <span>Región del mástil</span>
        <b>
          {min}–{max}
        </b>
      </summary>
      <Region min={min} max={max} onChange={onChange} />
    </details>
  );
}

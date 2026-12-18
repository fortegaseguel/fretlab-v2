import { Region } from "./Region";
const stringSummary = (strings: number[]) => {
  if (strings.length === 6) return "6 cuerdas";
  if (!strings.length) return "sin cuerdas";
  const sorted = [...strings].sort((a, b) => a - b);
  const contiguous = sorted.every((n, i) => i === 0 || n === sorted[i - 1] + 1);
  return "cuerdas " + (contiguous && sorted.length > 2 ? sorted[0] + "–" + sorted.at(-1) : sorted.join(", "));
};
export function RegionSettings({
  min,
  max,
  onChange,
  strings,
  onStrings,
  open,
}: {
  min: number;
  max: number;
  onChange: (a: number, b: number) => void;
  strings?: number[];
  onStrings?: (strings: number[]) => void;
  open?: boolean;
}) {
  return (
    <details className="region-settings" open={open}>
      <summary>
        <span>Mástil</span>
        <b>
          {min}–{max}
          {strings ? " · " + stringSummary(strings) : ""}
        </b>
      </summary>
      <Region min={min} max={max} onChange={onChange} strings={strings} onStrings={onStrings} />
    </details>
  );
}

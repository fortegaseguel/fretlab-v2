import { setZoom, useZoom, zoomLevels } from "../zoom";

/** A− and A+: everything on screen gets smaller or bigger. */
export function TextSize() {
  const level = useZoom();
  const i = zoomLevels.indexOf(level);
  return (
    <div className="text-size" role="group" aria-label={"Tamaño de la pantalla: " + level + " %"}>
      <button
        aria-label="Reducir el tamaño"
        title={"Más pequeño · ahora " + level + " %"}
        disabled={i === 0}
        onClick={() => setZoom(zoomLevels[i - 1])}
      >
        A−
      </button>
      <button
        aria-label="Aumentar el tamaño"
        title={"Más grande · ahora " + level + " %"}
        disabled={i === zoomLevels.length - 1}
        onClick={() => setZoom(zoomLevels[i + 1])}
      >
        A+
      </button>
    </div>
  );
}

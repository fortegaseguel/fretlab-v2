import { useMemo } from "react";
import { accompany } from "./accompaniment";
import { scoreMeasures } from "./components/score-measures";
import { canSwing, interpret, swing, swingStyles, swungBeats, unswung } from "./interpretation";
import type { Material } from "./session";
import type { StyleId } from "./style-backing";

/** A piece with its band: what is read, what sounds and how to go from one to the other. */
export function useBand(material: Material, style: StyleId | "plain" = material.style ?? "plain") {
  const { score, root } = material;
  const harmony = useMemo(() => material.harmony ?? [], [material]);
  const measures = useMemo(() => scoreMeasures(score), [score]);
  const written = useMemo(
    () =>
      score.events.some((e) => e.articulation && !["normal", "tie"].includes(e.articulation))
        ? score.events
        : (interpret(score.events, measures, harmony, root)?.events ?? score.events),
    [score, measures, harmony, root],
  );
  const swinging = useMemo(() => swingStyles.has(style) && canSwing(score.events), [style, score]);
  const grid = useMemo(() => swungBeats(score.events), [score]);
  const audible = useMemo(
    () => ({
      ...score,
      events: [...(swinging ? swing(written) : written), ...accompany(harmony, style, score.beatsPerBar)],
    }),
    [score, swinging, written, harmony, style],
  );
  /** Played position to written position. */
  const reading = (tick: number) =>
    Math.min(swinging ? unswung(tick, grid) : tick, Math.max(0, measures[measures.length - 1].end - 1));
  return { harmony, measures, written, audible, reading };
}

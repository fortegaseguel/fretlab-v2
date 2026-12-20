import { backingEvents, formulas, type HarmonySpan } from "./harmonic-map";
import { backingEvents as styledBacking, type StyleId } from "./style-backing";
import { compVoicings } from "./voicing";

/** Bass, chords and drums under a progression, in the style of the piece. */
export function accompany(harmony: HarmonySpan[], style: StyleId | "plain", beatsPerBar: number) {
  if (style === "plain") return backingEvents(harmony);
  const voicings = compVoicings(harmony.map((h) => ({ root: h.root, intervals: formulas[h.quality] })));
  return harmony.flatMap((h, i) =>
    styledBacking(
      [
        {
          root: h.root,
          intervals: formulas[h.quality],
          duration: (h.end - h.start) / 480,
          voicing: voicings[i],
          next: harmony[(i + 1) % harmony.length].root,
        },
      ],
      style,
      undefined,
      undefined,
      beatsPerBar,
    ).map((e) => ({ ...e, id: h.start + ":" + e.id, startTick: e.startTick + h.start })),
  );
}

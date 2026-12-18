/**
 * Keyboard voicings for the backing. Each chord moves as little as possible from
 * the previous one, and seventh chords leave the root to the bass.
 */
export function compVoicings(chords: { root: number; intervals: number[] }[]): number[][] {
  let previous: number[] | undefined;
  return chords.map(({ root, intervals }) => {
    const tones = intervals.length > 3 ? intervals.filter((n) => n !== 0) : intervals;
    const pcs = [...new Set(tones.map((n) => (((root + n) % 12) + 12) % 12))].sort((a, b) => a - b);
    let best: number[] = [],
      cost = Infinity;
    for (let low = 50; low < 62; low++) {
      const start = pcs.indexOf(low % 12);
      if (start < 0) continue;
      const voicing = [low];
      for (let i = 1; i < pcs.length; i++) {
        const pitch = pcs[(start + i) % pcs.length];
        voicing.push(voicing[i - 1] + ((((pitch - voicing[i - 1]) % 12) + 12) % 12));
      }
      const center = voicing.reduce((a, b) => a + b, 0) / voicing.length;
      const motion = previous
        ? voicing.reduce((sum, n) => sum + Math.min(...previous!.map((p) => Math.abs(p - n))), 0) +
          Math.abs(voicing.at(-1)! - previous.at(-1)!)
        : 0;
      // A light pull to the middle register keeps long progressions from drifting.
      const total = motion + Math.abs(center - 60) * (previous ? 0.25 : 1);
      if (total < cost) {
        cost = total;
        best = voicing;
      }
    }
    previous = best;
    return best;
  });
}

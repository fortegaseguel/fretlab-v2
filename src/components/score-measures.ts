import {
  PPQ,
  type Score,
  type ScoreMeasure,
} from './model';

export function scoreMeasures(
  score: Pick<Score, 'durationTicks' | 'measures' | 'beatsPerBar'>,
): ScoreMeasure[] {
  const width = score.beatsPerBar * PPQ;
  return (
    score.measures ??
    Array.from(
      { length: Math.ceil(score.durationTicks / width) },
      (_, index) => ({
        number: index + 1,
        start: index * width,
        end: Math.min((index + 1) * width, score.durationTicks),
        numerator: score.beatsPerBar,
      }),
    )
  );
}

export function measureIndex(measures: readonly ScoreMeasure[], tick: number) {
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (measures[middle].start <= tick) low = middle;
    else high = middle - 1;
  }
  return low;
}

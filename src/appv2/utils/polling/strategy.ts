import { Values } from 'src/types';

export const UsePollingStrategy = {
  Fixed: 'Fixed',
  Increment: 'Increment',
  Exponential: 'Exponential',
  FixedIncrement: 'FixedIncrement'
} as const;

export type UsePollingStrategyType = Values<typeof UsePollingStrategy>;

export const calculation: {
  [key in UsePollingStrategyType]: (
    interval: number,
    count: number,
    time: number
  ) => number;
} = {
  /* Fixed interval between trigger. */
  [UsePollingStrategy.Fixed]: interval => interval,

  /* Increase of fixed interval in between trigger. */
  [UsePollingStrategy.Increment]: (interval, count, time) =>
    interval * count || time,

  /* Double interval in between trigger. */
  [UsePollingStrategy.Exponential]: (interval, count, time) =>
    interval ** count || time,

  /*
   * Best for performance based on API requests behaviour.
   * Utilise combination of Fixed for first 3 triggers,
   * subsequent 2 triggers will use Increment,
   * until either stop or promise reject.
   * e.g interval = 3, timeline[3, 3, 3, 6, 6, 9, 9, ...]
   */
  [UsePollingStrategy.FixedIncrement]: (interval, count, time) => {
    if (count >= 3) {
      const remainder = count % 2;
      if (remainder > 0) {
        return interval * Math.ceil(count / 2);
      }
    }
    return time;
  }
};

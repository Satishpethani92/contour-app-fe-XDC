import { useCallback, useEffect, useState } from 'react';
import { pollTiming, PollTimingType } from './config';
import {
  calculation,
  UsePollingStrategy,
  UsePollingStrategyType
} from './strategy';

type UsePollingCallback = () => any;

type UsePollingTimerId = number | null;

export type UsePollingOptions = {
  /* Async handler to trigger on time out. */
  callback?: UsePollingCallback;
  /* Polling time interval calculations. */
  strategy?: UsePollingStrategyType;
  /* Initial or base time in between trigger in seconds. */
  interval?: number;
  /*
   * Limit of repeating trigger in seconds. Will stop automatically once reached.
   * Infinity or Positive - continue cycle.
   * NaN or Zero or Negative - stop cycle.
   */
  threshold?: number;
  /* Default set of time configuration. */
  timing?: PollTimingType;
};

const DEFAULT_INTERVAL = 3000;
const DEFAULT_STRATEGY = UsePollingStrategy.FixedIncrement;

export const usePolling = ({
  callback: optCallback,
  strategy = DEFAULT_STRATEGY,
  interval: optInterval = DEFAULT_INTERVAL,
  threshold: optThreshold = Infinity,
  timing
}: UsePollingOptions) => {
  const pollTime = timing && pollTiming[timing];
  const interval = pollTime?.interval ?? optInterval;
  const threshold = pollTime?.threshold ?? optThreshold;

  const [id, setId] = useState<UsePollingTimerId>(null);
  const [count, setCount] = useState<number>(0);
  const [limit, setLimit] = useState<number>(threshold);
  const [time, setTime] = useState<number>(interval);
  const [callback, setCallback] = useState(() => optCallback);

  /* Calculate next time out duration. */
  useEffect(() => {
    setTime(calculation[strategy](interval, count, time));
  }, [strategy, interval, count, time]);

  /* Remove timeout to prevent multiple timers */
  const doClear = useCallback((timerId: UsePollingTimerId) => {
    if (timerId !== null) {
      // Remove the timer.
      window.clearTimeout(timerId);
      setId(null);
    }
  }, []);

  /* Remove timeout, and reset all tracking counters. */
  const doStop = useCallback(
    (timerId: UsePollingTimerId) => {
      doClear(timerId);

      // Reset counters.
      setCount(0);

      // Stop cycle.
      setLimit(NaN);
    },
    [doClear]
  );

  /*
   * Internal cycle loop. if:
   * no existing timer
   * limit not reach or unlimited
   */
  const doStart = useCallback(() => {
    // Persist timerId in function scope for doStop.
    let timerId: UsePollingTimerId = null;

    if (id === null) {
      timerId = window.setTimeout(() => {
        // Trigger callback, type check to prevent event loop race condition.
        if (typeof callback === 'function') {
          // Trying to catch all possible errors in callback.
          // If user return value, we should handle promise reject.
          try {
            const callbacked = callback();
            if (callbacked?.then) {
              callbacked.catch(() => {
                doStop(timerId);
              });
            }
          } catch {
            doStop(timerId);
          }
        }

        // Set number of times triggered.
        setCount(currentCount => currentCount + 1);

        // Reduce limit whenever triggered.
        setLimit(currentLimit => currentLimit - time);
      }, time);
      setId(timerId);
    }
  }, [id, time, callback, doStop]);

  /* Start polling cycle. Accept callback argument to override options. */
  const start = useCallback(
    (startCallback?: UsePollingCallback) => {
      doStop(id);

      // Start cycle.
      setLimit(threshold);
      setCallback(() => startCallback);
    },
    [id, threshold, doStop]
  );

  /* Stop polling cycle with cached id. */
  const stop = useCallback(() => {
    doStop(id);
  }, [id, doStop]);

  /* Start the poll on lifecycle, if callback provided. */
  useEffect(() => {
    callback && limit > 0 && doStart();
    // Clear time out only, since lifecycle will flush states.
    return () => {
      doClear(id);
    };
  }, [id, limit, callback, doStart, doClear]);

  return [start, stop];
};

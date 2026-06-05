import { Values } from 'src/types';

export const PollTiming = {
  AsyncPendingStatus: 'AsyncPendingStatus'
} as const;

export type PollTimingType = Values<typeof PollTiming>;

export const pollTiming: {
  [key in PollTimingType]: { interval: number; threshold?: number };
} = {
  [PollTiming.AsyncPendingStatus]: {
    interval: 2000,
    threshold: 1200000 // 20 minutes
  }
};

/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Values } from 'src/types';
import { objectEntries } from 'src/appv2/utils/object';

export type States<T, U = Values<T>> = { state: U } & {
  -readonly [P in keyof T]: boolean;
};

type StateMatcher<T> = <U>(match: U | ((values: T) => U)) => States<T, U>;

/** @todo handler nullish value in state */
export const states =
  <T extends object>(
    values: T
    // @ts-ignore reduce to return States<T, U>
  ): StateMatcher<T> =>
  match => {
    const state = match instanceof Function ? match(values) : match;

    return objectEntries(values).reduce(
      (accu, [key, value]) => ({
        ...accu,
        [key]: Array.isArray(state)
          ? state.includes(value)
          : String(value) === String(state),
        state
      }),
      { state } as any
    );
  };

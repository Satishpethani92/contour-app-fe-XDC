import { BackendApiException } from 'src/types';
import promiseSettlesStates, {
  PromiseSettles,
  PromiseSettlesValue
} from 'src/appv2/utils/status/promiseSettles';

type PromiseSettledResultStates<T> = PromiseSettles & {
  value: T | undefined;
  reason: BackendApiException;
};

export const promiseSettledResult = <T>(
  result: PromiseSettledResult<T>
): PromiseSettledResultStates<T> => {
  const states = promiseSettlesStates(result.status);

  let value,
    reason = undefined;

  if (result.status === PromiseSettlesValue.fulfilled) {
    value = result.value;
  } else {
    reason = result.reason;
  }

  return { ...states, value, reason };
};

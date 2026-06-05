import { draft } from 'src/appv2/utils/api/draft';
import { DataWrapper, DraftConsumeType, StateObject } from 'src/types';
import StateUtils from 'src/appv2/utils/StateUtils';
import { Optional } from 'src/appv2/utils/optional';

export type CountStatus = {
  failed: number;
  terminated: number;
  active: number;
};

export function countStatus(
  stateList: DataWrapper<StateObject>[]
): CountStatus {
  let failed = 0;
  let terminated = 0;
  let active = 0;

  const isTerminated = StateUtils.isStateTerminated;
  const isFailed = (it: DataWrapper<StateObject>) =>
    Optional.ofNullable(it)
      .map(draft)
      .map(_it => _it.consumeType === DraftConsumeType.FAILED)
      .orElse(false);
  for (const state of stateList) {
    if (isTerminated(state)) {
      ++terminated;
    } else if (isFailed(state)) {
      ++failed;
    } else {
      ++active;
    }
  }
  return { failed, terminated, active };
}

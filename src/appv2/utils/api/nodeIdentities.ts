import states from 'src/appv2/utils/status/activeStates';
import { NodeIdentityInfo } from 'src/types';

// eslint-disable-next-line import/prefer-default-export
export const nodeIdentityStatusState = ({
  isActive,
  isSuspended
}: NodeIdentityInfo) => {
  return states(values => {
    if (isSuspended) {
      return values.suspended;
    }
    return isActive ? values.active : values.inactive;
  });
};

import { createSelector } from '@reduxjs/toolkit';
import { MfaAction } from 'src/types';
import enabledStates from 'src/appv2/utils/status/enabledStates';
import { IDENTIFIER, MFASliceState } from './common';

const stateSelector = (state: MFASliceState) => state[IDENTIFIER];

export const statusSelector = createSelector(
  stateSelector,
  state => state.status
);
export const isMfaEnabledSelector = createSelector(statusSelector, status =>
  enabledStates(values =>
    status!.existing === MfaAction.ENABLE ? values.enabled : values.disabled
  )
);

export const disabledSelector = createSelector(
  statusSelector,
  status => !!status!.proposed
);

export const accessSelector = createSelector(
  stateSelector,
  state => state.access
);

export const proposedSelector = createSelector(
  statusSelector,
  status => status!.proposed
);
export const approverActionSelector = createSelector(
  stateSelector,
  state => state.status?.proposed !== null && !!state.access?.approver
);

export default stateSelector;

import { FlowAmendment, Nullable } from 'src/types';
import { objectValues } from '../object';

// Fallback to check "LOCAmendmentFlow" path,
// its un-reliable but safety net for new Amendment flow unknown to FE.
export const isAmendmentFlow = (flow?: Nullable<string>) =>
  flow
    ? objectValues(FlowAmendment).some(aFlow => aFlow === flow) &&
      flow.includes('LOCAmendmentFlow')
    : false;

import { get, last } from 'lodash';
import {
  LC_DESCRIPTIVE_STATUS,
  LC_STATUS
} from 'src/appv2/constant/DCApplication';
import DraftUtils from 'src/appv2/utils/DraftUtils';
import LcStatusUtils from 'src/appv2/utils/LcStatusUtils';
import { userService } from 'src/app/services/user.service';
import StateUtils from 'src/appv2/utils/StateUtils';
import { isLocAppStateCreated } from 'src/appv2/utils/api/locApplicationState';
import { draftIsRequestConfirmation } from 'src/appv2/utils/api/draft';
import {
  getLcStatusCancellationResponse,
  getIssuanceDraft,
  getLocDraft
} from './lcIssuance';
import {
  DataWrapper,
  LOCApplicationAggregated,
  LOCState,
  Values
} from 'src/types';

export type LcStatus = {
  mainStatus: Values<typeof LC_DESCRIPTIVE_STATUS>;
  subStatus?: string;
  hasPartyAction?: boolean;
  hasAction?: boolean;
  draftStatus?: string | false | null;
  draftId?: string;
};

export const getLcStatus = (
  dc: LOCApplicationAggregated,
  currentUser: any,
  includesCancelAndConfirmation = false
): LcStatus => {
  let subStatus, nextResponse, hasAction, draftStatus, draftId;
  const descriptiveStatus = get(dc, 'descriptiveStatus');
  const mainStatus = descriptiveStatus;

  const isTerminated = StateUtils.isStateTerminated(dc.locApp);
  if (isTerminated) {
    return {
      mainStatus: LC_DESCRIPTIVE_STATUS.TERMINATED,
      hasAction: false
    };
  } else if (
    [
      LC_DESCRIPTIVE_STATUS.CANCELLED,
      LC_DESCRIPTIVE_STATUS.DISCARDED,
      LC_DESCRIPTIVE_STATUS.EXPIRED,
      LC_DESCRIPTIVE_STATUS.ISSUED_OFF_CONTOUR
    ].indexOf(descriptiveStatus) !== -1
  ) {
    return {
      mainStatus,
      hasAction: false
    };
  }
  const cResponse =
    includesCancelAndConfirmation && getLcStatusCancellationResponse(dc);
  if (cResponse) {
    subStatus = cResponse.subStatus;
    nextResponse = cResponse.nextResponse;
  } else if (get(dc, 'locApp._data.props')) {
    const latestLoc = includesCancelAndConfirmation
      ? last(dc.locList)?._data
      : undefined;
    nextResponse = LcStatusUtils.getNextResponse(dc.locApp, latestLoc);
    subStatus = LcStatusUtils.getIssuanceStatus(dc.locApp, latestLoc);
  } else if (dc.locApp?.drafts) {
    subStatus = LC_STATUS.issuance_inDraft;
  }
  const isBeneficiaryInitialDraft =
    !!dc.locApp?.drafts && !isLocAppStateCreated(dc?.locApp);
  const isRequestConfirmationDraft =
    includesCancelAndConfirmation &&
    draftIsRequestConfirmation(last(dc.locList) as DataWrapper<LOCState>);
  const hasPartyAction =
    isBeneficiaryInitialDraft ||
    isRequestConfirmationDraft ||
    (!nextResponse?.isCompleted && LcStatusUtils.hasPartyAction(nextResponse));

  if (getIssuanceDraft(dc) || getLocDraft(dc)) {
    const draft = getIssuanceDraft(dc) || getLocDraft(dc);
    const currentApprovers = dc.currentApprovers;
    draftId = get(draft, 'action.id');
    draftStatus = hasPartyAction && (DraftUtils.getDraftStatus(dc) as any);
    hasAction =
      hasPartyAction &&
      DraftUtils.hasDraftAction(currentApprovers, currentUser);
  } else {
    hasAction = userService.isMaker() && hasPartyAction;
  }

  return {
    mainStatus,
    subStatus,
    hasPartyAction,
    hasAction,
    draftStatus,
    draftId
  };
};

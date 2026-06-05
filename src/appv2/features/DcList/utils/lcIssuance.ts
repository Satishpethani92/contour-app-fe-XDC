/**
 * LC ISSUANCE
 */

import { get, last } from 'lodash';
import { LC_STATUS } from 'src/appv2/constant/DCApplication';
import { USER_ROLE } from '../../../constant/User';
import {
  Draft,
  DraftActionArguments,
  LOCApplicationAggregated
} from 'src/types';
import { NextResponseDto } from 'src/appv2/utils/LcStatusType';

export const getIssuanceDraft = (dc: LOCApplicationAggregated) => {
  const draft = get(dc, 'locApp.drafts[0]');

  if (get(draft, 'action.flow', '').includes('LOCAmendmentFlow')) {
    return null;
  } else {
    return draft;
  }
};

// locList draft contains all drafts
export const getLocDraft = (
  dc: LOCApplicationAggregated
): Draft<object, DraftActionArguments> => {
  const dpDraftById = dc.dpList.reduce((accu, curr) => {
    if (curr.drafts) {
      curr.drafts.forEach(draft => {
        accu[draft.action.id] = true;
      });
    }
    return accu;
  }, {} as { [id: string]: boolean });
  const allDrafts = last(dc.locList)?.drafts || [];
  return allDrafts.filter(locDraft => !dpDraftById[locDraft?.action?.id])?.[0];
};

type LcStatusCancellationResponse = {
  subStatus: string;
  nextResponse: NextResponseDto;
};

export const getLcStatusCancellationResponse = (
  dc: LOCApplicationAggregated
): LcStatusCancellationResponse | undefined => {
  if (dc.cancellationApproved) {
    const subStatus = LC_STATUS.issuance_pendingCancellation;
    const nextResponse: any = {
      identities: [get(dc, 'locApp._data.props.parties.issuer')],
      roles: [USER_ROLE.issuingBank]
    };
    return { subStatus, nextResponse };
  }
  return undefined;
};

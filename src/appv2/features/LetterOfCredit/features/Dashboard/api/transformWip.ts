/* eslint-disable import/prefer-default-export */
/* eslint-disable no-underscore-dangle */
import { getIsMaker } from 'src/appv2/services';
import { DemandPresentationDraftArgs, DraftStatus } from 'src/types';
import { OverviewTableUI } from '../redux';

export const responseToWipUI = (
  response: DemandPresentationDraftArgs
): OverviewTableUI => {
  const { appLinId } = response;
  return {
    id: '',
    index: -1,
    hasPartyAction: false,
    draftStatus: DraftStatus.EDIT,
    draftId: appLinId,
    drafting: true,
    status: 'DRAFT_IN_PROGRESS',
    substatus: '',
    hasAction: getIsMaker(),
    lastUpdatedTime: response.presentationDate,
    amountDrawn: response?.amountDrawn,
    request: undefined
  };
};

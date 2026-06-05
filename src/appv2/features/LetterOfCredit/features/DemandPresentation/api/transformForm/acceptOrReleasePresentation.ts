import { draftActionArgs } from 'src/appv2/utils/api/draft';
import { presentationStateData } from 'src/appv2/utils/api/presentationState';
import { toIsoString } from 'src/appv2/utils/moment';
import {
  DataWrapper,
  DemandPresentationDraftSetMaturityDateArgs,
  DemandPresentationState
} from 'src/types';
import {
  DemandPresentationFormData,
  PresentationDetails as DetailsFields,
  PresentationDetails
} from '../../core';

export const setPaymentDueDateDraftToFields = (
  entity?: DataWrapper<DemandPresentationState>
) => {
  const data: DemandPresentationFormData = {};
  const args =
    entity &&
    (draftActionArgs(entity) as DemandPresentationDraftSetMaturityDateArgs);
  if (!args) return data;
  const dueDate = toIsoString(args.maturityDate);
  data[DetailsFields.maturityDate] = dueDate;
  return data;
};

export const ledgerToSetPaymentDueDateFields = (
  entity?: DataWrapper<DemandPresentationState>
) => {
  const data: DemandPresentationFormData = {};
  const maturityDate = (entity && presentationStateData(entity))?.maturityDate;
  if (!maturityDate) return data;
  return {
    [PresentationDetails.maturityDate]: toIsoString(maturityDate)
  } as DemandPresentationFormData;
};

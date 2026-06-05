import { FormFlowAction as DCFormFlowAction } from '../../../form';

export const FormFlowAction = {
  ...DCFormFlowAction,
  ReSendToBeneficiary: 'ReSendToBeneficiary',
  ReSubmitToIssuingBank: 'ReSubmitToIssuingBank',
  FlowActions: 'FlowActions',
  ApplicationDraftReturn: 'ApplicationDraftReturn',
  ApplicationDraftEndorse: 'ApplicationDraftEndorse',
  ApplicationDraftEdit: 'ApplicationDraftEdit',
  ApplicationIssue: 'ApplicationIssue',
  ApplicationReturn: 'ApplicationReturn',
  ApplicationDiscard: 'ApplicationDiscard',
  ApplicationReject: 'ApplicationReject',
  ApplicationAdvise: 'ApplicationAdvise'
} as const;

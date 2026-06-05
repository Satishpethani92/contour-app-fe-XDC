import { FormFlowAction as DCFormFlowAction } from '../../../form';

export const FormFlowAction = {
  ...DCFormFlowAction,
  AmendmentDraftEndorse: 'AmendmentDraftEndorse',
  AmendmentDraftEdit: 'AmendmentDraftEdit',
  AmendmentDraftReturn: 'AmendmentDraftReturn',
  AmendmentDraftDiscard: 'AmendmentDraftDiscard',
  AmendmentReturn: 'AmendmentReturn',
  AmendmentIssue: 'AmendmentIssue',
  AmendmentReject: 'AmendmentReject',
  AmendmentAdvise: 'AmendmentAdvise',
  AmendmentAdviseConfirmation: 'AmendmentAdviseConfirmation',
  ConclusionAccept: 'ConclusionAccept',
  ConclusionReject: 'ConclusionReject',
  FlowActions: 'FlowActions',
  SendToBeneficiary: 'SendToBeneficiary',
  SubmitToIssuingBank: 'SubmitToIssuingBank'
} as const;

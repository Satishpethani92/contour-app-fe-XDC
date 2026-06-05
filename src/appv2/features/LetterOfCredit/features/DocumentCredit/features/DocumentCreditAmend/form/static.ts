import { FormFlowAction as DCFormFlowAction } from '../../../form';

export const FormFlowAction = {
  ...DCFormFlowAction,
  ResetChanges: 'ResetChanges',
  SendToBeneficiary: 'SendToBeneficiary',
  SubmitToIssuingBank: 'SubmitToIssuingBank',
  SendToApplicant: 'SendToApplicant'
} as const;

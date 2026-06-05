import { FormFlowAction as DCFormFlowAction } from '../../../form';

export const FormFlowAction = {
  ...DCFormFlowAction,
  SaveAsTemplate: 'SaveAsTemplate',
  SendToBeneficiary: 'SendToBeneficiary',
  SubmitToIssuingBank: 'SubmitToIssuingBank'
} as const;

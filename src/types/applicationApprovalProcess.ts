import { ApprovalProcessActionType } from './enum';
export type ActionObjectType = {
  action: ApprovalProcessActionType;
  createdBy: string;
  validatedBy: string;
};

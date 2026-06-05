import { AlertProps } from '@contour/ui-templates/components';
import {
  DataWrapper,
  DemandPresentationState,
  LOCState,
  Document,
  DemandPresentationDraftArgs,
  Nullable,
  DraftComment,
  UserPartyType,
  UserParty,
  Values,
  ActivityLogResponse,
  ActivityLogDraftHistoryActionLogUI,
  BackendApiException
} from 'src/types';
import { DemandPresentationFormData } from '../core';

export const IDENTIFIER = 'DemandPresentation';

export type DemandPresentationParticipantDetailsUI = {
  reference?: string | null;
  applicantIdentity: string;
  applicant: string;
  applicantAddress: string;
  beneficiaryIdentity: string;
  beneficiary: string;
  beneficiaryAddress: string;
  issuerIdentity: string;
  issuer: string;
  issuerAddress: string;
  issuerRef: string;
  confirmingBankIdentity: string;
  confirmingBank: string;
  confirmingBankAddress: string;
  confirmingBankRef: string;
  availableWithBankIdentity: string;
  availableWithBank: string;
  availableWithBankAddress: string;
  availableWithBankRef: string;
  advisingBankIdentity: string;
  advisingBank: string;
  advisingBankAddress: string;
  advisingBankRef: string;
};

export type DemandPresentationRoleInfo = { [role in UserPartyType]?: boolean };

export type DemandPresentationPartyInfo = {
  party: string;
  displayName: string;
  roles: DemandPresentationRoleInfo;
};

export type DemandPresentationPartyChainInfo = {
  previousParty?: DemandPresentationPartyInfo;
  currentParty?: DemandPresentationPartyInfo;
  returnParty?: DemandPresentationPartyInfo;
  nextParty?: DemandPresentationPartyInfo;
};

export type DemandPresentationInfoUI = {
  isDraft: boolean;
  isCurrentHolder: boolean;
  beneficiaryDisplayName: string;
  reasonForReturn?: string;
  flowState: {
    returnedToBeneficiary: boolean;
    underReview: boolean;
    accepted: boolean;
    released: boolean;
  };
  myRoles: DemandPresentationRoleInfo;
};

export const DemandPresentationBankAction = {
  forwardPresentation: 'forwardPresentation',
  returnPresentation: 'returnPresentation',
  acceptPresentation: 'acceptPresentation',
  releasePresentation: 'releasePresentation'
} as const;

export type DemandPresentationBankActionType = Values<
  typeof DemandPresentationBankAction
>;

export const DemandPresentationBeneficiaryAction = {
  createPresentation: 'createPresentation',
  editPresentation: 'editPresentation'
} as const;

export type DemandPresentationBeneficiaryActionType = Values<
  typeof DemandPresentationBeneficiaryAction
>;

export type DemandPresentationDocumentUI = Document & {
  otherDocs?: boolean;
};

export type DPFormSliceState = {
  [IDENTIFIER]: DemandPresentationFormState;
};

export type DemandPresentationInternalComment = {
  draft: Nullable<DraftComment>;
  comments: DraftComment[];
};

export type DemandPresentationFormState = {
  entity: DataWrapper<
    DemandPresentationState,
    object,
    DemandPresentationDraftArgs
  >;
  locEntity: DataWrapper<LOCState>;
  dpInfo: DemandPresentationInfoUI;
  partyChain: DemandPresentationPartyChainInfo;
  userAction?: Nullable<{
    action:
      | DemandPresentationBankActionType
      | DemandPresentationBeneficiaryActionType;
    target?: string;
  }>;
  formAlert?: Nullable<AlertProps>;
  formComment: DemandPresentationInternalComment;
  formActivityLogs: ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[];
  formData: DemandPresentationFormData;
  formDataOriginal: DemandPresentationFormData;
  dpParticipantDetails: DemandPresentationParticipantDetailsUI;
  documents: DemandPresentationDocumentUI[];
  formDataDidChange?: boolean;
  updateDraft?: boolean;
  confirmationModal?: boolean;
  serviceError?: Nullable<BackendApiException>;
  // backwards compatibility
  bwcInvoices: DemandPresentationDocumentUI[];
};

export const BankAnnotation = {
  Presenting: UserParty.presentingBank,
  Confirming: UserParty.confirmingBank,
  Nominated: UserParty.nominatedBank
};

export type BankAnnotationType = Values<typeof BankAnnotation>;

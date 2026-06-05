import { PayloadAction } from '@reduxjs/toolkit';
import { StateTypes } from 'src/appv2/utils/status/stateTypes';
import { FeatureType } from 'src/appv2/utils/version';
import {
  Nullable,
  Identity,
  ApplicableRulesType,
  ShipmentType,
  DocumentTypeType,
  AvailabilityType,
  ConfirmationType,
  LOCApplicationStatePostData,
  DraftComment,
  Comment,
  UserParty,
  UserPartyType,
  AsynWorkflowStatusSummary,
  ActivityLogDraftHistoryActionLogUI,
  ActivityLogResponse,
  Template,
  DcFlowTypeType,
  BNOCordappVersion
} from 'src/types';

export const IDENTIFIER = 'LetterOfCredit.DocumentCredit';

export type DocumentCreditFormIdentity = {
  x500: Identity;
  name: string;
  legalName: string;
  address: string;
  lei: Nullable<string>;
  swiftbic: Nullable<string>;
  isChild: boolean;
};

export type DocumentCreditFormOptions = {
  applicantOptions: DocumentCreditFormIdentity[];
  beneficiaryOptions: DocumentCreditFormIdentity[];
  issuingBankOptions: DocumentCreditFormIdentity[];
  advisingBankOptions: DocumentCreditFormIdentity[];
  availableWithBankOptions: DocumentCreditFormIdentity[];
  confirmingBankOptions: DocumentCreditFormIdentity[];
  draweeBankOptions: DocumentCreditFormIdentity[];
  confirmationOptions: ConfirmationType[];
  availabilityOptions: AvailabilityType[];
  applicableRulesOptions: ApplicableRulesType[];
  partialShipmentOptions: ShipmentType[];
  transhipmentOptions: ShipmentType[];
  transportDocumentOptions: DocumentTypeType[];
};

export type DocumentCreditInfo = LOCApplicationStatePostData;
export type DocumentCreditTemplate = Template<DocumentCreditForm>;
export type DocumentCreditForm = Record<string, any>;
/** @todo abstract to `FormModule` */
export type DocumentCreditFormState = {
  valid: boolean;
  tracked: boolean;
  touched: Nullable<Record<string, boolean>>;
  hideLengthRestriction: boolean;
};
export type DocumentCreditFormParties = {
  [UserParty.applicant]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.beneficiary]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.issuingBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.advisingBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.availableWithBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.confirmingBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.prevConfirmingBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.acceptanceDraweeBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.negotiationDraweeBank]: Nullable<DocumentCreditFormIdentity>;
  [UserParty.mixedPaymentDraweeBank]: Nullable<DocumentCreditFormIdentity>;
};
export type DocumentCreditFormComment = {
  draft: Nullable<DraftComment>;
  draftComments: DraftComment[];
  draftCommentsCancel: DraftComment[];
};

export type DocumentCreditFlow = {
  flow: Nullable<string>;
  flowPrev: Nullable<string>;
  flowDraft: Nullable<string>;
  flowCancel: Nullable<string>;
  flowCancelDraft: Nullable<string>;
  hasDraft: boolean;
  coDraft: boolean;
  returned: boolean;
  returnReason: Nullable<DraftComment>;
  respondParty: Nullable<UserPartyType>;
  createParty: Nullable<UserPartyType>;
  createParties: Nullable<UserPartyType[]>;
  pending: Nullable<AsynWorkflowStatusSummary>;
  partyReturned: boolean;
  partyReturnReason: Nullable<Comment>;
  confirmation: boolean;
};

export type DocumentCreditStateUI = {
  id: Nullable<string>;
  index: Nullable<number>;
  status: Nullable<string>;
  type: Nullable<StateTypes>;
};

export type DocumentCreditState = {
  version: Nullable<string>;
  bnoVersions: Nullable<BNOCordappVersion>;
  stateUI: Nullable<DocumentCreditStateUI>;
  flowdata: DocumentCreditFlow;
  formdata: DocumentCreditForm;
  formdataDefault: Nullable<DocumentCreditForm>;
  formdataSnapshot: Nullable<DocumentCreditForm>;
  formparties: DocumentCreditFormParties;
  formstate: DocumentCreditFormState;
  formcomment: DocumentCreditFormComment;
  formactivityLogs: ActivityLogResponse<ActivityLogDraftHistoryActionLogUI>[];
  options: DocumentCreditFormOptions;
  templatedata: Nullable<DocumentCreditTemplate>;
  formCompatibleFeatures: FeatureType[];
  formType: DcFlowTypeType;
};

export type DocumentCreditSliceState = {
  [IDENTIFIER]: DocumentCreditState;
};

export type InitialiseAction = PayloadAction<
  Partial<{
    version: string;
    bnoVersions: Nullable<BNOCordappVersion>;
    stateUI: DocumentCreditStateUI;
    formdata: DocumentCreditForm | undefined;
    formType: DcFlowTypeType;
    flowdata: DocumentCreditFlow;
    templatedata: DocumentCreditTemplate;
    options: DocumentCreditFormOptions;
    formCompatibleFeatures: FeatureType[];
  }>
>;
export type FlowdataAction = PayloadAction<Partial<DocumentCreditFlow>>;
export type FormdataAction = PayloadAction<DocumentCreditForm>;
export type FormdataKeyAction = PayloadAction<(keyof DocumentCreditForm)[]>;
export type FormstateAction = PayloadAction<Partial<DocumentCreditFormState>>;
export type FormCompatibleFeaturesAction = PayloadAction<FeatureType[]>;
export type FormTypeAction = PayloadAction<DcFlowTypeType>;
export type BnoVersionAction = PayloadAction<BNOCordappVersion>;
export type FormcommentDraftAction = PayloadAction<
  DocumentCreditFormComment['draft']
>;

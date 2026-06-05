/* eslint-disable @typescript-eslint/ban-types */
import {
  AmendmentAcceptanceType,
  AmendmentRoleType,
  DescriptiveStatusType,
  DraftStatusType,
  FlowApplicationDraftType,
  LocStateStatusType,
  StateTypeType
} from './enum';
import {
  Advised,
  PartyAmendmentResponse,
  AmountDrawn,
  Attachment,
  BillOfLadingProps,
  Comment,
  CoverLetters,
  DocumentsOfAttachment,
  UniqueIdentifier,
  NoticeOfCompleteness,
  Parties,
  StateFacts,
  StateProperties,
  InvoiceProp
} from './applicationCommon';
import {
  Draft,
  DraftAction,
  DraftComment,
  DraftActionArguments,
  DraftActionArgumentsState
} from './applicationDraft';
import { Identity, Version } from './applicationHelper';
import { Nullable, Optional } from './helpers';
import { GeneralMessageState } from './applicationP2P';
import { LOCApplicationState } from './locApplicationState';

export type LOCState = {
  advised: Advised;
  adviserEqualAvailParty: boolean;
  allAdvisingBanksRejected: boolean;
  amendmentId: UniqueIdentifier | null;
  appLinId: UniqueIdentifier;
  canRequestConfirmation: boolean;
  comments: Comment[];
  confirmation: boolean;
  confirmationRequested: boolean;
  isContourApply: boolean | null;
  facts: StateFacts;
  lastChangedBy: Identity;
  lastChangedTime: number;
  previous: string;
  issueDate: number;
  lcVersion: number;
  linearId: UniqueIdentifier;
  participants: Identity[];
  partiesFromStates: Parties;
  permittedDemandPresentationRecipients: Identity[];
  presentations: UniqueIdentifier[];
  props: StateProperties;
  someAdvisingBanksAdvised: boolean;
  status: LocStateStatusType;
  totalAmountDrawn: AmountDrawn;
  contractVersion?: Version; // Since v9.0.0
  markAsIssuedDetail: LocAmendmentStateMarkAsIssued['args'];
  terminated: boolean;
  numberOfAmendment?: number;
  conclusionDate?: number;
};

export type LOCAmendmentState = {
  acceptanceStatus: AmendmentAcceptanceType;
  advisoryFlowCompleted: boolean;
  allRespondedRoles: string[]; // TODO: enum["BENEFICIARY", "ISSUER", "ADVISING_BANK"]
  amendmentResponse: PartyAmendmentResponse;
  appLinId: UniqueIdentifier;
  comments: Comment[];
  conclusionDate: number;
  confirmed: boolean;
  facts: StateFacts;
  initiatedByApplicant: boolean;
  isContourApply: boolean | null;
  lcVersion: number;
  linearId: UniqueIdentifier;
  locLinId: UniqueIdentifier;
  markAsIssuedDetail: LocAmendmentStateMarkAsIssued['args'];
  nextResponseParty: Identity | null;
  nextResponseRole: AmendmentRoleType | null;
  originalProps: StateProperties;
  participants: string[];
  partiesFromStates: Parties;
  prevConfirmingBank: string | null;
  proposalDate: number;
  props: StateProperties;
  responseChain: Identity[];
  issued: boolean;
  numberOfAmendment?: number;
  contractVersion?: Version; // Since v9.0.0
  terminated: boolean;
};

export type CurrentApproverState = {
  amendmentApproverList: any;
  dcApproverStep: {
    lastApproval: boolean;
    listOfRoles: string[];
    stepNumber: number;
    approvedUsers: string[];
  };
  presentationApproverList: any;
};

export type DemandPresentationState = {
  amountDrawn: string;
  appLinId: UniqueIdentifier;
  applicantWaivedDiscrepancies: string | null;
  comments: Comment[];
  coverLetters: CoverLetters;
  currentHolder: Identity | null;
  discrepancies: any[];
  documentsRef: UniqueIdentifier;
  documentsSource: string; // TODO: enum "CONTOUR"
  dpChain: Identity[];
  dpVersion: number;
  facts: StateFacts;
  intendedRecipientOfBeneficiary: Identity | null;
  linearId: UniqueIdentifier;
  loc: DataWrapper<LOCState>;
  maturityDate: number | null;
  nomBankLCRef: string | null;
  nominatedBank: Identity | null;
  nominatedBankAddress: string | null;
  noticesOfCompleteness: NoticeOfCompleteness;
  partiesFromStates: Parties;
  permittedRecipients: Identity[];
  permittedDemandPresentationRecipients: Identity[];
  presentationDate: number;
  presentedThrough: Identity | null;
  presentedThroughAddress: string | null;
  presentingBankLCRef: string | null;
  previousHolder: Identity | null;
  status: string; // TODO: enum "BANK_TO_REVIEW"
  sequenceNumber: number;
  timezoneId: string;
  contractVersion: Version; // Added on 7.0.0
  terminated: boolean;
};

export type DocumentsState = {
  billOfLading: Nullable<UniqueIdentifier>;
  certOfOrigin: Nullable<DocumentsOfAttachment>;
  /** @todo ? */
  discrepancies: { message: string }[];
  externalDocs: string[];
  facts: StateFacts;
  invoice: Nullable<UniqueIdentifier>;
  linearId: UniqueIdentifier;
  loc: LOCState;
  nominatedBank: string;
  otherDocs: Record<string, DocumentsOfAttachment>;
  packingList: Nullable<DocumentsOfAttachment>;
  participants: string[];
  presentingThrough: Nullable<string>;
  previousHolder: string;
};

export type InvoiceState = {
  linearId: UniqueIdentifier;
  participants: string[];
  previousHolder: Nullable<string>;
  props: InvoiceProp[];
  sumAmount: Nullable<string>;
};

export type BillOfLadingState = {
  appLinId: Nullable<UniqueIdentifier>;
  attachments: Attachment[];
  /** @todo low-priority */
  boleroProps: any;
  dpLinId: UniqueIdentifier;
  instructionToCarrier: Nullable<string>;
  linearId: UniqueIdentifier;
  owner: string;
  props: BillOfLadingProps;
};

export type StateObject =
  | LOCApplicationState
  | LOCState
  | LOCAmendmentState
  | DemandPresentationState
  | TotalAmountDrawnState
  | GeneralMessageState
  | DocumentsState
  | InvoiceState
  | BillOfLadingState;

export type StatePropertiesObject =
  | LOCApplicationState
  | LOCState
  | LOCAmendmentState;

export type DataWrapper<
  T extends StateObject,
  D extends {} = {},
  DArgs extends DraftActionArgumentsState = DraftActionArguments
> = {
  drafts?: Draft<D, DArgs>[] | null;
  hasDocuments?: boolean;
  ref: string;
  _data: T | null;
  _type: StateTypeType;
};

export type LOCApplicationAggregated = {
  cancellationApproved: boolean;
  descriptiveStatus: DescriptiveStatusType;
  dpList: DataWrapper<DemandPresentationState>[];
  locAmend: DataWrapper<LOCAmendmentState>[];
  locApp: DataWrapper<LOCApplicationState>;
  locList: DataWrapper<LOCState>[];
  recordedTime: number;
  totalAmountDrawnState: TotalAmountDrawnState | null;
  uuid: string;
  currentApprovers: CurrentApproverState;
};

export type TotalAmountDrawnState = {
  appLinId: UniqueIdentifier;
  facts: StateFacts;
  linearId: UniqueIdentifier;
  originalAmount: string;
  totalAmountDrawn: AmountDrawn;
};

export type ApplicationRespondAction = Optional<DraftAction> & {
  comments?: DraftComment[];
  draftFlow: FlowApplicationDraftType;
  status: DraftStatusType | unknown; // TODO: Figure out why its picking up unknown
};

export type LocAmendmentStateMarkAsIssued = {
  args: {
    timezoneId: string;
    numberOfAmendment: number;
    issuanceDatetime: number;
    attachments?: any[];
    attachmentDetails: string | null;
  };
};

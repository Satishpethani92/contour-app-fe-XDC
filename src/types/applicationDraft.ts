/* eslint-disable @typescript-eslint/ban-types */
import {
  BillOfLadingPayload,
  DocumentsOfAttachment,
  ExportDCInstructionsProperties,
  InvoicePayload,
  StateProperties,
  AttachmentWithSubType,
  UniqueIdentifier,
  RemittanceInstructions
} from './applicationCommon';
import { Identity } from './applicationHelper';
import { GeneralMessageState } from './applicationP2P';
import {
  BeneficiaryLCResponseType,
  BusinessAccessType,
  DeclarationType,
  DocumentSourceType,
  DraftArgumentsRoleType,
  DraftConsumeTypeType,
  FlowAmendmentType,
  FlowApplicationDraftType,
  FlowPresentationType
} from './enum';

export type ArgumentsClause = {
  content: any;
  attachments: any[];
};

/** @todo better name, where is this args from exactly? */
export type DraftActionArguments = {
  beneficiaryResponse?: BeneficiaryLCResponseType;
  comment?: string;
  props?: StateProperties;
  waiver?: boolean;
  instructionsToPayingBank?: string;
  timezoneId?: string;
  issueTimestamp?: number;
  issuanceDatetime?: string;
  lcReference?: string;
  waiverProps?: any; // TODO: Find type for waiverProps
  clause?: ArgumentsClause;
  requester?: string;
  role?: DraftArgumentsRoleType;
  withConfirmation?: boolean;
  numberOfAmendment?: number;
  attachments?: any[];
  attachmentDetails?: string;
};

export type DraftActionArgumentsState =
  | DraftActionArguments
  | GeneralMessageState;

export type DemandPresentationDraftArgs = {
  amountDrawn: string;
  appLinId: UniqueIdentifier['id'];
  billOfLading: Partial<BillOfLadingPayload>;
  certOfOrigin: Partial<DocumentsOfAttachment>;
  comment?: string;
  documentsSource?: DocumentSourceType;
  exportDCInstructions: ExportDCInstructionsProperties;
  externalDocs?: string[];
  identityReference?: string;
  locRef: string;
  presentTo: string;
  presentThrough?: string;
  inputPresentThroughName?: string;
  inputPresentToName?: string;
  invoice: InvoicePayload;
  nominatedBankAddress?: string;
  noticeOfCompleteness: DeclarationType;
  otherDocs: Record<string, DocumentsOfAttachment<AttachmentWithSubType>>;
  packingList: DocumentsOfAttachment;
  presentThroughAddress?: string;
  presentationDate: number;
  referenceDraftId: string;
  timezoneId?: string;
};

export type DocumentTransferUpdate = Pick<
  DocumentsOfAttachment,
  'transferMode' | 'transferReference'
>;

export type DemandPresentationOutsideTransferUpdate = {
  billOfLading: DocumentTransferUpdate;
  certOfOrigin: DocumentTransferUpdate;
  invoiceProperties: DocumentTransferUpdate[];
  otherDocs: Record<string, DocumentTransferUpdate>;
  packingList: DocumentTransferUpdate;
};

export type DemandPresentationDraftReturnArgs = {
  comment: string;
  outsideTransferUpdate: Partial<DemandPresentationOutsideTransferUpdate>;
};

export type DemandPresentationDraftForwardArgs = {
  comment: string;
  endorsee?: string;
  endorsementType?: string;
  identityReference?: string;
  inputEndorseeName?: string;
  inputPresentToName?: string;
  nomBankLCRef?: string;
  noticeOfCompleteness?: DeclarationType;
  // Present Through Bank and Nominated Bank may optionally specify their address for this DP.
  ourAddress?: string;
  outsideTransferUpdate: Partial<DemandPresentationOutsideTransferUpdate>;
  presentTo: string;
  // Only required if this bank is the presenting bank, and that it is not the advising bank. Otherwise this field is ignored.
  presentingBankLCRef?: string;
  referenceDraftId?: string;
  remittanceInstructions: RemittanceInstructions;
};

export type DemandPresentationDraftSetMaturityDateArgs = {
  maturityDate: number;
};

export type DraftValidator = {
  approvers: any[];
  checker: string | null;
  maker: string | null;
};

export type DraftEndorsement = {
  approvers: boolean;
  checker: boolean;
  maker: boolean;
};

export type DraftComment = {
  comment: string;
  created: number;
  userDisplayedName: string;
};

/** @todo default args to avoid breaking any pre-exisiting references */
export type DraftAction<
  Args extends DraftActionArgumentsState = DraftActionArguments
> = {
  args: Args;
  draftComments: DraftComment[];
  flow: FlowApplicationDraftType | FlowPresentationType | FlowAmendmentType;
  id: string;
  lastChangedTime: number;
  lastChangedByName: Identity;
  nextBusinessAction: BusinessAccessType;
  validatedBy: DraftValidator;
};

export type DraftData<DraftAdditional extends {} = {}> = {
  appLinId: UniqueIdentifier;
  linearId?: UniqueIdentifier;
  amendmentId?: UniqueIdentifier;
  props: any;
} & DraftAdditional;

/** @todo default args to avoid breaking any pre-exisiting references */
export type Draft<
  D extends {} = {},
  DraftActionArgs extends DraftActionArgumentsState = DraftActionArguments
> = {
  action: DraftAction<DraftActionArgs>;
  canNowExecute: boolean;
  consumeType: DraftConsumeTypeType | null;
  consumed: string | null;
  consumedBy: string | null;
  executionReferenceId: string;
  recordedAt: number;
  transactionId: string | null;
  _data: DraftData<D>;
};

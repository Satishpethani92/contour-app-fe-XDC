import { Identity, Version } from './applicationHelper';
import { BackendApiException } from './exceptions';
import {
  AdditionalInstructionTypeType,
  ApplicableRulesType,
  AuthModeType,
  AvailabilityType,
  BeneficiaryLCResponseType,
  ConfirmationType,
  DisposalOfDocumentsType,
  DocumentSourceType,
  CoverLetterInstructionType,
  DeclarationType,
  DocumentTypeType,
  FormOfDcType,
  IncotermsType,
  MfaStatusType,
  MfaTypeType,
  ShipmentType,
  MailingTypeType,
  SiteSettingStateType,
  ChargesCodeType,
  RemittanceCodeType,
  UserParty,
  AmendmentResponseType
} from './enum';
import { Nullable, Optional, Values } from './helpers';
import { Membership } from './applicationUser';

export type AmountDrawn = {
  committed: string;
  drawn: string;
};

export type AmountWithDate = {
  amount: string;
  date: number;
};

export type StateFacts = {
  lastChangedBy: Identity;
  lastChangedByName: Identity;
  lastChangedTime: number;
  previous: Identity;
};

export type UniqueIdentifier = {
  externalId?: string;
  id: string;
};

export type Credit = {
  availableCreditsProps: any;
  typeCredit: AvailabilityType;
};

export type ExternalParty = {
  legalName: string;
  address: string;
  leiCode: Nullable<string>;
  swiftBicCode: Nullable<string>;
};

export type PartiesAddress = {
  advisingBank: string | null;
  applicant: string | null;
  availableWithBank: string | null;
  beneficiary: string | null;
  confirmingBank: string | null;
  drawee: string | null;
  drawees: string | null;
  issuer: string | null;
};

export type IdentityParties = {
  advisingBank: Identity | null;
  applicant: Identity | null;
  availableWithBank: Identity | null;
  beneficiary: Identity | null;
  confirmingBank: Identity | null;
  drawee: Identity | null;
  issuer: Identity | null;
};

export type Parties = IdentityParties & {
  availableWithAnyBank: boolean;
  drawees: Identity[] | null;
  nominatedBanks: Identity[] | null;
};

export type ExternalParties = {
  advisingBank: ExternalParty | null;
  beneficiary: ExternalParty | null;
  confirmingBank: ExternalParty | null;
  nominatedBank: ExternalParty | null;
};

export type PartiesKey =
  | 'advisingBank'
  | 'applicant'
  | 'availableWithBank'
  | 'beneficiary'
  | 'confirmingBank'
  | 'issuer'
  | 'nominatedBanks'
  | 'presentingBank';

export type IssuerClause = {
  content: string | null;
  attachments: any[];
};

export type Document = {
  description: string | null;
  documentType: DocumentTypeType;
  subtype: string | null;
};

export type Attachment = {
  name: string;
  id: string;
  size: number;
};

export type AttachmentMetadata = {
  attachmentHash: string;
  fileName: string;
  fileSize: number;
};

export type AttachmentWithSubType = Attachment & {
  subtype: string;
};

export type DocumentsOfAttachment<T extends Attachment = Attachment> = {
  /** @description null means documents not available */
  attachments: T[];
  documentMailingType: MailingTypeType;
  transferMode?: string;
  transferReference?: string;
};

export type Comment = {
  author: Identity;
  authorName: string;
  comment: string;
  created: number;
  ref: string | null;
};

export type BillOfLadingProps = {
  billOfLadingID: string | null;
  dateOfShipment: string | null;
  mailingType: MailingTypeType;
  portOfDischarge: string | null;
  portOfLoading: string | null;
  transferMode: string;
  transferReference: string;
};

export type BillOfLadingPayload = {
  attachments: Attachment[];
  props: Partial<BillOfLadingProps>;
};

export type ExportDCInstructionsProperties = {
  ourInstructions: {
    additionalInstructions: {
      content: string;
      type: AdditionalInstructionTypeType;
    }[];
    instruction: CoverLetterInstructionType;
  };
  proceedsDisposalInstructions: {
    debitAccount: Nullable<string>;
    exchangeContract: Nullable<string>;
    others: Nullable<string>;
    proceedAccount: Nullable<string>;
  };
};

export type RemittanceInstructions = {
  accountWithBank: Nullable<string>;
  additionalAmountClaimed: string;
  additionalInformation: Nullable<string>;
  beneficiaryBank: Nullable<string>;
  chargesAdded: Nullable<{
    amount: string;
    code: ChargesCodeType[];
    details: Nullable<string>;
  }>;
  chargesDeducted: Nullable<{
    amount: string;
    code: ChargesCodeType[];
    details: Nullable<string>;
  }>;
  informationCode: RemittanceCodeType[];
  principalAmountClaimed: AmountWithDate;
  reimbursingBank: Nullable<string>;
  senderToReceiverInformation: Nullable<string>;
  totalAmountClaimed: AmountWithDate;
};

export type InvoiceProp = DocumentsOfAttachment & {
  amount?: string;
  goods?: string;
  /** @description YYYY-MM-DD */
  invoiceDate?: string;
  invoiceNo?: string;
  mailingType: MailingTypeType;
  weight?: string;
};

export type InvoicePayload = {
  props: InvoiceProp[];
};

export type PartyAmendmentResponse = {
  applicant: AmendmentResponseType | null;
  beneficiary: AmendmentResponseType | null;
  advisingBank: boolean | null;
  confirmingBank: boolean | null;
  issuingBank: boolean | null;
  nominatedBank: boolean | null;
  prevConfirmingBank: boolean | null;
};

export type AmendmentStatusMap = {
  acceptedAmendments: UniqueIdentifier[];
  activeAmendments: UniqueIdentifier[];
  amendmentList: UniqueIdentifier[];
  discardedAmendments: UniqueIdentifier[];
  rejectedAmendments: UniqueIdentifier[];
  issuedOffContourAmendments: UniqueIdentifier[];
};

export type MembershipSnapshot = {
  memberships: Membership[];
  snapshotTimestamp: number;
};

export type StateProperties = {
  additionalAmountsCovered: string | null;
  additionalConditions: string;
  advisedLCRef: string | null;
  advisingBankClause: string | null;
  amount: string;
  applicableRules: ApplicableRulesType;
  applicationDate: string;
  applicationTimestamp: number | null;
  attachments: Attachment[];
  availableWithLCRef: string;
  confirmation: ConfirmationType;
  confirmedLCRef: string | null;
  deferredPaymentDetails: string | null;
  detailsCharges: string | null;
  documentsRequired: Document[];
  draftsAt: string | null;
  expiryDate: string;
  formOfDc: FormOfDcType;
  goods: string;
  instructionsToPayingBank: string | null;
  numberOfAmendment: number | null;
  issuedLCRef: string | null;
  issuerClause: IssuerClause;
  lastShipmentDate: string | null;
  membershipSnapshot: MembershipSnapshot;
  otherApplicableRules: string | null;
  otherDocumentsRequired: Document[];
  partialShipment: ShipmentType;
  parties: Parties;
  externalParties: Nullable<ExternalParties>;
  partyAddresses: PartiesAddress;
  periodPresentation: number;
  placeOfFinalDestination: string | null;
  placeOfTakingInCharge: string | null;
  placePresentation: string;
  portDischarge: string | null;
  portLoading: string | null;
  shipmentPeriod: number | null;
  timezoneId: string;
  tolerance: [number, number];
  transShipment: ShipmentType;
  typeCredit: Credit | null;
  typeCredits: Credit[] | null;
  typeCreditsCondition: string | null;
  typeOfPresentation: string;
  nominatedBankCriteria: string | null;
};

export type CoverLetter = {
  exportDCInstructions: Nullable<ExportDCInstructionsProperties>;
  remittanceInstructions: Nullable<RemittanceInstructions>;
  participants: string[];
  version: number;
  linearId: UniqueIdentifier;
};

export type CoverLetters = {
  beneficiary: Nullable<CoverLetter>;
  confirmationBank: Nullable<CoverLetter>;
  nominatedBank: Nullable<CoverLetter>;
  presentThrough: Nullable<CoverLetter>;
};

export type NoticeOfCompleteness = {
  beneficiary: Nullable<DeclarationType>;
  confirmingBank: Nullable<DeclarationType>;
  nominatedBank: Nullable<DeclarationType>;
  presentedThrough: Nullable<DeclarationType>;
};

export type LCResponse = {
  advisingBank: boolean | null;
  applicant: boolean | null;
  availableWithBank: boolean | null;
  beneficiary: BeneficiaryLCResponseType;
  cancelled: boolean | null;
  confirmingParty: boolean | null;
  issuer: boolean | null;
};

// TODO: create generic type with list of bank and type,
// to build other type with Pick<>.
export type Advised = {
  advisingBank: boolean | null;
  confirmingBank: boolean | null;
  nominatedBank: boolean | null;
};

export type AdditionalInstruction = {
  content: string;
  type: AdditionalInstructionTypeType;
};

export type SiteSettings = {
  cordappContractVersion: Version;
  cordappVersion: Version;
  authMode: AuthModeType;
  setting: { MFA: SiteSettingStateType; SAML: SiteSettingStateType };
  publicVersions?: PublicVersion[];
};

export type SiteCustomization = {
  customEmailFooter: string;
  logo: string;
  logoValid: boolean;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  x500DisplayNameAttribute: string;
};

export type LastLogin = {
  action: string;
  description: string;
  id: string;
  ipAddress: string;
  recordedAt: number;
  scopedUserId: string;
};

export type LoginPayload = {
  mfaSecret?: string | null;
  mfaSecretQR: string | null;
  mfaStatus: string;
};

export type RequestResetMFAPayload = {
  createdAt: number;
  createdBy: string;
  id: string;
  status: MfaStatusType;
  type: MfaTypeType;
  updatedAt: number;
  updatedBy: string;
};
export type CentralPortalPayload = BackendApiException;

export type PaginationResponse<T> = {
  size: number;
  number: number;
  totalPages: number;
  totalElements: number;
  content: T[];
  numberOfElements: number;
};

export const PaginationRequestParamDirection = {
  Asc: 'ASC',
  Desc: 'DESC'
} as const;

export type PaginationRequestParamDirectionType = Values<
  typeof PaginationRequestParamDirection
>;

export type PaginationRequestParam = {
  page?: number;
  size?: number;
  properties?: string[];
  direction?: PaginationRequestParamDirectionType;
};

export type PaginationRequest<T> = Optional<T> & PaginationRequestParam;

export type PaginationRequestWithParam<T> = Optional<T> & {
  pageParam: PaginationRequestParam;
};

export type NodeIdentity = {
  x500Name: string;
  id: string;
};

export type PartiesMembership = {
  [key in PartiesKey]: Membership;
} & {
  // Includes both issuer and issuingBank, drawees
  [UserParty.issuingBank]: Membership;
  drawees: Membership[];
};

export type Definitions = {
  applicableRulesOptions: ApplicableRulesType[];
  availabilityTypeOptions: AvailabilityType[];
  confirmationOptions: ConfirmationType[];
  disposalOfDocumentsOptions: DisposalOfDocumentsType[];
  documentSources: DocumentSourceType[];
  documentTypeOptions: DocumentTypeType[];
  formOfDcOptions: FormOfDcType[];
  incotermsOptions: IncotermsType[];
  partialShipmentOptions: ShipmentType[];
  transhipmentOptions: ShipmentType[];
};

export type PublicVersion = {
  name: string;
  version: string;
  vcsRef: string;
};

import {
  AmendmentStatusMap,
  StateFacts,
  LCResponse,
  UniqueIdentifier,
  StateProperties,
  Parties,
  AmountDrawn,
  IssuerClause,
  Credit,
  Attachment,
  Document,
  MembershipSnapshot,
  Comment,
  ExternalParty
} from './applicationCommon';
import { DraftActionArguments } from './applicationDraft';
import { Version, Identity } from './applicationHelper';
import { LOCState } from './applicationState';
import {
  FormOfDcType,
  ApplicableRulesType,
  ShipmentType,
  ConfirmationType
} from './enum';
import { Nullable } from './helpers';

export type LOCApplicationState = {
  adviserEqualAvailParty: boolean;
  amendments: AmendmentStatusMap;
  comments: Comment[];
  confirmed: boolean;
  isContourApply: boolean | null;
  contractVersion: Version;
  facts: StateFacts;
  issueDate: number;
  lcResponse: LCResponse;
  lcVersion: number;
  linearId: UniqueIdentifier;
  locList: LOCState[];
  nextPartyToRespond?: Identity;
  originalProps: StateProperties;
  participants: Identity[];
  partiesFromStates: Parties;
  props: StateProperties;
  totalAmountDrawn?: AmountDrawn;
  waiver: boolean;
  terminated: boolean;
};

export type LOCApplicationStatePostData = {
  issuedLCRef: Nullable<string>;
  advisedLCRef: Nullable<string>;
  confirmedLCRef: Nullable<string>;
  availableWithLCRef: Nullable<string>;
  applicationDate: string;
  applicationTimestamp: number | null;
  formOfDc: FormOfDcType;
  applicableRules: ApplicableRulesType;
  otherApplicableRules: Nullable<string>;
  expiryDate: string;
  placePresentation: string;
  periodPresentation: Nullable<number>;
  typeOfPresentation: string;
  issuerClause: Nullable<IssuerClause>;
  amount: string;
  additionalAmountsCovered: Nullable<string>;
  tolerance: [number, number];
  typeCredit: Nullable<Credit>;
  typeCredits: Nullable<Credit[]>;
  typeCreditsCondition: Nullable<string>;
  draftsAt: Nullable<string>;
  deferredPaymentDetails: Nullable<string>;
  placeOfFinalDestination: Nullable<string>;
  placeOfTakingInCharge: Nullable<string>;
  shipmentPeriod: Nullable<number>;
  partialShipment: Nullable<ShipmentType>;
  transShipment: Nullable<ShipmentType>;
  portLoading: Nullable<string>;
  portDischarge: Nullable<string>;
  lastShipmentDate: Nullable<string>;
  goods: string;
  instructionsToPayingBank: Nullable<string>;
  otherDocumentsRequired: Document[];
  documentsRequired: Document[];
  additionalConditions: Nullable<string>;
  detailsCharges: Nullable<string>;
  confirmation: ConfirmationType;
  attachments: Attachment[];
  parties: {
    advisingBank: Nullable<Identity>;
    applicant: Nullable<Identity>;
    availableWithAnyBank: boolean;
    availableWithBank: Nullable<Identity>;
    beneficiary: Nullable<Identity>;
    confirmingBank: Nullable<Identity>;
    issuer: Nullable<Identity>;
    counterParty: Nullable<Identity>;
    requestedBy: Nullable<Identity>;
  };
  externalParties: Nullable<{
    advisingBank: Nullable<ExternalParty>;
    nominatedBank: Nullable<ExternalParty>;
    beneficiary: Nullable<ExternalParty>;
    confirmingBank: Nullable<ExternalParty>;
  }>;
  partyAddresses: {
    advisingBank: Nullable<Identity>;
    applicant: Nullable<Identity>;
    availableWithBank: Nullable<Identity>;
    beneficiary: Nullable<Identity>;
    confirmingBank: Nullable<Identity>;
    issuer: Nullable<Identity>;
  };
  membershipSnapshot: Nullable<Pick<MembershipSnapshot, 'snapshotTimestamp'>>;
  nominatedBankCriteria: Nullable<string>;
};

export type LOCApplicationStatePostExtraArgs = Pick<
  DraftActionArguments,
  | 'beneficiaryResponse'
  | 'clause'
  | 'comment'
  | 'instructionsToPayingBank'
  | 'lcReference'
  | 'timezoneId'
  | 'issueTimestamp'
  | 'requester'
  | 'attachments'
> & {
  withConfirmation?: boolean;
};

export type LOCApplicationStatePost = {
  args: {
    props?: LOCApplicationStatePostData;
    waiver?: boolean;
    waiverProps?: LOCApplicationStatePostData;
  } & LOCApplicationStatePostExtraArgs;
  draftComment: Nullable<{ comment: string }>;
};

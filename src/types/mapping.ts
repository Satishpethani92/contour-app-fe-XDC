import { MessageType, MessageTypeType } from './applicationP2P';
import {
  UserParty,
  UserPartyType,
  TransferMode,
  BoleroError,
  BoleroErrorType,
  DraftStatus,
  UserPrivilege,
  DocumentType,
  MessageTypeState,
  MessageStateType,
  AmendmentRole,
  AmendmentRoleType
} from './enum';

export const BoleroErrorMap: { [key in BoleroErrorType]: number } = {
  [BoleroError.NONE]: 0,
  [BoleroError.TIMEDOUT]: 1,
  [BoleroError.OTHER]: 2
};

export const PartiesPartyMap: {
  [key: string]: UserPartyType;
} = {
  applicant: UserParty.applicant,
  beneficiary: UserParty.beneficiary,
  issuer: UserParty.issuingBank,
  confirmingBank: UserParty.confirmingBank,
  advisingBank: UserParty.advisingBank,
  availableWithBank: UserParty.availableWithBank,
  nominatedBanks: UserParty.nominatedBank,
  presentingBank: UserParty.presentingBank,
  prevConfirmingBank: UserParty.prevConfirmingBank
} as const;

// DEVNOTE: this is IMPORTANT. Will affect form permissions.
// Ordering of LC parties based on workflow to faciliates multi parties,
// as user current party is derived from LC responses.
export const LCPartiesOrdering: { [key in UserPartyType]?: number } = {
  [UserParty.applicant]: 0,
  [UserParty.beneficiary]: 1,
  [UserParty.issuingBank]: 2,
  [UserParty.confirmingBank]: 3,
  [UserParty.availableWithBank]: 4,
  [UserParty.advisingBank]: 5
} as const;

// DEVNOTE: this is IMPORTANT. Will affect form permissions.
export const DPPartiesOrdering: { [key in UserPartyType]?: number } = {
  [UserParty.beneficiary]: 0,
  [UserParty.confirmingBank]: 2,
  [UserParty.nominatedBank]: 1, // present to or Nominated Bank
  [UserParty.issuingBank]: 3,
  [UserParty.presentingBank]: 4 // present through bank
};

export const DPPartiesCompatModeOrdering: {
  [key in UserPartyType]?: number;
} = {
  [UserParty.beneficiary]: 0,
  [UserParty.presentingBank]: 1,
  [UserParty.nominatedBank]: 2,
  [UserParty.confirmingBank]: 3,
  [UserParty.issuingBank]: 4
};

// TODO: inconsistent of Response property keys,
// define standard Response type that can be re-use for Amendment and LC.
export const PartyToResponseKeyMap: {
  [key in UserPartyType]?: string | string[];
} = {
  [UserParty.advisingBank]: 'advisingBank',
  [UserParty.applicant]: 'applicant',
  [UserParty.availableWithBank]: ['availableWithBank', 'nominatedBank'],
  [UserParty.beneficiary]: 'beneficiary',
  [UserParty.confirmingBank]: ['confirmingParty', 'confirmingBank'],
  [UserParty.issuingBank]: ['issuer', 'issuingBank']
};

// Util to wrap PartyToResponseKeyMap handling.
export const responseByParty =
  (condition: (key: string | undefined) => boolean) =>
  (party: UserPartyType) => {
    const keys = PartyToResponseKeyMap[party];
    const responseKeys = Array.isArray(keys) ? keys : [keys];
    return responseKeys.some(condition);
  };

export const amendmentRoleToUserParty: Record<
  AmendmentRoleType,
  UserPartyType
> = {
  [AmendmentRole.APPLICANT]: UserParty.applicant,
  [AmendmentRole.BENEFICIARY]: UserParty.beneficiary,
  [AmendmentRole.ISSUER]: UserParty.issuingBank,
  [AmendmentRole.PREV_CONFIRMING_BANK]: UserParty.prevConfirmingBank,
  [AmendmentRole.CONFIRMING_BANK]: UserParty.confirmingBank,
  [AmendmentRole.NOMINATED_BANK]: UserParty.availableWithBank,
  [AmendmentRole.ADVISING_BANK]: UserParty.advisingBank
} as const;

export const TransferModeI18N = {
  [TransferMode.TRANSFER_MODE_ESSDOCS]: 'common.label.essDocsTransportDocument',
  [TransferMode.TRANSFER_MODE_BOLERO]: 'common.label.boleroTransportDocument',
  [TransferMode.TRANSFER_MODE_CARGOX]: 'common.label.cargoxTransportDocument',
  [TransferMode.TRANSFER_MODE_WAVE_BL]: 'common.label.waveBlTransportDocument',
  [TransferMode.TRANSFER_MODE_COURIER]:
    'features.DP.components.FormOfTransferredOutsideContour.option.courier',
  [TransferMode.TRANSFER_MODE_REGISTERED_MAIL]:
    'features.DP.components.FormOfTransferredOutsideContour.option.registeredMail',
  [TransferMode.TRANSFER_MODE_OTHER]:
    'features.DP.components.FormOfTransferredOutsideContour.option.other',
  [TransferMode.TRANSFER_MODE_TRADELENS]:
    'common.label.tradeLensTransportDocument'
} as const;

export const DraftStatusI18N = {
  [DraftStatus.EDIT]: 'common.text.makerToReview',
  [DraftStatus.VERIFY]: 'common.text.nextPartyToReview',
  [DraftStatus.APPROVE]: 'common.text.nextPartyToReview'
} as const;

export const UserPrivilegeI18N = {
  [UserPrivilege.SUPERADMIN]: 'common.label.nodeAdmin',
  [UserPrivilege.IDENTITYADMIN]: 'common.label.identityAdmin',
  [UserPrivilege.ADMIN]: 'common.label.admin',
  [UserPrivilege.USER]: 'common.label.user'
} as const;

export const DemandPresentationDocumentArgsKey = {
  [DocumentType.CERTIFICATE_OF_ORIGIN]: 'certOfOrigin',
  [DocumentType.INVOICE]: 'invoice',
  [DocumentType.PACKING_LIST]: 'packingList',
  [DocumentType.TRANSPORT_DOCUMENT_OTHER]: 'billOfLading'
} as const;

export const MessageStateToTypeMap: Record<MessageStateType, MessageTypeType> =
  {
    [MessageTypeState.GENERAL_MESSAGE_STATE]: MessageType.GENERAL,
    [MessageTypeState.LC_CANCELLATION_MESSAGE_STATE]:
      MessageType.LC_CANCELLATION_REQUEST,
    [MessageTypeState.ADVICE_OF_DISCHARGE]: MessageType.ADVICE_DISCHARGE,
    [MessageTypeState.ADVICE_REFUSAL]: MessageType.ADVICE_REFUSAL,
    [MessageTypeState.ADVICE_REIMBURSMENT_PAYMENT]:
      MessageType.ADVICE_REIMBURSMENT_PAYMENT,
    [MessageTypeState.AUTHORISATION_PAYMENT]: MessageType.AUTHORISATION_PAYMENT,
    [MessageTypeState.BILL_INSTRUCTIONS]: MessageType.BILL_INSTRUCTIONS,
    [MessageTypeState.NOTICE_DISCREPANCY]: MessageType.NOTICE_DISCREPANCY
  } as const;

export const DemandPresentationDocumentReturnArgsKey = {
  [DocumentType.CERTIFICATE_OF_ORIGIN]: 'certOfOrigin',
  [DocumentType.INVOICE]: 'invoiceProperties',
  [DocumentType.PACKING_LIST]: 'packingList',
  [DocumentType.TRANSPORT_DOCUMENT_OTHER]: 'billOfLading'
} as const;

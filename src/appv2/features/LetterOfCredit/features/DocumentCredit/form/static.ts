import {
  BusinessAccess,
  FlowAmendment,
  FlowApplicationDraft,
  Values
} from 'src/types';

export const DocumentCreditContainer = 'document-credit' as const;

export const AnyBank = 'Any bank' as const;

export const NotOnContour = `Not on ${process.env.PRODUCT_NAME}` as const;

export const Negotiation = {
  paymentDetails: 'negotiationPaymentDetails',
  draftsAt: 'negotiationDraftsAt'
} as const;

export const Sections = {
  corporates: 'corporates',
  banks: 'banks',
  keyTerms: 'keyTerms',
  shipmentDetails: 'shipmentDetails',
  documentDetails: 'documentDetails',
  supportDocuments: 'supportDocuments',
  comments: 'comments',
  reasonReturn: 'reasonReturn',
  issuerDetails: 'issuerDetails',
  bankDetailsAndMarkAsIsserDetails: 'bankDetailsAndMarkAsIsserDetails',
  amendmentMarkAsIssuerDetails: 'amendmentMarkAsIssuerDetails',
  confirmerDetails: 'confirmerDetails',
  nominaterDetails: 'nominaterDetails',
  adviserDetails: 'adviserDetails'
} as const;

export const Banks = {
  issuedLCRef: 'issuedLCRef',
  issuedLCAttachments: 'issuedLCAttachments',
  issuedAttachmentDetails: 'issuedAttachmentDetails',
  amendmentIssuedAttachments: 'amendmentIssuedAttachments',
  amendmentIssuedAttachmentDetails: 'amendmentIssuedAttachmentDetails',
  confirmedLCRef: 'confirmedLCRef',
  availableWithLCRef: 'availableWithLCRef',
  advisedLCRef: 'advisedLCRef',
  confirmation: 'confirmation',
  waiver: 'waiver',
  typeCredits: 'typeCredits',
  negotiation: 'negotiation',
  deferredPaymentDetails: 'deferredPaymentDetails',
  acceptanceDraftsAt: 'acceptanceDraftsAt',
  negotiationPaymentDetails: 'negotiationPaymentDetails',
  negotiationDraftsAt: 'negotiationDraftsAt',
  typeCreditsCondition: 'typeCreditsCondition',
  nominatedBankCriteria: 'nominatedBankCriteria',
  mixedPaymentDetails: 'mixedPaymentDetails',
  mixedPaymentDraftsAt: 'mixedPaymentDraftsAt'
} as const;

/*
Note: issueDate and issueDateAndTime are the same field, but the issueDateAndTime is used in the Apply Flow Currently.
pending decision on using same field for both Apply and E2E flows
*/
export const KeyTerms = {
  applicationDate: 'applicationDate',
  applicationTimestamp: 'applicationTimestamp',
  formOfDc: 'formOfDc',
  applicableRules: 'applicableRules',
  otherApplicableRules: 'otherApplicableRules',
  amount: 'amount',
  amountCode: 'amountCode',
  toleranceMin: 'toleranceMin',
  toleranceMax: 'toleranceMax',
  additionalAmountsCovered: 'additionalAmountsCovered',
  expiryDate: 'expiryDate',
  issueDateAndTime: 'issueDateAndTime',
  issuedTimeZone: 'issuedTimeZone',
  amendmentIssueDateAndTime: 'amendmentIssueDateAndTime',
  amendmentIssuedTimeZone: 'amendmentIssuedTimeZone',
  placePresentation: 'placePresentation'
} as const;

export const ShipmentDetails = {
  partialShipment: 'partialShipment',
  transShipment: 'transShipment',
  shipment: 'shipment',
  lastShipmentDate: 'lastShipmentDate',
  shipmentPeriod: 'shipmentPeriod',
  goods: 'goods',
  periodPresentation: 'periodPresentation',
  typeOfPresentation: 'typeOfPresentation',
  placeOfTakingInCharge: 'placeOfTakingInCharge',
  portLoading: 'portLoading',
  portDischarge: 'portDischarge',
  placeOfFinalDestination: 'placeOfFinalDestination'
} as const;

export const DocumentDetails = {
  documentsRequiredInvoice: 'documentsRequiredInvoice',
  documentsRequiredInvoiceDesc: 'documentsRequiredInvoiceDesc',
  documentsRequiredCertificate: 'documentsRequiredCertificate',
  documentsRequiredCertificateDesc: 'documentsRequiredCertificateDesc',
  documentsRequiredPackingList: 'documentsRequiredPackingList',
  documentsRequiredPackingListDesc: 'documentsRequiredPackingListDesc',
  documentsRequiredTransport: 'documentsRequiredTransport',
  documentsRequiredTransportDesc: 'documentsRequiredTransportDesc',
  documentsRequiredTransportSub: 'documentsRequiredTransportSub',
  documentsRequiredTransportSubOther: 'documentsRequiredTransportSubOther',
  otherDocumentsRequired: 'otherDocumentsRequired',
  detailsCharges: 'detailsCharges',
  additionalConditions: 'additionalConditions',
  instructionsToPayingBank: 'instructionsToPayingBank',
  issuerClause: 'issuerClause'
} as const;

export const DocumentDetailRequired = [
  DocumentDetails.documentsRequiredInvoice,
  DocumentDetails.documentsRequiredTransport,
  DocumentDetails.documentsRequiredCertificate,
  DocumentDetails.documentsRequiredPackingList
] as const;

export const PartyDetails = {
  x500: 'x500',
  externalDisplayName: 'externalDisplayName',
  legalName: 'legalName',
  lei: 'lei',
  swiftbei: 'swiftbei',
  address: 'address'
} as const;

export const DocumentRequired = {
  documentType: `${DocumentDetails.otherDocumentsRequired}.documentType`,
  description: `${DocumentDetails.otherDocumentsRequired}.description`,
  subtype: `${DocumentDetails.otherDocumentsRequired}.subtype`
} as const;

export const SupportDocuments = {
  attachments: 'attachments'
} as const;

export const ReasonReturn = {
  returnReason: 'returnReason'
} as const;

export const IssuerDetails = {
  issuedLCRef: 'detailsIssuedLCRef',
  instructionsToPayingBank: 'detailsInstructionsToPayingBank',
  issuerClause: 'detailsIssuerClause',
  numberOfAmendment: 'numberOfAmendment'
} as const;

export const MarkAsIssueBankDetails = {
  issuedLCRef: 'bankDetailsIssuedLCRef',
  timezoneOfIssuance: 'bankDetailsTimezoneOfIssuance',
  dateAndTimeOfIssuance: 'bankDetailsDateAndTimeOfIssuance',
  issuanceTzWithOffset: 'bankDetailsIssuanceTzOffset',
  files: 'bankDetailsFiles',
  issuerClause: 'bankDetailsIssuerClause'
} as const;

export const MarkAsIssueAmendmentDetails = {
  timezoneId: 'issueAmendmentDetailsTimezoneId',
  numberOfAmendment: 'issueAmendmentDetailsNumberOfAmendment',
  issuanceDatetime: 'issueAmendmentDetailsIssuanceDatetime',
  issuanceTzWithOffset: 'issueAmendmentDetailsIssuanceWithTzOffset',
  attachments: 'issueAmendmentDetailsAttachments',
  attachmentDetails: 'issueAmendmentDetailsAttachmentDetails'
} as const;

export const ConfirmerDetails = {
  confirmedLCRef: 'detailsConfirmedLCRef'
} as const;

export const NominaterDetails = {
  availableWithLCRef: 'detailsAvailableWithLCRef'
} as const;

export const AdviserDetails = {
  advisedLCRef: 'detailsAdvisedLCRef'
} as const;

export const FormFlowAction = {
  ViewPreview: 'ViewPreview',
  TrackChanges: 'TrackChanges',
  InternalReject: 'InternalReject',
  InternalApprove: 'InternalApprove',
  InternalDiscard: 'InternalDiscard',
  InternalEdit: 'InternalEdit'
} as const;

export const FormDraftFlow = {
  CREATE: BusinessAccess.CREATE,
  CHECK: BusinessAccess.CHECK,
  APPROVE: BusinessAccess.APPROVE,
  EDIT: 'EDIT',
  VIEW: 'VIEW'
} as const;

export const FormFlow = {
  ...FlowApplicationDraft,
  ...FlowAmendment
} as const;

export type FormFlowSectionType = Values<typeof Sections>;
export type FormDraftFlowType = Values<typeof FormDraftFlow>;
export type FormFlowType = Values<typeof FormFlow>;

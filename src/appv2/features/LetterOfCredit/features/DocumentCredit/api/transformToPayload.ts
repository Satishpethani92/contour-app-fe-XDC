import {
  dateTimeToTimestamp,
  DateTimeFormat,
  momentToUnixEpochMillis
} from 'src/appv2/utils/moment';
import { objectEntries, objectValues } from 'src/appv2/utils/object';
import {
  Availability,
  AvailabilityType,
  Document,
  DocumentType,
  IssuerClause,
  LOCApplicationStatePost,
  LOCApplicationStatePostExtraArgs,
  Nullable,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  AdviserDetails,
  AnyBank,
  Banks,
  ConfirmerDetails,
  DocumentDetails,
  IssuerDetails,
  KeyTerms,
  MarkAsIssueAmendmentDetails,
  MarkAsIssueBankDetails,
  Negotiation,
  NominaterDetails,
  NotOnContour,
  ShipmentDetails,
  SupportDocuments,
  getAlPartyFieldsKey,
  getOtherDocumentsValues,
  getPartyFieldsKey
} from '../form';
import { DocumentCreditForm, DocumentCreditInfo } from '../redux';
import moment from 'moment-timezone';

const formToDrawee = (party: UserPartyType, formdata: DocumentCreditForm) => {
  const fieldKey = getPartyFieldsKey(party);
  const isExternalPartySelected = formdata[fieldKey.x500] === NotOnContour;
  if (isExternalPartySelected)
    return {
      externalDrawee: {
        legalName: formdata[fieldKey.legalName] || null,
        address: formdata[fieldKey.address] || null,
        leiCode: formdata[fieldKey.lei] || null,
        swiftBicCode: formdata[fieldKey.swiftbei] || null
      }
    };
  return {
    drawee: formdata[fieldKey.x500] || null,
    draweeAddress: formdata[fieldKey.address] || null,
    draweeLegalName: formdata[fieldKey.legalName] || null,
    draweeLEI: formdata[fieldKey.lei] || null,
    draweeSWIFTBIC: formdata[fieldKey.swiftbei] || null
  };
};

const formToExternalPartyX500Name = (
  formdata: DocumentCreditForm,
  partyX500Key: string
) => {
  const partyFormX500SelectedValue = formdata[partyX500Key];
  if (
    partyFormX500SelectedValue === NotOnContour ||
    !partyFormX500SelectedValue
  )
    return null;
  return partyFormX500SelectedValue;
};

const formToExternalParty = (
  party: UserPartyType,
  formdata: DocumentCreditForm
) => {
  const fieldKey = getPartyFieldsKey(party);
  const externalPartySelected = formdata[fieldKey.x500] === NotOnContour;
  if (!externalPartySelected) return null;
  return {
    legalName: formdata[fieldKey.legalName] || null,
    address: formdata[fieldKey.address] || null,
    leiCode: formdata[fieldKey.lei] || null,
    swiftBicCode: formdata[fieldKey.swiftbei] || null
  };
};

const formToCredits = (formdata: DocumentCreditForm) => ({
  typeCredit: null,
  typeCredits: formdata[Banks.typeCredits]?.length
    ? formdata[Banks.typeCredits].reduce(
        (
          credits: DocumentCreditInfo['typeCredits'],
          typeCredit: AvailabilityType
        ) => {
          switch (typeCredit) {
            case Availability.SIGHT:
              credits?.push({
                typeCredit,
                availableCreditsProps: null
              });
              break;
            case Availability.DEFERRED_PAYMENT:
              credits?.push({
                typeCredit,
                availableCreditsProps: {
                  deferredPaymentDetails:
                    formdata[Banks.deferredPaymentDetails] || null
                }
              });
              break;
            case Availability.ACCEPTANCE:
              credits?.push({
                typeCredit,
                availableCreditsProps: {
                  draftsAt: formdata[Banks.acceptanceDraftsAt] || null,
                  ...formToDrawee(UserParty.acceptanceDraweeBank, formdata)
                }
              });
              break;
            case Availability.NEGOTIABLE_CREDIT: {
              const availableCreditsProps =
                formdata[Banks.negotiation] === Negotiation.paymentDetails
                  ? {
                      deferredPaymentDetails:
                        formdata[Banks.negotiationPaymentDetails] || null
                    }
                  : {
                      draftsAt: formdata[Banks.negotiationDraftsAt] || null,
                      ...formToDrawee(UserParty.negotiationDraweeBank, formdata)
                    };
              credits?.push({
                typeCredit,
                availableCreditsProps
              });
              break;
            }
            case Availability.MIXED_PAYMENT:
              credits?.push({
                typeCredit,
                availableCreditsProps: {
                  deferredPaymentDetails:
                    formdata[Banks.mixedPaymentDetails] || null,
                  draftsAt: formdata[Banks.mixedPaymentDraftsAt] || null,
                  ...formToDrawee(UserParty.mixedPaymentDraweeBank, formdata)
                }
              });
              break;
          }

          return credits;
        },
        []
      )
    : null
});

const formToTolerance = ({
  toleranceMin,
  toleranceMax
}: DocumentCreditForm): Pick<DocumentCreditInfo, 'tolerance'> => ({
  tolerance: [Number(toleranceMin) || 0, Number(toleranceMax) || 0]
});

const formToDocuments = (formdata: DocumentCreditForm) => {
  const fieldDocumentTypeMap = {
    [DocumentType.INVOICE]: {
      type: DocumentDetails.documentsRequiredInvoice,
      desc: DocumentDetails.documentsRequiredInvoiceDesc
    },
    [DocumentType.TRANSPORT_DOCUMENT_OTHER]: {
      type: DocumentDetails.documentsRequiredTransport,
      desc: DocumentDetails.documentsRequiredTransportDesc,
      sub: DocumentDetails.documentsRequiredTransportSub,
      subother: DocumentDetails.documentsRequiredTransportSubOther
    },
    [DocumentType.CERTIFICATE_OF_ORIGIN]: {
      type: DocumentDetails.documentsRequiredCertificate,
      desc: DocumentDetails.documentsRequiredCertificateDesc
    },
    [DocumentType.PACKING_LIST]: {
      type: DocumentDetails.documentsRequiredPackingList,
      desc: DocumentDetails.documentsRequiredPackingListDesc
    }
  };

  return objectEntries(fieldDocumentTypeMap).reduce(
    (documents, [documentType, fields]) => {
      if (formdata[fields.type]) {
        let doc = {
          documentType,
          description: formdata[fields.desc] || null
        } as Document;

        if ('sub' in fields) {
          doc = {
            ...doc,
            subtype:
              formdata[fields.sub] === DocumentType.OTHER
                ? formdata[fields.subother]
                : formdata[fields.sub]
          };
        }
        documents.documentsRequired.push(doc);
      }
      return documents;
    },
    {
      documentsRequired: []
    } as { documentsRequired: Document[] }
  );
};

const formToOtherDocuments = (formdata: DocumentCreditForm) => {
  const otherDocuments = getOtherDocumentsValues(formdata);
  return {
    otherDocumentsRequired: objectValues(otherDocuments).reduce(
      (docs, doc) => [...docs, doc],
      []
    )
  };
};

const formToParties = (formdata: DocumentCreditForm) => {
  const fieldKey = getAlPartyFieldsKey();
  return {
    parties: {
      applicant: formToExternalPartyX500Name(formdata, fieldKey.applicant.x500),
      beneficiary: formToExternalPartyX500Name(
        formdata,
        fieldKey.beneficiary.x500
      ),
      issuer: formToExternalPartyX500Name(formdata, fieldKey.issuingBank.x500),
      advisingBank: formToExternalPartyX500Name(
        formdata,
        fieldKey.advisingBank.x500
      ),
      availableWithBank:
        formToExternalPartyX500Name(
          formdata,
          fieldKey.availableWithBank.x500
        ) !== AnyBank
          ? formToExternalPartyX500Name(
              formdata,
              fieldKey.availableWithBank.x500
            )
          : null,
      availableWithAnyBank:
        formToExternalPartyX500Name(
          formdata,
          fieldKey.availableWithBank.x500
        ) === AnyBank,
      confirmingBank: formToExternalPartyX500Name(
        formdata,
        fieldKey.confirmingBank.x500
      ),
      requestedBy: formToExternalPartyX500Name(
        formdata,
        fieldKey.applicant.x500
      ),
      counterParty: formToExternalPartyX500Name(
        formdata,
        fieldKey.beneficiary.x500
      )
    }
  };
};

const formToExternalParties = (formdata: DocumentCreditForm) => {
  const fieldKey = getAlPartyFieldsKey();
  const possibleExternalParties = {
    beneficiary: formToExternalParty(UserParty.beneficiary, formdata),
    advisingBank: formToExternalParty(UserParty.advisingBank, formdata),
    nominatedBank:
      (formdata[fieldKey.availableWithBank.x500] !== AnyBank &&
        formToExternalParty(UserParty.availableWithBank, formdata)) ||
      null,
    confirmingBank: formToExternalParty(UserParty.confirmingBank, formdata)
  };
  return Object.values(possibleExternalParties).some(party => party !== null)
    ? { externalParties: possibleExternalParties }
    : { externalParties: null };
};

const formToPartyAddresses = (formdata: DocumentCreditForm) => {
  const fieldKey = getAlPartyFieldsKey();
  return {
    partyAddresses: {
      applicant: formdata[fieldKey.applicant.address] || null,
      beneficiary: formdata[fieldKey.beneficiary.address] || null,
      issuer: formdata[fieldKey.issuingBank.address] || null,
      advisingBank: formdata[fieldKey.advisingBank.address] || null,
      availableWithBank:
        (formdata[fieldKey.availableWithBank.x500] === AnyBank
          ? ''
          : formdata[fieldKey.availableWithBank.address]) || null,
      confirmingBank: formdata[fieldKey.confirmingBank.address] || null
    }
  };
};

export const formToConfirmerDetails = (formdata: DocumentCreditForm) => ({
  confirmedLCRef:
    formdata[ConfirmerDetails.confirmedLCRef] ||
    formdata[Banks.confirmedLCRef] ||
    null
});

export const formToNominaterDetails = (formdata: DocumentCreditForm) => ({
  availableWithLCRef:
    formdata[NominaterDetails.availableWithLCRef] ||
    formdata[Banks.availableWithLCRef] ||
    null
});

export const formToAdviserDetails = (formdata: DocumentCreditForm) => ({
  advisedLCRef:
    formdata[AdviserDetails.advisedLCRef] ||
    formdata[Banks.advisedLCRef] ||
    null
});

const formToNominatedBankCriteria = (
  formdata: DocumentCreditForm
): Nullable<string> => {
  const fieldKey = getAlPartyFieldsKey();
  if (
    formToExternalPartyX500Name(formdata, fieldKey.availableWithBank.x500) ===
    AnyBank
  ) {
    return formdata.nominatedBankCriteria;
  } else {
    return null;
  }
};

export const formToIssuerDetails = (
  formdata: DocumentCreditForm,
  isWaiverProp?: boolean,
  fallback = true,
  empty = true
) =>
  ({
    issuedLCRef: isWaiverProp
      ? null
      : formdata[IssuerDetails.issuedLCRef] ||
        formdata[Banks.issuedLCRef] ||
        null,
    issuerClause: isWaiverProp
      ? null
      : formdata[IssuerDetails.issuerClause] ||
        formdata[DocumentDetails.issuerClause]
      ? {
          content: fallback
            ? formdata[IssuerDetails.issuerClause] ||
              formdata[DocumentDetails.issuerClause]
            : formdata[IssuerDetails.issuerClause] ?? null,
          attachments: []
        }
      : null,
    instructionsToPayingBank: isWaiverProp
      ? null
      : fallback
      ? formdata[IssuerDetails.instructionsToPayingBank] ||
        formdata[DocumentDetails.instructionsToPayingBank] ||
        // @todo legacy form fallback to empty string,
        // matched to prevent pending send.
        // refers to src/app/components/LcForm/ApplyActions.jsx line 563.
        (empty ? '' : null)
      : formdata[IssuerDetails.instructionsToPayingBank],
    ...(formdata[IssuerDetails.numberOfAmendment] && {
      numberOfAmendment: formdata[IssuerDetails.numberOfAmendment]
    })
  } as {
    issuedLCRef: string | null;
    numberOfAmendment?: number;
    issuerClause: IssuerClause | null;
    instructionsToPayingBank: string | null;
  });

/*
  TODO: Revisit and verfy issuerClause value in case of waiver is true!!!
  */
export const formToMarkAsIssuedDetails = (
  formdata: DocumentCreditForm,
  isWaiverProp?: boolean
) => {
  const timeZone = formdata[MarkAsIssueBankDetails.timezoneOfIssuance];
  const issueTimeStamp = momentToUnixEpochMillis(
    moment.tz(
      formdata[MarkAsIssueBankDetails.dateAndTimeOfIssuance],
      DateTimeFormat.ShortDateAndTime,
      timeZone
    )
  );
  const isIssuerClausePresent =
    (
      formdata[MarkAsIssueBankDetails.issuerClause] ||
      formdata[MarkAsIssueBankDetails.files]
    )?.length > 0;
  return {
    issuedLCRef: isWaiverProp
      ? null
      : formdata[MarkAsIssueBankDetails.issuedLCRef] ||
        formdata[Banks.issuedLCRef] ||
        null,
    issuerClause:
      isWaiverProp || !isIssuerClausePresent
        ? null
        : {
            content: formdata[MarkAsIssueBankDetails.issuerClause] || null,
            attachments: formdata[MarkAsIssueBankDetails.files] ?? []
          },
    issueTimestamp: issueTimeStamp,
    timezoneId: timeZone,
    instructionsToPayingBank: null
  } as {
    issuedLCRef: string | null;
    issuerClause: IssuerClause | null;
    issueTimestamp: number | null;
    timezoneId: string | undefined;
    instructionsToPayingBank: string | null;
  };
};

export const formToMarkAsIssuedAmendmentDetails = (
  formdata: DocumentCreditForm
) => {
  const timeZone = formdata[MarkAsIssueAmendmentDetails.timezoneId];
  const issueTimeStamp = momentToUnixEpochMillis(
    moment.tz(
      formdata[MarkAsIssueAmendmentDetails.issuanceDatetime],
      DateTimeFormat.ShortDateAndTime,
      timeZone
    )
  );

  return {
    issuanceDatetime: issueTimeStamp,
    timezoneId: timeZone,
    attachments: formdata[MarkAsIssueAmendmentDetails.attachments] ?? [],
    attachmentDetails:
      formdata[MarkAsIssueAmendmentDetails.attachmentDetails] ?? '',
    numberOfAmendment:
      formdata[MarkAsIssueAmendmentDetails.numberOfAmendment] ?? 0
  } as {
    issuanceDatetime: number;
    attachments: any[];
    attachmentDetails: string | null;
    timezoneId: string;
    numberOfAmendment: number;
  };
};

export const formToPayloadProps = (
  formdata: DocumentCreditForm,
  isWaiverProp?: boolean,
  extraConfig?: {
    fallback?: boolean;
    empty?: boolean;
    isFormApplyTransaction?: boolean;
  }
): DocumentCreditInfo => ({
  ...formToParties(formdata),
  ...formToExternalParties(formdata),
  ...formToPartyAddresses(formdata),
  ...formToCredits(formdata),
  typeCreditsCondition: formdata[Banks.typeCreditsCondition] || null,
  confirmation: formdata[Banks.confirmation],
  applicationDate: formdata[KeyTerms.applicationDate],
  applicationTimestamp: formdata[KeyTerms.applicationTimestamp]
    ? dateTimeToTimestamp(formdata[KeyTerms.applicationTimestamp])
    : null,
  applicableRules: formdata[KeyTerms.applicableRules],
  otherApplicableRules: formdata[KeyTerms.otherApplicableRules] || null,
  formOfDc: formdata[KeyTerms.formOfDc] || null,
  amount: formdata[KeyTerms.amount] || null,
  ...formToTolerance(formdata),
  additionalAmountsCovered: formdata[KeyTerms.additionalAmountsCovered] || null,
  expiryDate: formdata[KeyTerms.expiryDate],
  placePresentation: formdata[KeyTerms.placePresentation] || null,
  partialShipment: formdata[ShipmentDetails.partialShipment] || null,
  transShipment: formdata[ShipmentDetails.transShipment] || null,
  lastShipmentDate: formdata[ShipmentDetails.lastShipmentDate] || null,
  shipmentPeriod: formdata[ShipmentDetails.shipmentPeriod] || null,
  periodPresentation: formdata[ShipmentDetails.periodPresentation] || null,
  typeOfPresentation: formdata[ShipmentDetails.typeOfPresentation] || null,
  goods: formdata[ShipmentDetails.goods] || null,
  placeOfTakingInCharge:
    formdata[ShipmentDetails.placeOfTakingInCharge] || null,
  portLoading: formdata[ShipmentDetails.portLoading] || null,
  portDischarge: formdata[ShipmentDetails.portDischarge] || null,
  placeOfFinalDestination:
    formdata[ShipmentDetails.placeOfFinalDestination] || null,
  ...formToDocuments(formdata),
  ...formToOtherDocuments(formdata),
  detailsCharges: formdata[DocumentDetails.detailsCharges] || null,
  additionalConditions: formdata[DocumentDetails.additionalConditions] || null,
  attachments: formdata[SupportDocuments.attachments] || [],
  ...(extraConfig?.isFormApplyTransaction
    ? formToMarkAsIssuedDetails(formdata, isWaiverProp)
    : formToIssuerDetails(
        formdata,
        isWaiverProp,
        extraConfig?.fallback,
        extraConfig?.empty
      )),
  ...formToConfirmerDetails(formdata),
  ...formToNominaterDetails(formdata),
  ...formToAdviserDetails(formdata),
  draftsAt: null,
  deferredPaymentDetails: null,
  membershipSnapshot: formdata.membershipSnapshot
    ? {
        snapshotTimestamp: formdata.membershipSnapshot.snapshotTimestamp
      }
    : null,
  nominatedBankCriteria: formToNominatedBankCriteria(formdata)
});

export const formToPayloadArgs = (
  formdata?: DocumentCreditForm,
  extraArgs?: LOCApplicationStatePostExtraArgs,
  isWaiverProp?: boolean,
  extraConfig?: {
    fallback?: boolean;
    empty?: boolean;
    isFormApplyTransaction?: boolean;
  }
): LOCApplicationStatePost['args'] => {
  const propKey = isWaiverProp ? 'waiverProps' : 'props';
  return {
    ...(formdata && {
      [propKey]:
        !isWaiverProp || formdata[Banks.waiver]
          ? formToPayloadProps(formdata, isWaiverProp, extraConfig)
          : null,
      waiver: formdata[Banks.waiver]
    }),
    ...extraArgs
  };
};

export const formToPayload = (
  formdata?: DocumentCreditForm,
  draftComment?: string,
  extraArgs?: LOCApplicationStatePostExtraArgs,
  isWaiverProp?: boolean,
  extraConfig?: {
    fallback?: boolean;
    empty?: boolean;
    isFormApplyTransaction?: boolean;
  }
): LOCApplicationStatePost => ({
  args: formToPayloadArgs(formdata, extraArgs, isWaiverProp, extraConfig),
  draftComment: draftComment ? { comment: draftComment } : undefined
});

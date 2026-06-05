/* eslint-disable @typescript-eslint/ban-ts-comment */
import moment from 'moment-timezone';
import { nameParser } from 'src/app/pipes';
import { parseToValue } from 'src/appv2/components/Currency';
import { locAmendmentData } from 'src/appv2/utils/api/locAmendmentState';
import {
  areExternalPartiesPresent,
  identityParties
} from 'src/appv2/utils/api/utils';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import {
  DateTimeFormat,
  formatTimeStampWithTimezone,
  getOffsetTimeZoneStringFromTimezone,
  formatDateTime
} from 'src/appv2/utils/moment';
import { objectValues } from 'src/appv2/utils/object';
import { Optional } from 'src/appv2/utils/optional';
import { stringHashCode } from 'src/appv2/utils/string';
import {
  ApplicableRules,
  Availability,
  DataWrapper,
  Document,
  DocumentType,
  DocumentTypeType,
  DraftAction,
  DraftArgumentsRole,
  FormOfDc,
  Identity,
  LOCAmendmentState,
  Membership,
  Parties,
  ShipmentTime,
  StateProperties,
  UserParty,
  UserPartyType
} from 'src/types';
import {
  AdviserDetails,
  Banks,
  ConfirmerDetails,
  DocumentDetails,
  DocumentRequired,
  IssuerDetails,
  KeyTerms,
  MarkAsIssueAmendmentDetails,
  MarkAsIssueBankDetails,
  Negotiation,
  NominaterDetails,
  ReasonReturn,
  ShipmentDetails,
  SupportDocuments,
  getAlPartyFieldsKey
} from '../form';
import { DocumentCreditForm, DocumentCreditInfo } from '../redux';
import { partyData, withExternalParty } from './transformFormParty';

const amountToForm = (amount: DocumentCreditInfo['amount']) => {
  const [, code] = parseToValue(amount);
  return {
    [KeyTerms.amount]: amount ?? '',
    [KeyTerms.amountCode]: code ?? ''
  };
};

const creditsToForm = (credits: DocumentCreditInfo['typeCredits']) => ({
  [Banks.typeCredits]: credits?.map(({ typeCredit }) => typeCredit)
});

const isTimezoneOffset = (tz: string) => /[+-]\d{2}:\d{2}/.test(tz);

/**
 * @note availableCreditsProps.deferredPaymentDetails is not a generic key name for all typecredits type.
 * @todo Rename the API key and update UI
 * https://contour.atlassian.net/browse/FBE-210
 */

const creditDetailsToForm = (
  credits: DocumentCreditInfo['typeCredits'],
  memberships: Membership[]
) =>
  credits?.reduce((details, credit) => {
    const { availableCreditsProps, typeCredit } = credit;
    switch (typeCredit) {
      case Availability.DEFERRED_PAYMENT:
        return {
          ...details,
          [Banks.deferredPaymentDetails]:
            availableCreditsProps.deferredPaymentDetails ?? ''
        };
      case Availability.ACCEPTANCE:
        return {
          ...details,
          [Banks.acceptanceDraftsAt]: availableCreditsProps.draftsAt ?? '',
          ...withExternalParty(
            UserParty.acceptanceDraweeBank,
            memberships,
            availableCreditsProps.externalDrawee ?? null,
            availableCreditsProps.drawee,
            availableCreditsProps.draweeAddress
          )
        };
      case Availability.NEGOTIABLE_CREDIT:
        return {
          ...details,
          [Banks.negotiation]: availableCreditsProps.deferredPaymentDetails
            ? Negotiation.paymentDetails
            : Negotiation.draftsAt,
          [Banks.negotiationPaymentDetails]:
            availableCreditsProps.deferredPaymentDetails ?? '',
          [Banks.negotiationDraftsAt]: availableCreditsProps.draftsAt ?? '',
          ...withExternalParty(
            UserParty.negotiationDraweeBank,
            memberships,
            availableCreditsProps.externalDrawee ?? null,
            availableCreditsProps.drawee,
            availableCreditsProps.draweeAddress
          )
        };
      case Availability.MIXED_PAYMENT:
        return {
          ...details,
          [Banks.mixedPaymentDetails]:
            availableCreditsProps.deferredPaymentDetails ?? '',
          [Banks.mixedPaymentDraftsAt]: availableCreditsProps.draftsAt ?? '',
          ...withExternalParty(
            UserParty.mixedPaymentDraweeBank,
            memberships,
            availableCreditsProps.externalDrawee ?? null,
            availableCreditsProps.drawee,
            availableCreditsProps.draweeAddress
          )
        };
    }
    return details;
  }, {});

const toleranceToForm = (tolerance: DocumentCreditInfo['tolerance']) => ({
  [KeyTerms.toleranceMin]: tolerance[0] ?? '',
  [KeyTerms.toleranceMax]: tolerance[1] ?? ''
});

const transportDocumentToForm = (document: Document) => {
  const isOther = !objectValues(DocumentType).includes(
    document.subtype as DocumentTypeType
  );
  return {
    [DocumentDetails.documentsRequiredTransport]: true,
    [DocumentDetails.documentsRequiredTransportDesc]:
      document.description ?? '',
    [DocumentDetails.documentsRequiredTransportSub]: isOther
      ? DocumentType.OTHER
      : document.subtype,
    [DocumentDetails.documentsRequiredTransportSubOther]: isOther
      ? document.subtype
      : ''
  };
};

/**
 * @description
 * `<=8.0` form persist transport document template in different object model than API payload.
 * @todo removes once `8.0` not supported
 */
const templateTransportDocumentsToForm = (
  required: DocumentCreditInfo['documentsRequired']
) => {
  const transportDocument = required.find(
    // @ts-ignore do not fix legacy type.
    doc => doc.documentType === 'TRANSPORT_DOCUMENT'
  );
  return transportDocument && transportDocumentToForm(transportDocument);
};

const documentsToForm = (required: DocumentCreditInfo['documentsRequired']) =>
  required.reduce((documents, document) => {
    const { documentType, description } = document;
    switch (documentType) {
      case DocumentType.INVOICE:
        documents[DocumentDetails.documentsRequiredInvoice] = true;
        documents[DocumentDetails.documentsRequiredInvoiceDesc] =
          description ?? '';
        break;
      case DocumentType.CERTIFICATE_OF_ORIGIN:
        documents[DocumentDetails.documentsRequiredCertificate] = true;
        documents[DocumentDetails.documentsRequiredCertificateDesc] =
          description ?? '';
        break;
      case DocumentType.PACKING_LIST:
        documents[DocumentDetails.documentsRequiredPackingList] = true;
        documents[DocumentDetails.documentsRequiredPackingListDesc] =
          description ?? '';
        break;
      case DocumentType.TRANSPORT_DOCUMENT_OTHER: {
        return { ...documents, ...transportDocumentToForm(document) };
      }
    }
    return documents;
  }, {} as any);

const otherDocumentsToForm = (
  others: DocumentCreditInfo['otherDocumentsRequired']
) =>
  others.reduce((documents, document) => {
    if (!document.documentType) {
      return documents;
    }
    /* @note: documentType is a temporary hack fix to avoid wrong ordering by default when value is inserted in the object and 
    when it is consumed in the form display (keys are taken out in array)
    @todo: find better implementation for handling uniques keys and their ordering
    */
    const documentType =
      document.documentType.length > 2
        ? document.documentType.substring(0, 3)
        : document.documentType.substring(0, 2);
    const hashed = `${documentType}${stringHashCode(document.documentType)}`;
    return {
      ...documents,
      [`${DocumentRequired.documentType}.${hashed}`]:
        document.documentType ?? '',
      [`${DocumentRequired.description}.${hashed}`]: document.description ?? ''
    };
  }, {} as any);

const isIdentityAllowEdit = (
  identity: Identity | undefined,
  parties: Parties,
  party: UserPartyType
) => {
  return identity ? identityParties(identity, parties).includes(party) : false;
};

export const issuerDetailsToForm = (
  props: StateProperties,
  parties: Parties,
  draftAction: DraftAction | undefined
) => {
  const draftArgs = draftAction?.args;
  const editable = draftArgs?.role
    ? draftArgs?.role === DraftArgumentsRole.ISSUER
    : isIdentityAllowEdit(
        draftAction?.lastChangedByName,
        parties,
        UserParty.issuingBank
      );

  return {
    [Banks.issuedLCRef]: props.issuedLCRef ?? '',
    [DocumentDetails.issuerClause]: props.issuerClause?.content ?? '',
    [DocumentDetails.instructionsToPayingBank]:
      props.instructionsToPayingBank ?? '',
    // @todo need better way to know when should additional fields allow.
    // based on flow?
    [IssuerDetails.issuerClause]:
      draftArgs?.clause?.content ?? props.issuerClause?.content ?? '',
    [IssuerDetails.instructionsToPayingBank]:
      draftArgs?.instructionsToPayingBank ?? props.instructionsToPayingBank,
    [IssuerDetails.numberOfAmendment]:
      draftArgs?.numberOfAmendment ?? props.numberOfAmendment ?? null,
    ...(editable
      ? {
          [IssuerDetails.issuedLCRef]:
            draftArgs?.lcReference ?? props.issuedLCRef ?? ''
        }
      : undefined)
  };
};
const markedAsIssuedDetails = (
  props: StateProperties,
  parties: Parties,
  draftAction: DraftAction | undefined
) => {
  const draftArgs = draftAction?.args;
  const editable = draftArgs?.role
    ? draftArgs?.role === DraftArgumentsRole.ISSUER
    : isIdentityAllowEdit(
        draftAction?.lastChangedByName,
        parties,
        UserParty.issuingBank
      );
  const dateAndTimeOfIssuance = draftArgs?.issueTimestamp ?? null;
  const timezoneOfIssuance = draftArgs?.timezoneId ?? props.timezoneId ?? null;
  const issuanceDatetimeOpt = Optional.ofNullable(dateAndTimeOfIssuance).map(
    moment
  );
  const timezoneIdOpt = Optional.ofNullable(timezoneOfIssuance).filter(
    it => it.length > 0
  );

  /**
   * Our selector component (@contour/ui-components/components/Select/SelectContainer.js)
   * does not support `null` values, so I need an empty string as a default value
   */
  const timezoneId = Optional.zip<moment.Moment, string, any>(
    issuanceDatetimeOpt,
    timezoneIdOpt,
    (issuanceMoment, tz) => {
      return {
        [MarkAsIssueBankDetails.timezoneOfIssuance]: tz,
        [MarkAsIssueBankDetails.issuanceTzWithOffset]:
          getOffsetTimeZoneStringFromTimezone(tz, issuanceMoment)
      };
    }
  ).orElse({});

  const issuanceTimeStamp = Optional.zip<moment.Moment, string, any>(
    issuanceDatetimeOpt,
    timezoneIdOpt,
    (issuanceMoment, tz) => {
      return {
        [MarkAsIssueBankDetails.dateAndTimeOfIssuance]: issuanceMoment
          .tz(tz)
          .format(DateTimeFormat.ShortDateAndTime)
      };
    }
  ).orElse({});
  const attachments =
    draftArgs?.clause?.attachments ?? props.issuerClause?.attachments ?? [];
  return {
    [Banks.issuedLCRef]: props.issuedLCRef ?? '',
    [Banks.issuedLCAttachments]: props.issuerClause?.attachments ?? null,
    [Banks.issuedAttachmentDetails]: props.issuerClause?.content ?? '',
    [MarkAsIssueBankDetails.issuerClause]:
      draftArgs?.clause?.content ?? props.issuerClause?.content ?? '',
    [MarkAsIssueBankDetails.files]: attachments,
    ...issuanceTimeStamp,
    ...timezoneId,
    ...(editable
      ? {
          [MarkAsIssueBankDetails.issuedLCRef]:
            draftArgs?.lcReference ?? props.issuedLCRef ?? ''
        }
      : undefined)
  };
};

const confirmerDetailsForm = (
  props: StateProperties,
  parties: Parties,
  draftAction: DraftAction | undefined
) => {
  const draftArgs = draftAction?.args;
  const editable = draftArgs?.role
    ? draftArgs?.role === DraftArgumentsRole.CONFIRMING_BANK
    : isIdentityAllowEdit(
        draftAction?.lastChangedByName,
        parties,
        UserParty.confirmingBank
      );
  return {
    [Banks.confirmedLCRef]: props.confirmedLCRef ?? '',
    ...(editable
      ? {
          [ConfirmerDetails.confirmedLCRef]:
            draftArgs?.lcReference ?? props.confirmedLCRef ?? ''
        }
      : undefined)
  };
};

const nominaterDetailsForm = (
  props: StateProperties,
  parties: Parties,
  draftAction: DraftAction | undefined
) => {
  const draftArgs = draftAction?.args;
  const editable = draftArgs?.role
    ? draftArgs?.role === DraftArgumentsRole.NOMINATED_BANK
    : isIdentityAllowEdit(
        draftAction?.lastChangedByName,
        parties,
        UserParty.availableWithBank
      );
  return {
    [Banks.availableWithLCRef]: props.availableWithLCRef ?? '',
    ...(editable
      ? {
          [NominaterDetails.availableWithLCRef]:
            draftArgs?.lcReference ?? props.availableWithLCRef ?? ''
        }
      : undefined)
  };
};

const adviserDetailsForm = (
  props: StateProperties,
  parties: Parties,
  draftAction: DraftAction | undefined
) => {
  const draftArgs = draftAction?.args;
  const editable = draftArgs?.role
    ? draftArgs?.role === DraftArgumentsRole.ADVISING_BANK
    : isIdentityAllowEdit(
        draftAction?.lastChangedByName,
        parties,
        UserParty.advisingBank
      );
  return {
    [Banks.advisedLCRef]: props.advisedLCRef ?? '',
    ...(editable
      ? {
          [AdviserDetails.advisedLCRef]:
            draftArgs?.lcReference ?? props.advisedLCRef ?? ''
        }
      : undefined)
  };
};

export const markedAsIssuedAmendmentDetails = (
  locAmend: DataWrapper<LOCAmendmentState>,
  draftAction: DraftAction | undefined
) => {
  const details =
    draftAction?.args ?? locAmendmentData(locAmend)?.markAsIssuedDetail;
  const issuanceDatetimeOpt = Optional.ofNullable(details)
    .map(it => it.issuanceDatetime)
    .map(moment);
  const timezoneIdOpt = Optional.ofNullable(details).map(it => it.timezoneId);
  const timezoneWithOffsetOpt = Optional.zip(
    timezoneIdOpt,
    issuanceDatetimeOpt,
    (tz, issuanceDatetime) => {
      return getOffsetTimeZoneStringFromTimezone(tz, issuanceDatetime);
    }
  );

  const issuanceDatetime = Optional.zip(
    issuanceDatetimeOpt,
    timezoneIdOpt,
    (issuanceMoment, tz) => {
      return issuanceMoment.tz(tz).format(DateTimeFormat.ShortDateAndTime);
    }
  );

  const attachments = details?.attachments ?? [];
  const attachmentDetails = details?.attachmentDetails ?? '';

  let result: any = null;
  if (draftAction) {
    result = {
      [MarkAsIssueAmendmentDetails.numberOfAmendment]:
        details?.numberOfAmendment,
      [MarkAsIssueAmendmentDetails.attachments]: attachments,
      [MarkAsIssueAmendmentDetails.attachmentDetails]: attachmentDetails,
      [Banks.issuedLCAttachments]: null,
      [Banks.issuedAttachmentDetails]: null
    };
    timezoneIdOpt.ifPresent(tz => {
      result[MarkAsIssueAmendmentDetails.timezoneId] = tz;
    });
    timezoneWithOffsetOpt.ifPresent(tzWithOffset => {
      result[MarkAsIssueAmendmentDetails.issuanceTzWithOffset] = tzWithOffset;
    });
    issuanceDatetime.ifPresent(timeStamp => {
      result[MarkAsIssueAmendmentDetails.issuanceDatetime] = timeStamp;
    });
  } else {
    result = {
      [Banks.amendmentIssuedAttachments]: attachments,
      [Banks.amendmentIssuedAttachmentDetails]: attachmentDetails
    };
    timezoneWithOffsetOpt.ifPresent(tzWithOffset => {
      result[KeyTerms.amendmentIssuedTimeZone] = tzWithOffset;
    });
    issuanceDatetime.ifPresent(timeStamp => {
      result[KeyTerms.amendmentIssueDateAndTime] = timeStamp;
    });
  }
  return result;
};

export const stateToForm = (
  props?: StateProperties,
  draftAction?: DraftAction,
  additionalArgs?: {
    template?: boolean;
    issueDate?: number;
    waiver?: boolean;
    prevConfirmingBank?: Identity;
    originalProps?: StateProperties;
    stateTransactionIsApply?: boolean | null;
  }
): DocumentCreditForm | undefined => {
  if (!props) return undefined;

  const {
    parties,
    partyAddresses,
    membershipSnapshot,
    externalParties,
    nominatedBankCriteria
  } = props;
  const memberships =
    nameParser.getActiveMemberships() ?? membershipSnapshot?.memberships
      ? additionalArgs?.originalProps?.membershipSnapshot.memberships
        ? arrayMergeAndUniqueBy(
            membershipSnapshot?.memberships,
            additionalArgs?.originalProps?.membershipSnapshot.memberships,
            'party'
          )
        : membershipSnapshot?.memberships
      : [];

  const exParties =
    (additionalArgs?.stateTransactionIsApply ||
      areExternalPartiesPresent(props.externalParties)) ??
    false;

  const timezoneOfIssuance =
    draftAction?.args?.timezoneId ?? props.timezoneId ?? '';

  return {
    ...partyData(
      UserParty.applicant,
      memberships,
      parties.applicant,
      partyAddresses.applicant
    ),
    ...withExternalParty(
      UserParty.beneficiary,
      memberships,
      exParties ? externalParties?.beneficiary : null,
      parties.beneficiary,
      partyAddresses.beneficiary
    ),
    ...partyData(
      UserParty.issuingBank,
      memberships,
      parties.issuer,
      partyAddresses.issuer
    ),
    ...withExternalParty(
      UserParty.advisingBank,
      memberships,
      exParties ? externalParties?.advisingBank : null,
      parties.advisingBank,
      partyAddresses.advisingBank
    ),
    ...withExternalParty(
      UserParty.availableWithBank,
      memberships,
      exParties ? externalParties?.nominatedBank : null,
      parties.availableWithBank,
      partyAddresses.availableWithBank,
      additionalArgs?.template && parties.availableWithBank === null
        ? true
        : parties.availableWithAnyBank
    ),
    ...withExternalParty(
      UserParty.confirmingBank,
      memberships,
      exParties ? externalParties?.confirmingBank : null,
      parties.confirmingBank,
      partyAddresses.confirmingBank
    ),
    ...(additionalArgs?.prevConfirmingBank &&
      partyData(
        UserParty.prevConfirmingBank,
        memberships,
        additionalArgs?.prevConfirmingBank
      )),
    [Banks.waiver]:
      additionalArgs?.waiver ??
      // @ts-ignore
      (additionalArgs?.template && props?.isFlexibleWorkflow),
    [Banks.confirmation]: props.confirmation,
    [Banks.nominatedBankCriteria]: nominatedBankCriteria,
    ...creditsToForm(props.typeCredits),
    ...creditDetailsToForm(props.typeCredits, memberships),
    [Banks.typeCreditsCondition]: props.typeCreditsCondition ?? '',
    [KeyTerms.applicationDate]: props.applicationDate,
    [KeyTerms.applicationTimestamp]: props.applicationTimestamp,
    [KeyTerms.applicableRules]:
      props.applicableRules ?? ApplicableRules.EUCP_LATEST_VERSION,
    [KeyTerms.otherApplicableRules]: props.otherApplicableRules ?? '',
    [KeyTerms.formOfDc]: props.formOfDc,
    ...amountToForm(props.amount),
    ...toleranceToForm(props.tolerance),
    [KeyTerms.additionalAmountsCovered]: props.additionalAmountsCovered ?? '',
    [KeyTerms.expiryDate]: props.expiryDate ?? '',
    [KeyTerms.placePresentation]: props.placePresentation ?? '',
    [KeyTerms.issueDateAndTime]:
      additionalArgs?.issueDate && timezoneOfIssuance
        ? formatTimeStampWithTimezone(
            additionalArgs?.issueDate,
            timezoneOfIssuance,
            DateTimeFormat.ShortDateAndTime
          )
        : '',
    [KeyTerms.issuedTimeZone]: isTimezoneOffset(timezoneOfIssuance)
      ? 'GMT' + timezoneOfIssuance
      : getOffsetTimeZoneStringFromTimezone(
          timezoneOfIssuance,
          Optional.ofNullable(additionalArgs?.issueDate)
            .map(moment)
            .orElseCompute(moment)
        ),
    [ShipmentDetails.partialShipment]: props.partialShipment ?? '',
    [ShipmentDetails.transShipment]: props.transShipment ?? '',
    [ShipmentDetails.shipment]: !!props.shipmentPeriod
      ? ShipmentTime.SHIPMENT_PERIOD
      : !!props.lastShipmentDate
      ? ShipmentTime.LATEST_DATE_OF_SHIPMENT
      : '',
    [ShipmentDetails.lastShipmentDate]: props.lastShipmentDate ?? '',
    [ShipmentDetails.shipmentPeriod]: props.shipmentPeriod ?? '',
    [ShipmentDetails.periodPresentation]: props.periodPresentation ?? '',
    [ShipmentDetails.typeOfPresentation]: props.typeOfPresentation ?? '',
    [ShipmentDetails.goods]: props.goods ?? '',
    [ShipmentDetails.placeOfTakingInCharge]: props.placeOfTakingInCharge ?? '',
    [ShipmentDetails.portLoading]: props.portLoading ?? '',
    [ShipmentDetails.portDischarge]: props.portDischarge ?? '',
    [ShipmentDetails.placeOfFinalDestination]:
      props.placeOfFinalDestination ?? '',
    ...documentsToForm(props.documentsRequired),
    ...otherDocumentsToForm(props.otherDocumentsRequired),
    [DocumentDetails.detailsCharges]: props.detailsCharges ?? '',
    [DocumentDetails.additionalConditions]: props.additionalConditions ?? '',
    ...(exParties
      ? markedAsIssuedDetails(props, parties, draftAction)
      : issuerDetailsToForm(props, parties, draftAction)),
    ...confirmerDetailsForm(props, parties, draftAction),
    ...nominaterDetailsForm(props, parties, draftAction),
    ...adviserDetailsForm(props, parties, draftAction),
    [ReasonReturn.returnReason]: draftAction?.args?.comment ?? '',
    [SupportDocuments.attachments]: props.attachments ?? [],
    // Additional data to ease payload conversion.
    membershipSnapshot
  };
};

export const initialiseToForm = (
  current: Membership,
  templatedata?: any
): DocumentCreditForm => {
  const isLegacyTemplate =
    typeof templatedata === 'object' && 'parties' in templatedata;

  return {
    ...(isLegacyTemplate
      ? stateToForm(templatedata as StateProperties, undefined, {
          template: true
        })
      : templatedata),
    ...(isLegacyTemplate &&
      templateTransportDocumentsToForm(templatedata.documentsRequired)),
    ...partyData(
      UserParty.applicant,
      [current],
      current.party,
      templatedata?.[getAlPartyFieldsKey().applicant.address],
      !!templatedata ? false : undefined
    ),
    [Banks.nominatedBankCriteria]:
      templatedata?.[Banks.nominatedBankCriteria] ??
      `Any bank on ${process.env.PRODUCT_NAME}`,
    [KeyTerms.applicationDate]: formatDateTime(
      undefined,
      DateTimeFormat.ShortDate
    ),
    [KeyTerms.applicationTimestamp]: '',
    [KeyTerms.applicableRules]:
      templatedata?.[KeyTerms.applicableRules] ??
      ApplicableRules.EUCP_LATEST_VERSION,
    [KeyTerms.formOfDc]:
      templatedata?.[KeyTerms.formOfDc] ?? FormOfDc.IRREVOCABLE,
    [ShipmentDetails.typeOfPresentation]:
      templatedata?.[ShipmentDetails.typeOfPresentation] ?? 'shipment'
  };
};

import { get } from 'lodash';

import { TYPE_CREDIT } from '../components/LcForm/sections/AvailableBySection/constants';
import { DOCUMENT_TYPE } from '../constant/DocumentType';
import i18n from '../i18n';
import { dateTimeToDateString } from '../wrappers/datefns';

export function initForm() {
  let formSchema = {
    issuedLCRef: null,
    advisedLCRef: null,
    confirmedLCRef: null,
    applicationDate: dateTimeToDateString(new Date()),
    formOfDc: null,
    applicableRules: null,
    expiryDate: null,
    placePresentation: null,
    periodPresentation: null,
    typeOfPresentation: 'shipment',
    issuerClause: null,
    amount: null,
    additionalAmountsCovered: null,
    tolerance: [0, 0],
    typeCredit: null,
    typeCredits: null,
    typeCreditsCondition: null,
    draftsAt: null,
    deferredPaymentDetails: null,
    placeOfFinalDestination: null,
    placeOfTakingInCharge: null,
    shipmentPeriod: null,
    partialShipment: null,
    transShipment: null,
    incoterms: null,
    portLoading: null,
    portDischarge: null,
    lastShipmentDate: null,
    goods: null,
    instructionsToPayingBank: null,
    otherDocumentsRequired: [],
    documentsRequired: [],
    additionalConditions: i18n.t(
      'common.LcForm.text.additionalConditionsContent',
      { productName: process.env.PRODUCT_NAME }
    ),
    detailsCharges: i18n.t('common.LcForm.text.detailsChargesContent'),
    confirmation: null,
    attachments: [],
    parties: {
      applicant: null,
      beneficiary: null,
      issuer: null,
      advisingBank: null,
      drawee: null,
      availableWithBank: null
    },
    partyAddresses: {
      applicant: null,
      beneficiary: null,
      issuer: null,
      advisingBank: null,
      drawee: null,
      availableWithBank: null
    }
  };

  return formSchema;
}

export function toForm(data) {
  const membershipMetadataSnapshotMap = new Map(
    data.membershipSnapshot?.memberships?.map(it => [
      it.party,
      it.membershipMetadata
    ])
  );

  const filterDocuments = documentObjects => {
    if (!documentObjects) {
      return [];
    }
    const docListWithoutTransportDoc = documentObjects.filter(
      documentObject =>
        !!documentObject.documentType &&
        ![
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO,
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS,
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER
        ].includes(documentObject.documentType)
    );

    const transportDoc = documentObjects.find(
      documentObject =>
        !!documentObject.documentType &&
        [
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO,
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS,
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER
        ].includes(documentObject.documentType)
    );

    if (transportDoc) {
      return [
        ...docListWithoutTransportDoc,
        {
          ...transportDoc,
          transportDocumentType: transportDoc.documentType,
          documentType: DOCUMENT_TYPE.TRANSPORT_DOCUMENT
        }
      ];
    } else {
      return docListWithoutTransportDoc;
    }
  };

  const shipment = data.shipmentPeriod
    ? 'SHIPMENT_PERIOD'
    : data.lastShipmentDate
    ? 'LATEST_DATE_OF_SHIPMENT'
    : null;

  // if flag availableWithAnyBank is true, set availableWithBank to null which represents value of "Any bank"
  // otherwise if parties.availableWithBank is a falsy value, set availableWithBank to undefined which represents empty
  const availableWithAnyBank = get(data, 'parties.availableWithAnyBank');
  const availableWithBank = availableWithAnyBank
    ? null
    : get(data, 'parties.availableWithBank') || undefined;

  const constructTypeCredits = () => {
    return data.typeCredits?.map(item => {
      if (
        [TYPE_CREDIT.ACCEPTANCE, TYPE_CREDIT.NEGOTIABLE_CREDIT].includes(
          item.typeCredit
        )
      ) {
        const snapshotData =
          membershipMetadataSnapshotMap?.get(
            item.availableCreditsProps.drawee
          ) ?? {};
        return {
          typeCredit: item.typeCredit,
          availableCreditsProps: {
            ...item.availableCreditsProps,
            draweeSWIFTBIC: snapshotData.aliases?.SWIFT_BIC,
            draweeLegalName: snapshotData.aliases?.LEGAL_NAME
          }
        };
      }
      return item;
    });
  };

  let formdata = {
    issuedLCRef: data.issuedLCRef,
    advisedLCRef: data.advisedLCRef,
    confirmedLCRef: data.confirmedLCRef,
    availableWithLCRef: data.availableWithLCRef,
    applicationDate: data.applicationDate,
    formOfDc: data.formOfDc,
    applicableRules: data.applicableRules,
    otherApplicableRules: data.otherApplicableRules,
    expiryDate: data.expiryDate,
    placePresentation: data.placePresentation,
    periodPresentation: data.periodPresentation,
    typeOfPresentation: data.typeOfPresentation,
    issueDate: data.issueDate || null,
    issuerClause: data.issuerClause,
    amount: data.amount,
    additionalAmountsCovered: data.additionalAmountsCovered,
    tolerance: [
      data.tolerance?.[0]?.toFixed(2),
      data.tolerance?.[1]?.toFixed(2)
    ],
    typeCredit: data.typeCredit,
    typeCredits: Array.isArray(data.typeCredits)
      ? constructTypeCredits()
      : null,
    typeCreditsCondition: data.typeCreditsCondition,
    deferredPaymentDetails: data.deferredPaymentDetails,
    draftsAt: data.draftsAt,
    placeOfFinalDestination: data.placeOfFinalDestination,
    placeOfTakingInCharge: data.placeOfTakingInCharge,
    shipmentPeriod: data.shipmentPeriod,
    lastShipmentDate: data.lastShipmentDate,
    shipment,
    partialShipment: data.partialShipment,
    transShipment: data.transShipment,
    incoterms: data.incoterms,
    portLoading: data.portLoading,
    portDischarge: data.portDischarge,
    goods: data.goods,
    instructionsToPayingBank: data.instructionsToPayingBank,
    documentsRequired: filterDocuments(data.documentsRequired),
    otherDocumentsRequired: filterDocuments(data.otherDocumentsRequired),
    additionalConditions: data.additionalConditions,
    detailsCharges: data.detailsCharges,
    confirmation: data.confirmation,
    attachments: data.attachments,
    totalAmountDrawn: data.totalAmountDrawn,
    parties: {
      applicant: get(data, 'parties.applicant'),
      beneficiary: get(data, 'parties.beneficiary'),
      issuer: get(data, 'parties.issuer'),
      advisingBank: get(data, 'parties.advisingBank'),
      confirmingBank: get(data, 'parties.confirmingBank'),
      availableWithBank,
      drawee: get(data, 'parties.drawee'),
      requestedBy: get(data, 'parties.requestedBy'),
      counterparty: get(data, 'parties.counterparty')
    },
    partyAddresses: {
      applicant: get(data, 'partyAddresses.applicant'),
      beneficiary: get(data, 'partyAddresses.beneficiary'),
      issuer: get(data, 'partyAddresses.issuer'),
      advisingBank: get(data, 'partyAddresses.advisingBank'),
      confirmingBank: get(data, 'partyAddresses.confirmingBank'),
      availableWithBank: get(data, 'partyAddresses.availableWithBank'),
      drawee: get(data, 'partyAddresses.drawee')
    },
    applicantIdentifierType: membershipMetadataSnapshotMap.get(
      data?.parties?.applicant
    )?.otherIdentifierType,
    applicantLEI: membershipMetadataSnapshotMap.get(data?.parties?.applicant)
      ?.aliases?.LEI,
    applicantSWIFTBEI: membershipMetadataSnapshotMap.get(
      data?.parties?.applicant
    )?.aliases?.SWIFT_BEI,
    applicantLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.applicant
    )?.legalName,
    beneficiaryIdentifierType: membershipMetadataSnapshotMap.get(
      data?.parties?.beneficiary
    )?.otherIdentifierType,
    beneficiaryLEI: membershipMetadataSnapshotMap.get(
      data?.parties?.beneficiary
    )?.aliases?.LEI,
    beneficiarySWIFTBEI: membershipMetadataSnapshotMap.get(
      data?.parties?.beneficiary
    )?.aliases?.SWIFT_BEI,
    beneficiaryLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.beneficiary
    )?.legalName,
    issuingBankSWIFTBIC: membershipMetadataSnapshotMap.get(
      data?.parties?.issuer
    )?.aliases?.SWIFT_BIC,
    issuingBankLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.issuer
    )?.legalName,
    advisingBankSWIFTBIC: membershipMetadataSnapshotMap.get(
      data?.parties?.advisingBank
    )?.aliases?.SWIFT_BIC,
    advisingBankLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.advisingBank
    )?.legalName,
    confirmingBankSWIFTBIC: membershipMetadataSnapshotMap.get(
      data?.parties?.confirmingBank
    )?.aliases?.SWIFT_BIC,
    confirmingBankLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.confirmingBank
    )?.legalName,
    availableWithBankSWIFTBIC: membershipMetadataSnapshotMap.get(
      data?.parties?.availableWithBank
    )?.aliases?.SWIFT_BIC,
    availableWithBankLegalName: membershipMetadataSnapshotMap.get(
      data?.parties?.availableWithBank
    )?.legalName,
    draweeSWIFTBIC: membershipMetadataSnapshotMap.get(data?.parties?.drawee)
      ?.aliases?.SWIFT_BIC,
    draweeLegalName: membershipMetadataSnapshotMap.get(data?.parties?.drawee)
      ?.legalName,
    membershipMetadataSnapshotMap,
    membershipSnapshotTimestamp: data.membershipSnapshot?.snapshotTimestamp,
    timezoneId: data.timezoneId
  };

  return formdata;
}

export function fromForm(data) {
  const filterDocuments = documentObjects => {
    if (!documentObjects) {
      return [];
    }
    const docListWithoutTransportDoc = documentObjects.filter(
      documentObject =>
        !!documentObject.documentType &&
        documentObject.documentType !== DOCUMENT_TYPE.TRANSPORT_DOCUMENT
    );

    const transportDoc = documentObjects.find(
      documentObject =>
        documentObject.documentType === DOCUMENT_TYPE.TRANSPORT_DOCUMENT
    );

    if (transportDoc) {
      return [
        ...docListWithoutTransportDoc,
        {
          documentType: transportDoc.transportDocumentType,
          subtype: transportDoc.subtype,
          description: transportDoc.description
        }
      ];
    } else {
      return docListWithoutTransportDoc;
    }
  };
  const availableWithBank = get(data, 'parties.availableWithBank');
  const availableWithAnyBank = availableWithBank === null;

  let convertedData = {
    issuedLCRef: data.issuedLCRef,
    advisedLCRef: data.advisedLCRef,
    confirmedLCRef: data.confirmedLCRef,
    availableWithLCRef: data.availableWithLCRef,
    applicationDate: data.applicationDate,
    formOfDc: 'IRREVOCABLE',
    applicableRules: data.applicableRules,
    otherApplicableRules:
      data.applicableRules == 'OTHER'
        ? get(data, 'otherApplicableRules', null)
        : undefined,
    expiryDate: data.expiryDate,
    placePresentation: data.placePresentation,
    periodPresentation: data.periodPresentation,
    typeOfPresentation: data.typeOfPresentation,
    issuerClause: data.issuerClause,
    amount:
      data.amount && parseInt(data.amount.split(' ')[0]) > 0
        ? data.amount
        : null,
    additionalAmountsCovered: data.additionalAmountsCovered,
    tolerance: [
      parseFloat(data.tolerance?.[0] ?? '0.00'),
      parseFloat(data.tolerance?.[1] ?? '0.00')
    ],
    placeOfFinalDestination: data.placeOfFinalDestination,
    placeOfTakingInCharge: data.placeOfTakingInCharge,
    shipmentPeriod: data.shipmentPeriod,
    typeCredit: data.typeCredit,
    typeCredits: data.typeCredit ? undefined : data.typeCredits,
    typeCreditsCondition: data.typeCreditsCondition,
    draftsAt: get(data, 'draftsAt', null),
    deferredPaymentDetails: data.deferredPaymentDetails,
    partialShipment: data.partialShipment,
    transShipment: data.transShipment,
    incoterms: data.incoterms,
    portLoading: data.portLoading,
    portDischarge: data.portDischarge,
    lastShipmentDate: data.lastShipmentDate,
    goods: data.goods,
    instructionsToPayingBank: data.instructionsToPayingBank,
    documentsRequired: filterDocuments(data.documentsRequired),
    otherDocumentsRequired: data.otherDocumentsRequired,
    additionalConditions: data.additionalConditions,
    detailsCharges: data.detailsCharges,
    confirmation: data.confirmation,
    attachments: data.attachments || [],
    parties: {
      applicant: get(data, 'parties.applicant'),
      beneficiary: get(data, 'parties.beneficiary'),
      issuer: get(data, 'parties.issuer'),
      advisingBank: get(data, 'parties.advisingBank'),
      confirmingBank: get(data, 'parties.confirmingBank'),
      availableWithBank,
      availableWithAnyBank,
      drawee: get(data, 'parties.drawee'),
      requestedBy: get(data, 'parties.requestedBy'),
      counterparty: get(data, 'parties.counterparty')
    },
    partyAddresses: {
      applicant: get(data, 'partyAddresses.applicant'),
      beneficiary: get(data, 'partyAddresses.beneficiary'),
      issuer: get(data, 'partyAddresses.issuer'),
      advisingBank: get(data, 'partyAddresses.advisingBank'),
      confirmingBank: get(data, 'partyAddresses.confirmingBank'),
      availableWithBank: get(data, 'partyAddresses.availableWithBank'),
      drawee: get(data, 'partyAddresses.drawee')
    }
  };

  if (data.membershipSnapshotTimestamp) {
    convertedData.membershipSnapshot = {
      snapshotTimestamp: data.membershipSnapshotTimestamp
    };
  }

  return convertedData;
}

export const sections = {
  'parties.applicant': 'corporates',
  'partyAddresses.applicant': 'corporates',
  'parties.beneficiary': 'corporates',
  'partyAddresses.beneficiary': 'corporates',

  'parties.issuer': 'banks',
  'partyAddresses.issuer': 'banks',
  issuedLCRef: 'banks',
  issuerClause: 'banks',
  'parties.advisingBank': 'banks',
  'partyAddresses.advisingBank': 'banks',
  advisedLCRef: 'banks',
  confirmation: 'banks',
  'parties.confirmingBank': 'banks',
  'partyAddresses.confirmingBank': 'banks',
  confirmedLCRef: 'banks',
  typeCredit: 'banks',
  draftsAt: 'banks',
  'parties.drawee': 'banks',
  'partyAddresses.draweeAddress': 'banks',
  'parties.availableWithBank': 'banks',
  'partyAddresses.availableWithBank': 'banks',

  applicationDate: 'keyTerms',
  formOfDocumentaryCredit: 'keyTerms',
  applicableRules: 'keyTerms',
  amount: 'keyTerms',
  tolerance: 'keyTerms',
  additionalAmountsCovered: 'keyTerms',
  expiryDate: 'keyTerms',
  issueDate: 'keyTerms',
  placePresentation: 'keyTerms',

  partialShipment: 'shippingDetails',
  transShipment: 'shippingDetails',
  incoterms: 'shippingDetails',
  lastShipmentDate: 'shippingDetails',
  periodPresentation: 'shippingDetails',
  typeOfPresentation: 'shippingDetails',
  placeOfTakingInCharge: 'shippingDetails',
  portLoading: 'shippingDetails',
  portDischarge: 'shippingDetails',
  placeOfFinalDestination: 'shippingDetails',
  goods: 'shippingDetails',

  invoiceDescription: 'documentDetails',
  transportDoc: 'documentDetails',
  transportDocumentDescription: 'documentDetails',
  certificateOfOriginDescription: 'documentDetails',
  packingListDescription: 'documentDetails',
  otherDocs0Description: 'documentDetails',
  otherDocs1Description: 'documentDetails',
  detailsCharges: 'documentDetails',
  additionalConditions: 'documentDetails'
};

export const DC_FORM_FIELD_SET = {
  CORPORATES: 'CORPORATES',
  BANKS: 'BANKS',
  KEY_TERMS: 'KEY_TERMS',
  SHIPMENT_DETAILS: 'SHIPMENT_DETAILS',
  DC_DETAILS: 'DC_DETAILS',
  DC_REFERENCE: 'DC_REFERENCE',
  ATTACHMENTS: 'ATTACHMENTS'
};

export const DC_FORM_FIELD_SET_LIST = [
  DC_FORM_FIELD_SET.CORPORATES,
  DC_FORM_FIELD_SET.BANKS,
  DC_FORM_FIELD_SET.KEY_TERMS,
  DC_FORM_FIELD_SET.SHIPMENT_DETAILS,
  DC_FORM_FIELD_SET.DC_DETAILS,
  DC_FORM_FIELD_SET.DC_REFERENCE,
  DC_FORM_FIELD_SET.ATTACHMENTS
];

export const DC_FORM_FIELD_LIST = {
  [DC_FORM_FIELD_SET.CORPORATES]: [
    'parties.applicant',
    'partyAddresses.applicant',
    'parties.beneficiary',
    'partyAddresses.beneficiary'
  ],
  [DC_FORM_FIELD_SET.BANKS]: [
    'parties.issuer',
    'partyAddresses.issuer',
    'parties.advisingBank',
    'partyAddresses.advisingBank',
    'confirmation',
    'parties.confirmingBank',
    'partyAddresses.confirmingBank',
    'typeCredit',
    'deferredPaymentDetails',
    'draftsAt',
    'parties.drawee',
    'partyAddresses.drawee',
    'parties.availableWithBank',
    'partyAddresses.availableWithBank',
    'typeCreditsCondition'
  ],
  [DC_FORM_FIELD_SET.KEY_TERMS]: [
    'applicationDate',
    'formOfDocumentaryCredit',
    'applicableRules',
    'amount',
    'tolerance',
    'additionalAmountsCovered',
    'expiryDate',
    'issueDate',
    'placePresentation'
  ],
  [DC_FORM_FIELD_SET.SHIPMENT_DETAILS]: [
    'partialShipment',
    'transShipment',
    'shipment',
    'lastShipmentDate',
    'shipmentPeriod',
    'goods',
    'periodPresentation',
    'typeOfPresentation',
    'placeOfTakingInCharge',
    'portLoading',
    'portDischarge',
    'placeOfFinalDestination'
  ],
  [DC_FORM_FIELD_SET.DC_DETAILS]: [
    'detailsCharges',
    'additionalConditions',
    'issuerClause.content',
    'instructionsToPayingBank'
  ],
  [DC_FORM_FIELD_SET.DC_REFERENCE]: [
    'issuedLCRef',
    'advisedLCRef',
    'confirmedLCRef',
    'availableWithLCRef'
  ],
  [DC_FORM_FIELD_SET.ATTACHMENTS]: ['attachments']
};

export const DC_FORM_VALIDATION_ERROR = {
  REQUIRED: 'REQUIRED',
  DUPLICATED_OTHER_DOCUMENTS: 'DUPLICATED_OTHER_DOCUMENTS'
};

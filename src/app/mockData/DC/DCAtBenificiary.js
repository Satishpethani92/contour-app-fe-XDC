export const DC_AT_BENIFICIARY = {
  parties: {
    issuer:
      'CN=Asia59 Best Bank59, OU=Voltron test, O=Asia59 Best Bank59 Limited, L=Singapore, C=SG',
    beneficiary:
      'CN=Good59 Design, OU=Voltron test, O=Good59 Design Limited, L=Singapore, C=SG',
    applicant:
      'CN=Green Home Ltd59, OU=Voltron test, O=Green Home Ltd59, L=Singapore, C=SG',
    advisingBank: null,
    availableWithBank: null,
    confirmingBank: null,
    drawee: null,
    drawees: null,
    nominatedBanks: [],
    availableWithAnyBank: false
  },
  partyAddresses: {
    applicant: 'Green Home Ltd59',
    beneficiary: '',
    issuer: 'Asia59 Best Bank59',
    advisingBank: null,
    availableWithBank: null,
    confirmingBank: null,
    drawee: null,
    drawees: null
  },
  issuedLCRef: null,
  advisedLCRef: null,
  confirmedLCRef: null,
  availableWithLCRef: null,
  applicationDate: '2021-01-10',
  typeCredit: null,
  expiryDate: null,
  portLoading: null,
  portDischarge: null,
  placePresentation: null,
  lastShipmentDate: null,
  periodPresentation: null,
  goods: null,
  documentsRequired: [
    {
      documentType: 'INVOICE',
      description: null,
      subtype: null
    }
  ],
  otherDocumentsRequired: [],
  amount: null,
  tolerance: [0, 0],
  partialShipment: null,
  transShipment: null,
  confirmation: null,
  additionalConditions:
    'Presentation to be made through Contour application under eUCP latest version',
  formOfDc: 'IRREVOCABLE',
  applicableRules: 'EUCP_LATEST_VERSION',
  detailsCharges:
    'All charges outside country of issue for account of beneficiary / exporter',
  attachments: [],
  typeOfPresentation: 'shipment',
  deferredPaymentDetails: null,
  instructionsToPayingBank: null,
  issuerClause: null,
  advisingBankClause: null,
  additionalAmountsCovered: null,
  placeOfTakingInCharge: null,
  placeOfFinalDestination: null,
  shipmentPeriod: null,
  draftsAt: null,
  membershipSnapshot: {
    snapshotTimestamp: 1610294320282,
    memberships: [
      {
        clientId: 269703717,
        party:
          'CN=Asia59 Best Bank59, OU=Voltron test, O=Asia59 Best Bank59 Limited, L=Singapore, C=SG',
        membershipMetadata: {
          role: 'BANK',
          displayName: 'Asia59 Best Bank59',
          address: 'Asia59 Best Bank59',
          enableGuarantee: false,
          enableLC: true,
          aliases: {
            LEGAL_NAME: 'Asia59 Best Bank59',
            SWIFT_BIC: ''
          },
          legalName: 'Asia59 Best Bank59',
          otherIdentifierType: 'SWIFT_BIC',
          isBank: true
        },
        validFrom: 1610102270889,
        validTo: null
      },
      {
        clientId: 826384042,
        party:
          'CN=Good59 Design, OU=Voltron test, O=Good59 Design Limited, L=Singapore, C=SG',
        membershipMetadata: {
          role: 'CORP',
          displayName: 'Good59 Design',
          address: '',
          enableGuarantee: false,
          enableLC: true,
          aliases: {
            LEGAL_NAME: 'Good59 Design',
            SWIFT_BEI: ''
          },
          legalName: 'Good59 Design',
          otherIdentifierType: 'SWIFT_BEI',
          isBank: false
        },
        validFrom: 1610103660939,
        validTo: null
      },
      {
        clientId: 613897571,
        party:
          'CN=Green Home Ltd59, OU=Voltron test, O=Green Home Ltd59, L=Singapore, C=SG',
        membershipMetadata: {
          role: 'CORP',
          displayName: 'Green Home Ltd59',
          address: 'Green Home Ltd59',
          enableGuarantee: false,
          enableLC: true,
          aliases: {
            LEGAL_NAME: 'Green Home Ltd59',
            SWIFT_BEI: 'GREEN HOME LTD59'
          },
          legalName: 'Green Home Ltd59',
          otherIdentifierType: 'SWIFT_BEI',
          isBank: false
        },
        validFrom: 1610103639559,
        validTo: null
      }
    ]
  },
  timezoneId: null,
  typeCredits: null,
  typeCreditsCondition: null
};

export const MOCK_USER_ROLE_LIST = [
  {
    id: 'sample-maker-id',
    name: 'maker',
    ldapGroup: 'makers',
    businessAccess: ['CREATE', 'READ'],
    productAccess: ['DC_IMPORT', 'DC_EXPORT', 'GUARANTEE']
  },
  {
    id: 'sample-checker-id',
    name: 'checker',
    ldapGroup: 'checkers',
    businessAccess: ['READ', 'CHECK'],
    productAccess: ['DC_IMPORT', 'DC_EXPORT', 'GUARANTEE']
  },
  {
    id: 'sample-approver-id',
    name: 'approver',
    ldapGroup: 'approvers',
    businessAccess: ['READ', 'APPROVE'],
    productAccess: ['DC_IMPORT', 'DC_EXPORT', 'GUARANTEE']
  },
  {
    id: 'sample-all-id',
    name: 'admin',
    ldapGroup: 'admins',
    businessAccess: ['CREATE', 'READ', 'CHECK', 'APPROVE'],
    productAccess: ['DC_IMPORT', 'DC_EXPORT', 'GUARANTEE']
  },
  {
    id: 'admin-with-client-auth',
    clientAuthzEditing: true
  },
  {
    id: 'admin-without-client-auth',
    clientAuthzEditing: false
  }
];

export const MOCK_IDENTITY = {
  APPLICANT: {
    clientId: 1,
    party: 'CN=Applicant, O=Applicant, L=Hong Kong, C=HK',
    membershipMetadata: {
      role: 'CORP',
      displayName: 'Applicant Ltd.',
      address: 'Applicant address',
      enableGuarantee: true,
      enableLC: true,
      aliases: { LEGAL_NAME: 'Applicant Limited', SWIFT_BEI: 'APPBEI' },
      legalName: 'Applicant Limited',
      otherIdentifierType: 'SWIFT_BEI',
      isBank: false
    },
    validFrom: 1602495422301,
    validTo: null
  },
  BENEFICIARY: {
    clientId: 2,
    party: 'OU=Corporate, O=Beneficiary, L=Taipei, C=TW',
    membershipMetadata: {
      role: 'CORP',
      displayName: 'Beneficiary Ltd.',
      address: 'Beneficiary address',
      enableGuarantee: true,
      enableLC: true,
      aliases: { LEGAL_NAME: 'Beneficiary Company Limited', SWIFT_BEI: '' },
      legalName: 'Beneficiary Company Limited',
      otherIdentifierType: 'SWIFT_BEI',
      isBank: false
    },
    validFrom: 1602495403740,
    validTo: null
  },
  ISSUING_BANK: {
    clientId: 3,
    party: 'OU=BANK, O=Issuing Bank, L=Singapore, C=SG',
    membershipMetadata: {
      role: 'BANK',
      displayName: 'Issuing Bank Ltd.',
      address: 'Issuing Bank address',
      enableGuarantee: true,
      enableLC: true,
      aliases: { LEGAL_NAME: 'Issuing Bank Limited', SWIFT_BIC: 'ISSBIC' },
      legalName: 'Issuing Bank Limited',
      otherIdentifierType: 'SWIFT_BIC',
      isBank: true
    },
    validFrom: 1602495414610,
    validTo: null
  },
  ADVISING_BANK: {
    clientId: 4,
    party: 'OU=BANK, O=Advising Bank, L=New Delhi, C=IN',
    membershipMetadata: {
      role: 'BANK',
      displayName: 'Advising Bank Ltd.',
      address: 'Advising Bank address',
      enableGuarantee: true,
      enableLC: true,
      aliases: { LEGAL_NAME: 'Advising Bank Limited', SWIFT_BIC: '' },
      legalName: 'Advising Bank Limited',
      otherIdentifierType: 'SWIFT_BIC',
      isBank: true
    },
    validFrom: 1602495436664,
    validTo: null
  }
};

export const MOCK_IDENTITY_LIST = [
  MOCK_IDENTITY.APPLICANT,
  MOCK_IDENTITY.BENEFICIARY,
  MOCK_IDENTITY.ISSUING_BANK,
  MOCK_IDENTITY.ADVISING_BANK
];

export const MOCK_BANK_LIST = [
  MOCK_IDENTITY.ISSUING_BANK,
  MOCK_IDENTITY.ADVISING_BANK
];

export const MOCK_CORP_LIST = [
  MOCK_IDENTITY.APPLICANT,
  MOCK_IDENTITY.BENEFICIARY
];

export const MOCK_CORDA_VERSIONS = [
  {
    x500name: 'CN=Applicant, O=Applicant, L=Hong Kong, C=HK',
    cordappVersion: '8.0.0'
  },
  {
    x500name: 'OU=Corporate, O=Beneficiary, L=Taipei, C=TW',
    cordappVersion: '8.0.0'
  },
  {
    x500name: 'OU=BANK, O=Issuing Bank, L=Singapore, C=SG',
    cordappVersion: '8.0.0'
  },
  {
    x500name: 'OU=BANK, O=Advising Bank, L=New Delhi, C=IN',
    cordappVersion: '8.0.0'
  }
];

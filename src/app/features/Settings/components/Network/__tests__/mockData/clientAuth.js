import { cloneDeep } from 'lodash';

const SAMPLE_CLIENT_AUTH = {
  clientId: 1,
  membership: {
    member: 'OU=Corporate, O=Comprehensive Fabric, L=Tokyo, C=JP',
    bno: 'O=C8c2a7237-8d31-4a82-91de-859454460907, L=London, C=GB',
    clientId: 996629919,
    membershipMetadata: {
      role: 'CORP',
      displayName: 'Comprehensive Fabric',
      address: 'Comprehensive Fabric address',
      enableGuarantee: false,
      enableLC: true,
      aliases: { LEGAL_NAME: 'Comprehensive Fabric', SWIFT_BEI: '' },
      legalName: 'Comprehensive Fabric',
      otherIdentifierType: 'SWIFT_BEI',
      isBank: false
    },
    issued: 1602495021406,
    modified: 1602495422301,
    status: 'ACTIVE',
    linearId: { externalId: null, id: 'c1aae3a9-defc-4515-a6b5-ca84f3aba2cd' },
    participants: [
      'O=C8c2a7237-8d31-4a82-91de-859454460907, L=London, C=GB',
      'OU=Corporate, O=Comprehensive Fabric, L=Tokyo, C=JP'
    ],
    isActive: true,
    isPending: false,
    isRevoked: false
  },
  authorized: false,
  status: {
    createdBy: 'maker-admin-scopedId',
    checkedBy: 'approver-admin-scopedId',
    prevObjId: '765d1fd2-1725-47eb-bb14-b2fa6d45c492',
    creationTime: 1602725353725,
    checkedAt: 1602725782815,
    action: 'EDITED',
    checkResult: false,
    active: false
  }
};

export const mockClientAuth = (
  authorized,
  checkResult = true,
  createdBy = null,
  checkedBy = null
) => {
  const res = cloneDeep(SAMPLE_CLIENT_AUTH);
  res.authorized = authorized;
  res.status.checkResult = checkResult;
  res.status.createdBy = createdBy;
  res.status.checkedBy = null;
  return res;
};

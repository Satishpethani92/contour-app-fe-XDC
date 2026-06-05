import { UserPrivilege, UserParty, Values } from 'src/types';

export { UserPropertyKey as USER_PROPERTY_KEY } from 'src/types';

export const USER_TYPE = {
  applicant: 'applicant',
  beneficiary: 'beneficiary',
  issuer: 'issuer',
  adviser: 'adviser'
};

export const USER_ROLE = UserParty;
export type UserRoleType = Values<typeof USER_ROLE>;

export const USER_TYPE_ROLE_MAP = {
  [USER_TYPE.applicant]: [USER_ROLE.applicant],
  [USER_TYPE.beneficiary]: [USER_ROLE.beneficiary],
  [USER_TYPE.issuer]: [USER_ROLE.issuingBank],
  // DEVNOTE: ordering of advising parties.
  [USER_TYPE.adviser]: [
    USER_ROLE.confirmingBank,
    USER_ROLE.availableWithBank,
    USER_ROLE.advisingBank
  ]
};

// @description legacy references makes it order-sensitive if multiple roles exist. highest priority last
export const USER_TYPE_DP_ROLE = [
  USER_ROLE.presentingBank,
  USER_ROLE.confirmingBank,
  USER_ROLE.nominatedBank
];

export const USER_TYPE_AMENDMENT_ROLE = [
  USER_ROLE.prevConfirmingBank,
  USER_ROLE.confirmingBank,
  USER_ROLE.availableWithBank,
  USER_ROLE.advisingBank
];

export const DRAFT_ROLE = {
  maker: 'maker',
  checker: 'checker',
  approver: 'approver',
  no_one: 'no_one' // read only
};

export const USER_PRIVILEGE = UserPrivilege;

export const USER_SCOPE = {
  SAML: 'SAML',
  BUILTIN: 'BUILTIN',
  LDAP: 'LDAP'
};

export const USER_CONSTANT = {
  ACTION_EMAIL_ENABLED_DEFAULT: true,
  INFORMATION_EMAIL_ENABLED_DEFAULT: false
};

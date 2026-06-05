import { get } from 'lodash';
import { memoryAppStorage } from 'src/appv2/services/storage';
import { history } from 'src/router';
import { Product } from 'src/types';
import { USER_TYPE, USER_ROLE } from '../../appv2/constant/User';

import { $expose } from '../tools';
class UserService {
  constructor() {
    this.status = 'ACTIVE';
  }

  get currentRole() {
    return this.getCurrentRole();
  }
  set currentRole(role) {}

  get userRoles() {
    return this.getUserRoles();
  }
  set userRoles(roles) {}

  get userType() {
    return this.getUserType();
  }
  set userType(type) {}

  get identity() {
    return this.getIdentity();
  }
  set identity(identity) {}

  get username() {
    return this.getUsername();
  }
  set username(username) {}

  get scopedId() {
    return this.getScopedId();
  }
  set scopedId(scopeId) {}

  get maker() {
    return this.isMaker();
  }
  set maker(bool) {}

  get checker() {
    return this.isChecker();
  }
  set checker(bool) {}

  get approver() {
    return this.isApprover();
  }
  set approver(bool) {}

  get superAdmin() {
    return this.isSuperAdmin();
  }
  set superAdmin(bool) {}

  get admin() {
    return this.isAdmin();
  }
  set admin(bool) {}

  hasRole(role) {
    const roles = sessionStorage.getItem('userRole');
    return roles.includes(role);
  }

  hasEssDocsAccount() {
    return !!sessionStorage.getItem('essDocsUsername');
  }

  getMyRoleInDC(_data) {
    const identity = this.getIdentity();
    const parties = get(_data, 'props.parties', {});
    let myRoles = [];

    Object.keys(parties).forEach(roleName => {
      if (parties[roleName] === identity) {
        myRoles.push(roleName);
      }
    });

    return myRoles;
  }

  setCurrentRole(role) {
    sessionStorage.setItem('currentRole', role);
    return role;
  }

  clearCurrentRole() {
    sessionStorage.removeItem('currentRole');
  }

  getUserRoles() {
    return sessionStorage.getItem('userRole').split(',');
  }

  getCurrentRole() {
    return sessionStorage.getItem('currentRole');
  }

  getActionRoles() {
    let roles = [];

    if (this.isMaker()) {
      roles.push('common.label.maker');
    }
    if (this.isChecker()) {
      roles.push('common.label.checker');
    }
    if (this.isApprover()) {
      roles.push('common.label.approver');
    }

    return roles;
  }

  getIdentity() {
    return sessionStorage.getItem('identity');
  }

  getUsername() {
    return sessionStorage.getItem('userName');
  }

  getUserType() {
    return sessionStorage.getItem('userType');
  }

  getScopedId() {
    return memoryAppStorage.getItem('scopedId');
  }

  getPartyDisplayName() {
    return sessionStorage.getItem('partyDisplayName');
  }

  isBank() {
    return sessionStorage.getItem('isBank') === 'true';
  }

  isMaker() {
    return sessionStorage.getItem('maker') === 'true';
  }

  isChecker() {
    return sessionStorage.getItem('checker') === 'true';
  }

  isApprover() {
    return sessionStorage.getItem('approver') === 'true';
  }

  isAdmin() {
    return sessionStorage.getItem('admin') === 'true';
  }

  isSuperAdmin() {
    return sessionStorage.getItem('superAdmin') === 'true';
  }

  isMFAEnabled() {
    return sessionStorage.getItem('mfaStatus') === 'ENABLED';
  }

  isLoggedIn() {
    return !!localStorage.getItem('csrftoken');
  }

  canEditUser() {
    return (
      sessionStorage.getItem('userEditing') === 'true' ||
      sessionStorage.getItem('superAdmin') === 'true'
    );
  }

  canEditUserRole() {
    return (
      sessionStorage.getItem('roleEditing') === 'true' ||
      sessionStorage.getItem('superAdmin') === 'true'
    );
  }

  canEditClientAuth() {
    return (
      sessionStorage.getItem('clientAuthzEditing') === 'true' ||
      sessionStorage.getItem('superAdmin') === 'true'
    );
  }

  destory() {
    this.status = 'DESTORIED';
    const keys = [
      'identity',
      'userName',
      'userRole',
      'isBank',
      'maker',
      'checker',
      'approver',
      'userEditing',
      'superAdmin',
      'x500DisplayNameAttribute',
      'userType',
      'partyDisplayName'
    ];
    keys.forEach(key => {
      sessionStorage.removeItem(key);
    });
    localStorage.removeItem('csrftoken');
  }

  setUserRoleResponse(userRoleResponse) {
    const {
      membershipMetadata: { isBank, displayName },
      party
    } = userRoleResponse;
    let userRole = isBank ? 'issuingBank' : 'applicant';
    let userType = isBank ? 'issuer' : 'applicant';

    // Handles deep-linking
    const search = new URLSearchParams(history.location.search);
    if (search.has('type')) {
      const type = search.get('type');
      const exportBanks = [
        USER_ROLE.advisingBank,
        USER_ROLE.confirmingBank,
        USER_ROLE.nominatedBank,
        USER_ROLE.prevConfirmingBank,
        USER_ROLE.presentingBank,
        USER_ROLE.availableWithBank
      ];
      const importBanks = [USER_ROLE.issuingBank];

      if (isBank) {
        userRole = type === Product.DC_EXPORT ? exportBanks : importBanks;
        userType =
          type === Product.DC_EXPORT ? USER_TYPE.adviser : USER_TYPE.issuer;
      } else {
        userRole =
          type === Product.DC_EXPORT
            ? USER_ROLE.beneficiary
            : USER_ROLE.applicant;
        userType =
          type === Product.DC_EXPORT
            ? USER_TYPE.beneficiary
            : USER_TYPE.applicant;
      }
    }

    sessionStorage.setItem('userRole', userRole);
    sessionStorage.setItem('userType', userType);
    sessionStorage.setItem('identity', party);
    sessionStorage.setItem('partyDisplayName', displayName);
    sessionStorage.setItem('isBank', isBank);
  }
}

/** @deprecated use user module. */
const userService = new UserService();
$expose('userService', userService);

export { userService };

import { StatusConversion } from 'Convert';
import { get } from 'lodash';
import { EnumPipe } from 'Pipes';
import { $expose } from 'Tools';

import { USER_PROPERTY_KEY, USER_CONSTANT } from '../../appv2/constant/User';
import UserManagementUtils from '../utils/UserManagementUtils';

import { httpService } from './http';
import { Logger } from './log.service';
import { userService } from './user.service';
import { userRolePrivilege } from 'src/appv2/utils/api/userRole';
import {
  getAllCurrentIdentityUsers,
  getCurrentIdentityRolesWithDraft,
  getIdentityUserRole
} from 'src/appv2/services';

class UserManagementService {
  constructor() {
    this.userList = [];
    this.userRoleList = [];
  }

  assignMetaDataToRole = role => {
    const metadata = {};
    const prevObject = this.userRoleList.find(
      item => item.id === role.status.prevObjId
    );

    metadata.businessAccessArray = role.businessAccess.map(access =>
      EnumPipe.convert(access)
    );
    metadata.status = StatusConversion.getUserRoleStatusCode(role, prevObject);

    role.name = UserManagementUtils.formatAccountRoleName(role.name);
    role.metadata = metadata;
    return role;
  };

  getAllUserRoles = async () => {
    try {
      this.userRoleList = await getCurrentIdentityRolesWithDraft();
      this.userRoleList = this.userRoleList.map(this.assignMetaDataToRole);
      this.userRoleList.__time__ = Date.now();
      return this.userRoleList;
    } catch (e) {
      Logger.error(e);
      return Promise.reject(e);
    }
  };

  getUserRoleById = async id => {
    this.userRoleList =
      this.userRoleList.length > 0
        ? this.userRoleList
        : await getCurrentIdentityRolesWithDraft();
    let userRole = await getIdentityUserRole(id);

    return this.assignMetaDataToRole(userRole);
  };

  get isUserListInvalid() {
    if (!this.userList.__time__) {
      return true;
    }
    return Date.now() - this.userList.__time__ > 3 * 60 * 1000;
  }

  getAllUsers = async () => {
    let users = await getAllCurrentIdentityUsers();
    let userRoles = await this.getAllUserRoles();

    const userroleMap = new Map();
    userRoles.forEach(userrole => {
      userroleMap.set(userrole.id, userrole);
    });

    this.userList = users.map(user => {
      const userActiveRoleIds = user.activeRoleIds || [];
      user.roles = user.roles
        .map(roles => {
          return userroleMap.get(roles);
        })
        .filter(userrole => !!userrole);

      user.activeRoles = userActiveRoleIds
        .map(roles => {
          return userroleMap.get(roles);
        })
        .filter(userrole => !!userrole);

      const metadata = {};

      const userTypeSet = user.activeRoles
        .map(userRolePrivilege)
        .map(UserManagementUtils.getI18nKeyFromUserPrivilege)
        .reduce((acc, cur) => {
          acc.add(cur);
          return acc;
        }, new Set());

      metadata.rolesNames = Array.from(userTypeSet);
      metadata.status = StatusConversion.getUserManagementStatusCode(user);

      user.metadata = metadata;
      return {
        ...user,
        activeRoleIds: userActiveRoleIds
      };
    });

    this.userList.__time__ = Date.now();
    this.userList.getAllUserRoles = () => {
      return userRoles;
    };
    return this.userList;
  };

  getUserByScopedId = (scope, id) => {
    return httpService.getUserByScopeAndId(scope, id);
  };

  getBusinessAccessByRoleId = async id => {
    let userRoleList = this.userRoleList;

    if (this.userRoleList.length === 0) {
      userRoleList = await getCurrentIdentityRolesWithDraft();
    }

    const theRole = userRoleList.find(role => role.id === id);

    if (theRole) {
      return theRole.businessAccess;
    }

    return [];
  };

  getPropertiesByRoleIds = async (ids = []) => {
    let userRoleList = this.userRoleList;

    if (this.userRoleList.length === 0) {
      userRoleList = await getCurrentIdentityRolesWithDraft();
    }

    const distinctify = (arr1, arr2) => {
      return Array.from(new Set(arr1.concat(arr2)));
    };

    return userRoleList.reduce((property, role) => {
      if (ids.includes(role.id)) {
        return {
          active: property.active || role.active,
          authzMatrixEditing:
            property.authzMatrixEditing || role.authzMatrixEditing,
          builtin: property.builtin || role.builtin,
          businessAccess: distinctify(
            get(property, 'businessAccess', []),
            get(role, 'businessAccess', [])
          ),
          clientAuthzEditing:
            property.clientAuthzEditing || role.clientAuthzEditing,
          entsAccess: distinctify(
            get(property, 'entsAccess', []),
            get(role, 'entsAccess', [])
          ),
          fxrateEditing: property.fxrateEditing || role.fxrateEditing,
          productAccess: distinctify(
            get(property, 'productAccess', []),
            get(role, 'productAccess', [])
          ),
          reportAccess: distinctify(
            get(property, 'reportAccess', []),
            get(role, 'reportAccess', [])
          ),
          roleEditing: property.roleEditing || role.roleEditing,
          superAdmin: property.superAdmin || role.superAdmin,
          userEditing: property.userEditing || role.userEditing
        };
      }
      return property;
    }, {});
  };

  /**
   * check if the site has enabled LDAP
   * if so, it cannot create user or user role
   */
  isLdapEnabled() {
    return userService.getScopedId().indexOf('LDAP') > -1;
  }

  updateUserProperties(user, userProperties) {
    const isActionEmailEnabledProp = userProperties
      .slice()
      .reverse()
      .find(
        property =>
          property.propertyKey === USER_PROPERTY_KEY.ACTION_EMAIL_ENABLED
      );
    const isInformationEmailEnabledProp = userProperties
      .slice()
      .reverse()
      .find(
        property =>
          property.propertyKey === USER_PROPERTY_KEY.INFORMATION_EMAIL_ENABLED
      );
    return {
      ...user,
      properties: userProperties,
      actionEmailEnabled: isActionEmailEnabledProp
        ? JSON.parse(isActionEmailEnabledProp.propertyValue)
        : USER_CONSTANT.ACTION_EMAIL_ENABLED_DEFAULT,
      informationEmailEnabled: isInformationEmailEnabledProp
        ? JSON.parse(isInformationEmailEnabledProp.propertyValue)
        : USER_CONSTANT.INFORMATION_EMAIL_ENABLED_DEFAULT
    };
  }
}

const userManagementService = new UserManagementService();
$expose('userManagementService', userManagementService);
export { userManagementService };

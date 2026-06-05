import { set } from 'lodash';
import { userService, userManagementService, httpService } from 'Services';
import { $expose } from 'Tools';

import { MFA_STATUS } from '../constant/auth';
import i18n from '../i18n';

class LoginService {
  login = async (username, password) => {
    if (username && password) {
      const responseLogin = httpService.login(username, password);
      const mfaStatus = userService.isMFAEnabled()
        ? MFA_STATUS.ENABLED
        : responseLogin.mfaStatus;
      sessionStorage.setItem('mfaStatus', mfaStatus);
      return responseLogin;
    }
    return false;
  };

  afterLogin = async username => {
    sessionStorage.setItem('userName', username);
    const userRoleResponse = await httpService.getRole();

    if (!userRoleResponse || !userRoleResponse.membershipMetadata) {
      httpService.clear();
      throw new Error(
        'The user has not been registered, please contact your administrator'
      );
    } else {
      userService.setUserRoleResponse(userRoleResponse);

      document.title = `${i18n.t('common.label.contour', {
        productName: process.env.PRODUCT_NAME
      })} | ${userRoleResponse.membershipMetadata.displayName}`;

      const userRoles = await userManagementService.getAllUserRoles();
      const current = await httpService.getUserInfo();
      const roleSuperAdmin = current.activeRoleIds.filter(el =>
        userRoles.find(userRole => userRole.id == el && userRole.isSuperAdmin)
      );
      const roleAdmin = current.activeRoleIds.filter(el =>
        userRoles.find(
          userRole =>
            userRole.id == el &&
            userRole.userEditing &&
            userRole.userEditing &&
            !userRole.isSuperAdmin
        )
      );
      const properties = await userManagementService.getPropertiesByRoleIds(
        current.activeRoleIds
      );
      const userProperties = new Map(
        current.properties.map(it => [it.propertyKey, it.propertyValue])
      );

      const businessAccess = await current.activeRoleIds.reduce(
        async (accessPromise, roleId) => {
          let businessAccessById =
            await userManagementService.getBusinessAccessByRoleId(roleId);
          let accesses = await accessPromise;
          let accessSet = new Set(accesses.concat(businessAccessById));

          return Array.from(accessSet);
        },
        Promise.resolve([])
      );

      set(current, 'maker', businessAccess.includes('CREATE'));
      set(current, 'checker', businessAccess.includes('CHECK'));
      set(current, 'approver', businessAccess.includes('APPROVE'));
      set(current, 'userEditing', properties.userEditing);
      set(current, 'roleEditing', properties.roleEditing);
      set(current, 'clientAuthzEditing', properties.clientAuthzEditing);
      set(current, 'superAdmin', roleSuperAdmin.length > 0);
      set(current, 'admin', roleAdmin.length > 0);

      if (current) {
        sessionStorage.setItem('maker', current.maker);
        sessionStorage.setItem('checker', current.checker);
        sessionStorage.setItem('approver', current.approver);
        sessionStorage.setItem('admin', current.admin);
        sessionStorage.setItem('superAdmin', current.superAdmin);
        sessionStorage.setItem('userEditing', current.userEditing);
        sessionStorage.setItem('roleEditing', current.roleEditing);
        sessionStorage.setItem(
          'clientAuthzEditing',
          current.clientAuthzEditing
        );
        sessionStorage.setItem('scopedId', current.scopedId);
        if (userProperties.get('ESSDOCS_USERNAME_EMAIL')) {
          sessionStorage.setItem(
            'essDocsUsername',
            userProperties.get('ESSDOCS_USERNAME_EMAIL')
          );
        }
        return current;
      } else {
        throw new Error(
          'Unable to retrieve user information, please try it later'
        );
      }
    }
  };
}

const loginService = new LoginService();
$expose('loginService', loginService);
export { loginService };

import storage, { LoginStorage } from 'src/appv2/services/loginStorage';
import { memoryAppStorage } from 'src/appv2/services/storage';
import { userProperties as userProps } from 'src/appv2/utils/api/user';
import { userRolePrivilege } from 'src/appv2/utils/api/userRole';
import { BusinessAccess, UserInfo, UserRolesInfo } from 'src/types';

export const persistUserSessionData = (userInfo: UserInfo) => {
  const userProperties = userProps(userInfo);

  /** @todo revert back to LoginStorageService */
  memoryAppStorage.setItem(LoginStorage.scopedId, userInfo.scopedId);
  if (userProperties.ESSDOCS_USERNAME_EMAIL) {
    storage.write(
      LoginStorage.essDocsUsername,
      userProperties.ESSDOCS_USERNAME_EMAIL
    );
  }
};

export const persistUserRoleSessionData = (userRole: UserRolesInfo) => {
  const { businessAccess } = userRole;

  const rolePrivilege = userRolePrivilege(userRole);

  storage.write(
    LoginStorage.maker,
    businessAccess.includes(BusinessAccess.CREATE).toString()
  );
  storage.write(
    LoginStorage.checker,
    businessAccess.includes(BusinessAccess.CHECK).toString()
  );
  storage.write(
    LoginStorage.approver,
    businessAccess.includes(BusinessAccess.APPROVE).toString()
  );
  storage.write(LoginStorage.admin, rolePrivilege.ADMIN.toString());
  storage.write(LoginStorage.superAdmin, userRole.isSuperAdmin.toString());
  storage.write(LoginStorage.userEditing, userRole.userEditing.toString());
  storage.write(LoginStorage.roleEditing, userRole.roleEditing.toString());
  storage.write(
    LoginStorage.clientAuthzEditing,
    userRole.clientAuthzEditing.toString()
  );
};

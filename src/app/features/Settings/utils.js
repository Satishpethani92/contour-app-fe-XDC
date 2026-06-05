import { PRODUCT } from '../../../appv2/constant/Product';
import { USER_SCOPE } from '../../../appv2/constant/User';

export const languageToI18nKey = {
  'en-US': 'feature.Settings.components.LanguagePicker.label.enUS',
  'zh-HK': 'feature.Settings.components.LanguagePicker.label.zhHK',
  'zh-CN': 'feature.Settings.components.LanguagePicker.label.zhCN'
};

export const productToI18nKey = {
  [PRODUCT.DC_IMPORT]: 'common.label.importDC',
  [PRODUCT.DC_EXPORT]: 'common.label.exportDC',
  [PRODUCT.GUARANTEE]: 'common.label.guarantee'
};

export const productRoleToI18nKey = {
  CREATE: 'features.Settings.label.make',
  READ: 'features.Settings.label.view',
  CHECK: 'features.Settings.label.check',
  APPROVE: 'features.Settings.label.approve'
};

export const userScopeToI18nKey = {
  [USER_SCOPE.SAML]: 'features.Settings.label.samlUser',
  [USER_SCOPE.LDAP]: 'features.Settings.label.contourUser',
  [USER_SCOPE.BUILTIN]: 'features.Settings.label.contourUser'
};

export const isResetUserRequestPending = userProperties => {
  return userProperties
    ? userProperties.some(prop => prop.propertyKey === 'RESET_ACCOUNT')
    : false;
};

export const isUserPendingOnboard = user => {
  const { status, pendingOnboarding } = user;
  return status.checkResult && pendingOnboarding;
};

export const getFocusingStatusFromLocationSearch = locationSearch => {
  if (locationSearch) {
    const params = new URLSearchParams(locationSearch);
    return params.get('status');
  }
  return '';
};

import {
  AuthMode,
  BNOCacheStatus,
  SiteCustomization,
  SiteSettings,
  SiteSettingState
} from 'src/types';

export const IDENTIFIER = 'app' as const;

export type AppState = {
  initialized: boolean;
  bnoCacheStatus?: BNOCacheStatus;
  membershipsCacheStatus?: BNOCacheStatus;
  settings: SiteSettings;
  customization: SiteCustomization;
};

export type AppSliceState = {
  [IDENTIFIER]: AppState;
};

export const defaultSettings: SiteSettings = {
  cordappContractVersion: '',
  cordappVersion: '',
  authMode: AuthMode.BUILTIN,
  setting: { MFA: SiteSettingState.DISABLE, SAML: SiteSettingState.DISABLE }
};

export const defaultCustomization: SiteCustomization = {
  name: 'Contour',
  logo: '/assets/images/logo/contour-default-logo.png',
  primaryColor: '#0043A3',
  secondaryColor: '#FFFFFF',
  customEmailFooter: '',
  logoValid: false,
  x500DisplayNameAttribute: ''
};

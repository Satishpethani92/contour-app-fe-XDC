export const NETWORK_TAB = {
  AUTHORISED_CORPS: 'AUTHORISED_CORPS',
  ALLOWED_BANKS: 'ALLOWED_BANKS',
  ALL_CORPS: 'ALL_CORPS',
  ALL_BANKS: 'ALL_BANKS'
};

export const NETWORK_AUTH_STATUS = {
  AUTHORISED: 'AUTHORISED',
  PENDING_AUTHORISATION: 'PENDING_AUTHORISATION',
  AUTHORISATION_REJECTED: 'AUTHORISATION_REJECTED',
  DEAUTHORISED: 'DEAUTHORISED',
  PENDING_DEAUTHORISATION: 'PENDING_DEAUTHORISATION',
  DEAUTHORISATION_REJECTED: 'DEAUTHORISATION_REJECTED'
};

export const NETWORK_AUTH_STATUS_TO_I18N = {
  [NETWORK_AUTH_STATUS.AUTHORISED]:
    'features.Settings.components.Network.label.authorised',
  [NETWORK_AUTH_STATUS.PENDING_AUTHORISATION]:
    'features.Settings.components.Network.label.pendingAuthorisation',
  [NETWORK_AUTH_STATUS.AUTHORISATION_REJECTED]:
    'features.Settings.components.Network.label.authorisationRejected',
  [NETWORK_AUTH_STATUS.DEAUTHORISED]: null,
  [NETWORK_AUTH_STATUS.PENDING_DEAUTHORISATION]:
    'features.Settings.components.Network.label.pendingDeauthorisation',
  [NETWORK_AUTH_STATUS.DEAUTHORISATION_REJECTED]:
    'features.Settings.components.Network.label.deauthorisationRejected'
};

export const NETWORK_DETAIL_STEP = {
  VIEW: 'VIEW',
  EDIT: 'EDIT'
};

export const NETWORK_AUTH_PRODUCT = {
  DC: 'DC',
  GUARANTEE: 'GUARANTEE'
};

export const NETWORK_AUTH_PRODUCT_TO_I18N = {
  [NETWORK_AUTH_PRODUCT.DC]: 'common.label.dc',
  [NETWORK_AUTH_PRODUCT.GUARANTEE]: 'common.label.guarantee'
};

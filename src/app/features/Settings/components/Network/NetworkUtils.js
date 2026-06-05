import { NETWORK_AUTH_STATUS } from './constants';

const getStatusFromClientAuth = (clientAuth, isCompanySettings) => {
  if (!clientAuth) {
    return NETWORK_AUTH_STATUS.DEAUTHORISED;
  }
  if (clientAuth.authorized) {
    if (clientAuth.status?.checkResult === true) {
      return NETWORK_AUTH_STATUS.AUTHORISED;
    } else if (!isCompanySettings) {
      return NETWORK_AUTH_STATUS.DEAUTHORISED;
    } else if (clientAuth.status?.checkResult === false) {
      return NETWORK_AUTH_STATUS.AUTHORISATION_REJECTED;
    } else {
      return NETWORK_AUTH_STATUS.PENDING_AUTHORISATION;
    }
  } else {
    if (clientAuth.status?.checkResult === true) {
      return NETWORK_AUTH_STATUS.DEAUTHORISED;
    } else if (!isCompanySettings) {
      return NETWORK_AUTH_STATUS.AUTHORISED;
    } else if (clientAuth.status?.checkResult === false) {
      return NETWORK_AUTH_STATUS.DEAUTHORISATION_REJECTED;
    } else {
      return NETWORK_AUTH_STATUS.PENDING_DEAUTHORISATION;
    }
  }
};

const getStatusFromIsAllowedBank = isAllowedBank =>
  isAllowedBank ? NETWORK_AUTH_STATUS.AUTHORISED : null;

const isPendingStatus = status =>
  status === NETWORK_AUTH_STATUS.PENDING_AUTHORISATION ||
  status === NETWORK_AUTH_STATUS.PENDING_DEAUTHORISATION;

const isRejectedStatus = status =>
  status === NETWORK_AUTH_STATUS.AUTHORISATION_REJECTED ||
  status === NETWORK_AUTH_STATUS.DEAUTHORISATION_REJECTED;

const isInAuthorisationRequest = status =>
  status === NETWORK_AUTH_STATUS.PENDING_AUTHORISATION ||
  status === NETWORK_AUTH_STATUS.AUTHORISATION_REJECTED;

const hasNetworkRequestToAct = (
  isCurrentIdentityBank,
  isCompanySettings,
  currentUser,
  clientAuth
) =>
  isCurrentIdentityBank &&
  isCompanySettings &&
  clientAuth &&
  ((clientAuth.status.checkResult === null &&
    clientAuth.status.createdBy !== currentUser.scopedId) ||
    (clientAuth.status.checkResult === false &&
      clientAuth.status.createdBy === currentUser.scopedId));

const NetworkUtils = {
  getStatusFromClientAuth,
  getStatusFromIsAllowedBank,
  isPendingStatus,
  isRejectedStatus,
  isInAuthorisationRequest,
  hasNetworkRequestToAct
};

export default NetworkUtils;

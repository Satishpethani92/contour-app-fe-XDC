import { nodeIdentityStatusState } from 'src/appv2/utils/api/nodeIdentities';
import { userDisplayName } from 'src/appv2/utils/api/user';
import { NodeIdentityInfo, NodeIdentityUser, UserInfo } from 'src/types';
import { NodeIdentitiesInfoUI, NodeIdentitiesDetailsUI } from './redux/common';

export const userInfoToIdentityAdminUser = (
  info: UserInfo
): NodeIdentityUser => ({
  id: info.id,
  email: info.email,
  name: userDisplayName(info)
});

export const infoToInfoUI = (
  payload: NodeIdentityInfo
): NodeIdentitiesInfoUI => {
  const { clientId, displayName, legalName } = payload;
  return {
    clientId,
    displayName,
    legalName,
    status: nodeIdentityStatusState(payload)
  };
};

export const infoToDetailsUI = (
  payload: NodeIdentityInfo
): NodeIdentitiesDetailsUI => {
  const { address, role, lei, swiftBic } = payload;
  return {
    ...infoToInfoUI(payload),
    address,
    role,
    lei,
    swiftBic
  };
};

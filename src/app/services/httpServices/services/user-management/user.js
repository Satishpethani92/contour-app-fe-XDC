import { USER_SCOPE } from '../../../../../appv2/constant/User';

export async function createUser(data) {
  let url = '/user/';
  let options = { data };
  return await this.post(url, options);
}

export async function editUser(userId, data) {
  let url = `/user/${userId}`;
  let options = { data };
  return await this.put(url, options);
}

export async function toggleUser(userId, enablility) {
  let url = `/user/${userId}/accountEnabled/${!!enablility}`;
  return await this.patch(url);
}

export function enableUser(userId) {
  return this.toggleUser(userId, true);
}

export function disableUser(userId) {
  return this.toggleUser(userId, false);
}

export async function approveUser(userId) {
  let url = `/user/${userId}/approve`;
  return await this.put(url);
}

export async function rejectUser(userId) {
  let url = `/user/${userId}/reject`;
  return await this.put(url);
}

export async function cancelRequest(userId) {
  let url = `/user/${userId}/cancel`;
  return await this.put(url);
}

export async function updateUserDraft(userId, data) {
  const url = `/user/${userId}/resubmit`;
  const options = { data };
  return await this.put(url, options);
}

export async function getAllUsers() {
  const { users = [], samlUsers = [] } = await this.get('/user/all');
  return users.concat(
    samlUsers.map(it => ({
      ...it,
      accountEnabled: true,
      roles: [],
      activeRoleIds: []
    }))
  );
}

export async function getUserByScopeAndId(userScope, userId) {
  if (userScope === USER_SCOPE.SAML) {
    const samlUser = await this.get(`/user/saml/${encodeURIComponent(userId)}`);
    return {
      ...samlUser,
      accountEnabled: true,
      roles: []
    };
  } else {
    return await this.get(`/user/currentidentity/${userId}`);
  }
}

export async function resetOnboardingToken(userId) {
  return await this.put(`/user/${userId}/resetToken`);
}

export async function getLastLoginData() {
  const url = '/centralPortal/current/lastLogin';
  return await this.get(url);
}

export async function createUpdateUserPropertiesRequest(
  userScope,
  userId,
  data
) {
  return await this.put(
    `/user/properties/${userScope}/${encodeURIComponent(userId)}`,
    { data }
  );
}

export async function approveUpdateUserPropertiesRequest(userScope, userId) {
  return await this.put(
    `/user/properties/${userScope}/${encodeURIComponent(userId)}/approve`
  );
}

export async function rejectUpdateUserPropertiesRequest(userScope, userId) {
  return await this.put(
    `/user/properties/${userScope}/${encodeURIComponent(userId)}/reject`
  );
}

export async function cancelUpdateUserPropertiesRequest(userScope, userId) {
  return await this.put(
    `/user/properties/${userScope}/${encodeURIComponent(userId)}/cancel`
  );
}

export async function getUpdateUserPropertiesRequres(userScope, userId) {
  return await this.get(
    `/user/properties/${userScope}/${encodeURIComponent(userId)}`
  );
}

/**
 * @description Used to be postCustomStyle
 * @param data {any}
 */
export async function updateStyle(data) {
  const url = '/admin/customStyle';
  const options = { data };
  return await this.post(url, options);
}

export async function getRole() {
  const url = '/bn/self';
  return await this.get(url);
}

export async function extendSession() {
  let url = '/user/current/keepAlive';
  url += '?timestamp=' + Math.random().toString().replace('.', '');
  return await this.get(url);
}

/**
 * @description Used to be getCurrent
 */
export async function getUserInfo() {
  const url = '/user/current/';
  return await this.get(url);
}

export async function updateUserInfo(data) {
  const url = '/user/current/properties';
  const options = { data };
  return await this.put(url, options);
}

/**
 * @description Used to be changePassword
 * @param password {String}
 * @param newPassword {String}
 */
export async function updatePassword(password, newPassword, totp) {
  const url = '/centralPortal/current/password';
  const payload = { password, newPassword, totp };
  const options = { data: payload };
  return await this.put(url, options);
}

/**
 * @description Used for resetting password
 * @param token {String}
 * @param { password }
 */
export async function resetPassword(token, data) {
  const url = `/centralPortal/current/reset-password/${token}`;
  const options = { data };
  return await this.post(url, options);
}

export async function forgetPassword(data) {
  return await this.put('/centralPortal/current/forgot-password', { data });
}

export async function recoverUsername(data) {
  return await this.put('/centralPortal/current/forgot-username', { data });
}

export async function activateUser(token, data) {
  const url = `/centralPortal/current/onboard/${token}`;
  const options = { data };
  return await this.post(url, options);
}

export async function verifyTOTP(data) {
  const url = '/user/current/totp';
  const options = { data };
  return await this.put(url, options);
}

export async function confirmMFASetup(data) {
  return await this.put('/centralPortal/current/mfaEnable', { data });
}

export async function resetSelfMFA() {
  const url = '/centralPortal/current/mfaSelfReset';
  return await this.put(url);
}

export async function requestResetMFA(username) {
  const url = `/centralPortal/current/resetMfa/${username}`;
  return await this.post(url);
}

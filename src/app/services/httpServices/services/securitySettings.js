export function approveMFA() {
  let url = '/mfa/approve';
  return this.put(url);
}

export function rejectMFA() {
  let url = '/mfa/reject';
  return this.put(url);
}

export function enableMFA() {
  let url = '/mfa/enable';
  return this.post(url);
}

export function disableMFA() {
  let url = '/mfa/disable';
  return this.post(url);
}

export function getMFAStatus() {
  let url = '/admin/mfa/status';
  return this.get(url);
}

export function getMFAResetRequestList() {
  let url = '/mfa/resetMFA/requests';
  return this.get(url);
}

export function requestResetMFAByAdmin(userId) {
  let url = `/mfa/resetMFA/request/${userId}`;
  return this.put(url);
}

export function approveMFAResetRequest(userId) {
  let url = `/mfa/resetMFA/approve/${userId}`;
  return this.put(url);
}

export function rejectMFAResetRequest(userId) {
  let url = `/mfa/resetMFA/reject/${userId}`;
  return this.put(url);
}

export function requestResetAccount(userId) {
  const url = `/mfa/resetAccount/request/${userId}`;
  return this.put(url);
}

export function approveResetAccount(userId) {
  const url = `/mfa/resetAccount/approve/${userId}`;
  return this.put(url);
}

export async function getSharedMailboxes() {
  const url = '/sharedMailbox';
  return await this.get(url);
}

export async function requestCreateSharedMailbox(data) {
  return await this.post('/sharedMailbox/create', { data });
}

export async function approveCreateSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/create/approve`);
}

export async function rejectCreateSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/create/reject`);
}

export async function requestEditSharedMailbox(id, data) {
  return await this.put(`/sharedMailbox/${id}/edit`, { data });
}

export async function approveEditSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/edit/approve`);
}

export async function rejectEditSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/edit/reject`);
}

export async function requestDeleteSharedMailbox(id) {
  return await this.put(`/sharedMailbox/${id}/delete`);
}

export async function approveDeleteSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/delete/approve`);
}

export async function rejectDeleteSharedMailbox(emailId) {
  return await this.put(`/sharedMailbox/${emailId}/delete/reject`);
}

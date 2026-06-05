export function getAllClientAuths() {
  let url = '/clientauth/';
  return this.get(url);
}

export function deleteClientAuth(clientId) {
  let url = `/clientauth/${clientId}`;
  return this.delete(url);
}

export function getMembershipByClientId(clientId) {
  let url = `/clientauth/${clientId}/membership`;
  return this.get(url);
}

export function authorizeClientAuth(clientId) {
  let url = `/clientauth/${clientId}/authorize/true`;
  return this.put(url);
}

export function deauthorizeClientAuth(clientId) {
  let url = `/clientauth/${clientId}/authorize/false`;
  return this.put(url);
}

export function approveClientAuthDraft(clientId) {
  let url = `/clientauth/${clientId}/draft/approve`;
  return this.put(url);
}

export function rejectClientAuthDraft(clientId) {
  let url = `/clientauth/${clientId}/draft/reject`;
  return this.put(url);
}

export function deleteClientAuthDraft(clientId) {
  let url = `/clientauth/${clientId}/draft`;
  return this.delete(url);
}

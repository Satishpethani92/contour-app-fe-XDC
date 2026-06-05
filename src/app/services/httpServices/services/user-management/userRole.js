export async function getAllUserRoles() {
  return await this.get('/userrole/all');
}

export async function getUserRoleById(userroleId) {
  let url = `/userrole/${userroleId}`;
  return await this.get(url);
}

export async function approveUserRole(userroleId) {
  let url = `/userrole/approve/${userroleId}`;
  return await this.put(url);
}

export async function createUserRole(data) {
  let url = '/userrole/create';
  let options = { data };
  return await this.post(url, options);
}

export function enableUserRole(roleId) {
  return this.patch(`/userrole/activate/${roleId}`);
}

export function disableUserRole(roleId) {
  return this.patch(`/userrole/deactivate/${roleId}`);
}

export async function editUserRole(userroleId, data) {
  let url = `/userrole/edit/${userroleId}`;
  let options = { data };
  return await this.put(url, options);
}

export async function rejectUserRole(userroleId) {
  let url = `/userrole/reject/${userroleId}`;
  return await this.put(url);
}

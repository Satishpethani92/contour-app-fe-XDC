const mockUser = (
  scopedId = 'maker-admin-scopedId',
  activeRoleIds = ['admin-with-client-auth'],
  userType = ['IDENTITY_ADMIN']
) => ({
  scopedId,
  activeRoleIds,
  userType
});

export const MOCK_CLIENT_AUTH_MAKER = mockUser('maker-admin-scopedId', [
  'admin-with-client-auth'
]);
export const MOCK_CLIENT_AUTH_APPROVER = mockUser('approver-admin-scopedId', [
  'admin-with-client-auth'
]);
export const MOCK_UNAUTHORISED_ADMIN = mockUser(
  'other-admin-scopedId',
  ['admin-without-client-auth'],
  ['USER']
);

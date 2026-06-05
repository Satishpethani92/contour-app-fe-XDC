import { LoginStorage } from 'src/appv2/services/loginStorage';
import { memoryAppStorage } from 'src/appv2/services/storage';
import userAccesses from 'src/appv2/utils/status/userAccesses';
import { Nullable, ScopeId } from 'src/types';

export const userAccess = (
  type?: unknown,
  createdBy?: Nullable<ScopeId>,
  createdFor?: Nullable<ScopeId>
) =>
  userAccesses(values => {
    /** @todo revert back to LoginStorageService */
    const currentUserId = memoryAppStorage.getItem(LoginStorage.scopedId);

    if (!type) {
      return values.none;
    }

    switch (currentUserId) {
      case createdBy:
        return values.requestor;
      case createdFor:
        return values.benefactor;
      default:
        return values.approver;
    }
  });

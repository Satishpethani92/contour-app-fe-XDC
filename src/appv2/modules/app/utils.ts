import store from 'src/store';
import { Membership } from 'src/types';
import { userService } from 'src/app/services/user.service';
import appStorage from 'src/appv2/services/storage';
import storage from 'src/appv2/services/loginStorage';
import { setInitialized, resetCustomization } from 'src/appv2/modules/app';
import { resetUser } from 'src/appv2/modules/user';

/** @todo migrate to appv2, internally only set data to sessionStorage */
export const persistMembershipData = (membership: Membership) => {
  userService.setUserRoleResponse(membership);
};

export const resetApplication = () => {
  appStorage.clear();
  storage.clear();
  userService.destory();
  store.dispatch(setInitialized(false));
  store.dispatch(resetCustomization());
  store.dispatch(resetUser());
};

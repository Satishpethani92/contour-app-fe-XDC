import { setCurrentUser } from 'src/appv2/modules/user';
import { USER_PROPERTY_KEY } from '../../../../../appv2/constant/User';
import { httpService } from '../../../../services';
import UserUtils from '../../../../utils/UserUtils';
import { sessionAppStorage } from 'src/appv2/services/storage';
import { CONTOUR_USER_LANGUAGE } from 'src/appv2/services/storage/keys';

export const updateUserLanguage =
  (user, language) => async (dispatch, getState) => {
    await httpService.updateUserInfo({
      userProperties: [
        {
          propertyKey: USER_PROPERTY_KEY.DEFAULT_LANGUAGE,
          propertyValue: language
        }
      ],
      // TODO: remove this when email is optional
      newEmail: user?.email ?? ''
    });
    const userAfterUpdate = await httpService.getUserInfo();
    const userRoleList = getState().user?.userRoleList ?? [];
    dispatch(
      setCurrentUser({
        ...userAfterUpdate,
        ...UserUtils.buildPermissionMap(userRoleList, userAfterUpdate)
      })
    );
    sessionAppStorage.setItem(CONTOUR_USER_LANGUAGE, language);
  };

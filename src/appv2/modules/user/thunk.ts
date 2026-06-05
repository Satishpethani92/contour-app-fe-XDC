import { createAsyncThunk, Dispatch } from '@reduxjs/toolkit';
import i18n from 'src/app/i18n';
import UserUtils from 'src/app/utils/UserUtils';
import {
  getCurrentIdentityRoles,
  getCurrentIdentityRolesWithDraft,
  getCurrentNodeAdminInfo,
  getCurrentUserInfo
} from 'src/appv2/services';
import { userProperties } from 'src/appv2/utils/api/user';
import { userRolesInformation } from 'src/appv2/utils/api/utils';
import { persistUserRoleSessionData, persistUserSessionData } from './utils';
import { setCurrentUser, setCurrentUserRoles, setUserRoleList } from './slice';
import { USER_IDENTIFIER, UserSliceState } from './common';
import { isNodeAdminPath } from 'src/appv2/routes';
import { history } from 'src/router';
import { userStateSelector } from './selector';
import storage, { LoginStorage } from 'src/appv2/services/loginStorage';
import { stringHashCode } from 'src/appv2/utils/string';
import { sessionAppStorage } from 'src/appv2/services/storage';
import {
  CONTOUR_USER_EMAIL,
  CONTOUR_USER_LANGUAGE
} from 'src/appv2/services/storage/keys';
import { USER_PROPERTY_KEY } from 'src/appv2/constant/User';
import sha256 from 'crypto-js/sha256';
import { getI18n } from 'react-i18next';

export const fetchCurrentUser = createAsyncThunk(
  `${USER_IDENTIFIER}/current`,
  (_, { rejectWithValue }) => {
    const isNodeAdminRoute = isNodeAdminPath(history.location.pathname);
    const fetchUserInfo = !isNodeAdminRoute
      ? getCurrentUserInfo
      : getCurrentNodeAdminInfo;
    return fetchUserInfo()
      .then(response => {
        persistUserSessionData(response);

        if (!isNodeAdminRoute) {
          const properties = userProperties(response);
          properties.DEFAULT_LANGUAGE &&
            i18n.changeLanguage(properties.DEFAULT_LANGUAGE);
        }

        if (response.email) {
          if (!storage.read(LoginStorage.id)) {
            storage.write(
              LoginStorage.id,
              stringHashCode(response.email).toString()
            );
          }
        }

        return response;
      })
      .catch(error => {
        return rejectWithValue(error);
      });
  }
);

export const fetchCurrentUserRoles = createAsyncThunk(
  `${USER_IDENTIFIER}/roles`,
  (_, { getState, dispatch }) => {
    const { currentUser } = userStateSelector(getState() as UserSliceState);

    return getCurrentIdentityRoles().then(response => {
      /** @todo legacy, to be remove. */
      const mca = UserUtils.buildPermissionMap(response, currentUser);
      dispatch(setCurrentUser(mca));

      if (currentUser) {
        const userRolesInfo = userRolesInformation(currentUser, response);
        dispatch(setCurrentUserRoles(userRolesInfo));
        persistUserRoleSessionData(userRolesInfo);

        const currentSessionEmail =
          sessionAppStorage.getItem(CONTOUR_USER_EMAIL);
        const currentSessionLanguage = sessionAppStorage.getItem(
          CONTOUR_USER_LANGUAGE
        );
        const newLang =
          currentUser.properties.find(
            p => p.propertyKey === USER_PROPERTY_KEY.DEFAULT_LANGUAGE
          )?.propertyValue || getI18n().language;
        const newEmail = sha256(currentUser.email).toString();

        if (
          !sessionAppStorage.getItem(CONTOUR_USER_EMAIL) ||
          currentSessionEmail !== newEmail
        ) {
          sessionAppStorage.setItem(CONTOUR_USER_EMAIL, newEmail);
        }

        if (!currentSessionLanguage || currentSessionLanguage !== newLang) {
          sessionAppStorage.setItem(CONTOUR_USER_LANGUAGE, newLang);
        }
      }
      return response;
    });
  }
);

export const fetchUserRoleList = () => async (dispatch: Dispatch) => {
  try {
    const userRoleList = await getCurrentIdentityRolesWithDraft();
    dispatch(setUserRoleList(userRoleList));
  } catch (e) {
    console.error(e);
  }
};

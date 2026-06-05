import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { usePromise } from '../../../../hooks/usePromise';
import { httpService } from '../../../../services';
import { Container } from '../../components/Elements';
import UserProfile from '../../components/UserProfile';

import { updateUserLanguage } from './thunk';

const MyAccount = () => {
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.user.currentUser);
  const [{ data }] = usePromise(fetchLastLoginData);

  const handleLanguageChange = value => {
    dispatch(updateUserLanguage(currentUser, value));
    i18n.changeLanguage(value);
  };
  return currentUser ? (
    <Container>
      <UserProfile
        user={currentUser}
        onLanguageChange={handleLanguageChange}
        lastLoginData={data?.lastLoginData}
        page="myAccount"
        showSettingsSection
        showLoginSection
        disabled
      />
    </Container>
  ) : null;
};

const fetchLastLoginData = async () => {
  const lastLoginData = await httpService.getLastLoginData();
  return { lastLoginData };
};

export default MyAccount;

import { Alert, Box } from '@contour/ui-templates/components';
import Password from 'Components/Common/Password';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  httpService,
  initializerService,
  Logger,
  userService,
  mfaService
} from 'Services';
import { useCurrentUserScope } from 'src/appv2/features/NodeAdmin/features/Admins/hooks';

import Button from '../../../../components/Common/Button';
import NotificationBasic from '../../../../components/Common/notification/NotificationBasic';
import { PASSWORD_VALIDATION_PATTERN } from '../../../../constant/auth';
import { ERROR } from '../../../../constant/common';
import { NoticeWrapper } from '../../CompanySettings/components/Elements';
import { Section, Title, ButtonWrapper } from '../../components/Elements';

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmedNewPassword, setConfirmedNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const { LDAP } = useCurrentUserScope();

  const { t } = useTranslation();

  const updatePassword = () => {
    if (userService.isMFAEnabled()) {
      return mfaService.launchOTPVerificationModalForUpdatePassword(
        userService.username,
        currentPassword,
        newPassword
      );
    } else {
      return httpService.updatePassword(currentPassword, newPassword);
    }
  };

  const clickSubmit = async event => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (validatePassword()) {
      setIsLoading(true);
      updatePassword()
        .then(changePasswordResponse => {
          if (
            changePasswordResponse &&
            changePasswordResponse.status === true
          ) {
            return httpService.getRole();
          } else {
            return Promise.reject(
              new Error(
                'features.UserProfile.PasswordSettings.error.invalidPassword'
              )
            );
          }
        })
        .then(userRoleResponse => {
          if (!userRoleResponse || !userRoleResponse.membershipMetadata) {
            httpService.clear();
            return Promise.reject(
              new Error(
                'features.UserProfile.PasswordSettings.error.unregisteredUser'
              )
            );
          } else {
            userService.setUserRoleResponse(userRoleResponse);
            return initializerService.init();
          }
        })
        .then(() => {
          setSuccessMessage(
            'features.UserProfile.PasswordSettings.text.newPasswordSaved'
          );
          setIsLoading(false);
          setErrorMessage('');
          setCurrentPassword('');
          setNewPassword('');
          setConfirmedNewPassword('');
        })
        .catch(error => {
          Logger.error(error);

          if (error.message === ERROR.reset_mfa_request_sent) {
            setErrorMessage('common.error.otpVerificationError');
          } else {
            setErrorMessage(error.message);
          }

          setIsLoading(false);
        });
    }
  };

  const validatePassword = () => {
    if (currentPassword.length === 0) {
      setErrorMessage('common.error.missingCurrentPassword');
      return false;
    } else if (newPassword.length === 0) {
      setErrorMessage('common.error.missingNewPassword');
      return false;
    } else if (confirmedNewPassword.length === 0) {
      setErrorMessage('common.error.missingConfirmedNewPassword');
      return false;
    } else if (newPassword !== confirmedNewPassword) {
      setErrorMessage('common.error.passwordNotMatch');
      return false;
    } else if (!PASSWORD_VALIDATION_PATTERN.test(newPassword)) {
      setErrorMessage('common.text.passwordRules');
      return false;
    }

    return true;
  };
  if (LDAP)
    return (
      <Box margin={{ horizontal: 'large' }}>
        <Alert type="warning" message={t('alert.notAllowedToChangePassword')} />
      </Box>
    );

  return (
    <>
      <NoticeWrapper>
        {errorMessage && (
          <NotificationBasic type="danger">{t(errorMessage)}</NotificationBasic>
        )}
      </NoticeWrapper>
      <Section>
        <Title>
          {t('features.UserProfile.PasswordSettings.header.changePassword')}
        </Title>
        <form className="has-padding-bottom" onSubmit={clickSubmit}>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t(
                  'features.UserProfile.PasswordSettings.label.currentPassword'
                )}
              </label>
              <Password
                value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
              />
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t('common.label.newPassword')}
              </label>
              <Password
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
              />
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t('common.label.confirmNewPassword')}
              </label>
              <Password
                value={confirmedNewPassword}
                onChange={event => setConfirmedNewPassword(event.target.value)}
              />
            </div>
          </div>
          {successMessage && (
            <div className="lc-form-row">
              <div className="vt-col is-12">
                <span className="is-strong is-text-success">
                  {t(
                    'features.UserProfile.PasswordSettings.text.newPasswordSaved'
                  )}
                </span>
              </div>
            </div>
          )}
        </form>
        <ButtonWrapper>
          <Button data-testid="save" disabled={isLoading} onClick={clickSubmit}>
            {t('common.button.save')}
          </Button>
        </ButtonWrapper>
      </Section>
    </>
  );
};

export default ChangePassword;

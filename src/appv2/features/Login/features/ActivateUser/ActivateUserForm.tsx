import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Anchor,
  Box,
  Button,
  Text,
  Alert
} from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { ScaffoldContent, Field } from 'src/appv2/features/Login/components';
import {
  useToken,
  useEmail,
  ValidationPattern
} from 'src/appv2/features/Login/hooks';
import { requiresSetup } from 'src/appv2/features/Login/redux/mfa';
import { MainRoutes } from 'src/appv2/routes';
import { activateUser, login } from 'src/appv2/services';
import { Exception, ErrorMessage, MfaStatus } from 'src/types';
import { useErrorScope, ErrorScope } from './hooks';
import { isValid } from './utils';

type ActiveUserFormProps = {
  onSubmitted: () => void;
};

const errorMessageMap = {
  [Exception.usernameDuplicated]:
    'features.Public.ActivateUser.ActivateUserForm.error.usernameIsTaken',
  [Exception.invalidActivateUserToken]:
    'features.Public.ActivateUser.error.activateAccountLinkExpired',
  [Exception.outdatedActivateUserToken]:
    'features.Public.ActivateUser.error.activateAccountLinkExpired',
  [Exception.invalidEmailId]:
    'features.Public.ActivateUser.error.emailIdInvalid'
};

const ActivateUserForm = ({ onSubmitted }: ActiveUserFormProps) => {
  const { t } = useTranslation();
  const token = useToken(ValidationPattern.ActivateUserToken);
  const email = useEmail(ValidationPattern.Email);
  const [dispatch] = useAppDispatch();
  const [pending, setPending] = useState(false);
  const [fullname, setFullname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmedPassword, setConfirmedPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | null>();
  const errorType = useErrorScope(errorMessage?.tKey);
  useEffect(() => {
    if (!token.valid) {
      setErrorMessage({
        tKey: errorMessageMap[Exception.invalidActivateUserToken]
      });
    } else if (!email.valid) {
      setErrorMessage({
        tKey: errorMessageMap[Exception.invalidEmailId]
      });
    }
  }, [token.valid, email.valid]);

  const handleSubmit = useCallback(async () => {
    const validationResult = isValid(fullname, password, confirmedPassword);
    if (validationResult) {
      setErrorMessage(() => ({
        tKey: validationResult as string
      }));
      return;
    }

    try {
      setPending(true);
      setErrorMessage(() => null);
      await activateUser(token.value, fullname, password);
      const { mfaStatus, mfaSecretQR, mfaSecret } = await login(
        email.value,
        password
      );
      if (mfaStatus === MfaStatus.PENDING) {
        dispatch(
          requiresSetup({
            username: email.value,
            secretString: mfaSecret ?? '',
            secretQr: mfaSecretQR ?? ''
          })
        );
      } else {
        onSubmitted();
      }
    } catch (error) {
      const { msgId, message } =
        (error as { msgId: string; message: string }) ?? {};
      switch (msgId) {
        case Exception.invalidActivateUserToken:
        case Exception.outdatedActivateUserToken:
        case Exception.usernameDuplicated:
          setErrorMessage(() => ({
            tKey: errorMessageMap[msgId]
          }));
          break;
        default:
          setErrorMessage(() => ({ tKey: message }));
      }
    } finally {
      setPending(() => false);
    }
  }, [
    confirmedPassword,
    dispatch,
    onSubmitted,
    password,
    token.value,
    email.value,
    fullname
  ]);

  return (
    <ScaffoldContent
      title={t('features.Public.ActivateUser.ActivateUserForm.header.setup')}
      subTitle={
        <Text>
          {t(
            'features.Public.ActivateUser.ActivateUserForm.text.alreadyHaveAccount'
          )}
          <Anchor
            underline
            href={MainRoutes.LOGIN}
            label={t('common.button.login')}
          />
        </Text>
      }
    >
      {errorMessage && (
        <Alert
          data-testid="notification"
          type="error"
          message={t(
            errorType !== ErrorScope.others
              ? 'common.error.validationError'
              : errorMessage.tKey
          )}
        />
      )}
      <Box gap="xsmall">
        <Text color="dark-3" size="xsmall" weight="bold">
          {t('common.label.email')}
        </Text>
        {email?.value}
        <Text size="small" color="dark-3">
          {t('features.Public.ActivateUser.ActivateUserForm.text.usernameInfo')}
        </Text>
      </Box>
      <Box gap="xsmall">
        <Field
          autoFocus
          data-testid="fullname"
          disabled={pending}
          error={errorType === ErrorScope.fullname}
          errorMessage={
            errorMessage && errorType === ErrorScope.fullname
              ? t(errorMessage.tKey)
              : null
          }
          errorMessageTestId="fullnameError"
          label={t('common.label.fullname')}
          maxLength={128}
          onChange={e => setFullname(e.target.value)}
          placeholder={t(
            'features.Public.ActivateUser.ActivateUserForm.placeholder.fullname'
          )}
          value={fullname}
        />
        <Text size="small" color="dark-3">
          {t(
            'features.Public.ActivateUser.ActivateUserForm.text.fullnameRules'
          )}
        </Text>
      </Box>
      <Box gap="xsmall">
        <Field
          data-testid="password"
          disabled={pending}
          error={errorType === ErrorScope.password}
          errorMessage={
            errorMessage && errorType === ErrorScope.password
              ? t(errorMessage.tKey)
              : null
          }
          errorMessageTestId="passwordError"
          label={t('common.label.password')}
          onChange={e => setPassword(e.target.value)}
          placeholder={t('common.placeholder.newPassword')}
          type="password"
          value={password}
        />
        <Text size="small" color="dark-3">
          {t('common.text.passwordRules')}
        </Text>
      </Box>
      <Field
        data-testid="confirm-password"
        disabled={pending}
        error={errorType === ErrorScope.confirmedPassword}
        errorMessage={
          errorMessage && errorType === ErrorScope.confirmedPassword
            ? t(errorMessage.tKey)
            : null
        }
        errorMessageTestId="confirmedPasswordError"
        label={t(
          'features.Public.ActivateUser.ActivateUserForm.text.confirmPassword'
        )}
        onChange={e => setConfirmedPassword(e.target.value)}
        placeholder={t('common.placeholder.confirmPassword')}
        type="password"
        value={confirmedPassword}
      />
      <Box direction="row">
        <Button
          type="button"
          primary
          label={t('common.button.create')}
          disabled={pending}
          onClick={handleSubmit}
        />
      </Box>
    </ScaffoldContent>
  );
};

export default ActivateUserForm;

import React from 'react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Text, Alert } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { Field } from 'src/appv2/features/Login/components';
import { updatePasswordRequiresMfa } from 'src/appv2/features/Login/redux/mfa';
import { updatePassword } from 'src/appv2/services';
import { ErrorMessage, ExceptionMessage, MfaStatus } from 'src/types';
import { GeneralErrorKey } from './enums';
import { ErrorScope, useErrorScope } from './hooks';
import { isValid } from './utils/password';
import storage, { LoginStorage } from 'src/appv2/services/loginStorage';

export type UpdatePasswordFormProps = {
  onSubmitted: () => void;
};

export default function UpdatePasswordForm({
  onSubmitted
}: UpdatePasswordFormProps) {
  const [dispatch] = useAppDispatch();
  const { t } = useTranslation();
  const [pending, setPending] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | null>();
  const errorType = useErrorScope(errorMessage?.tKey);
  const handleSubmit = useCallback(async () => {
    setErrorMessage(() => null);
    const validationError = isValid(currentPassword, password, confirmPassword);
    if (validationError) {
      setErrorMessage({
        tKey: validationError
      });
      return;
    }
    try {
      setPending(() => true);
      if (storage.read(LoginStorage.mfaStatus) === MfaStatus.ENABLED) {
        dispatch(updatePasswordRequiresMfa({ currentPassword, password }));
      } else {
        await updatePassword(currentPassword, password);
        onSubmitted();
      }
    } catch (error) {
      setErrorMessage(() => {
        const { message } = (error as any) ?? {};
        if (message === ExceptionMessage.otpVerificationError) {
          return {
            tKey: GeneralErrorKey.otpVerificationFailed
          };
        }
        return {
          tKey: GeneralErrorKey.unknown
        };
      });
    } finally {
      setPending(() => false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPassword, password, confirmPassword]);

  return (
    <>
      <Box gap="medium">
        {errorMessage && (
          <Alert
            type="error"
            message={
              errorType === ErrorScope.others
                ? t('features.Public.Login.error.unknownError')
                : t(GeneralErrorKey.inputValidationError)
            }
          />
        )}
        <Box gap="xsmall">
          <Field
            autoFocus
            data-testid="current-password"
            disabled={pending}
            error={!!errorType && errorType === ErrorScope.currentPassword}
            errorMessage={
              errorMessage && errorType === ErrorScope.currentPassword
                ? t(errorMessage.tKey)
                : null
            }
            label={t(
              'features.UserProfile.PasswordSettings.label.currentPassword'
            )}
            maxLength={100}
            onChange={e => {
              setCurrentPassword(e.target.value);
            }}
            placeholder={t('common.placeholder.currentPassword')}
            type="password"
            value={currentPassword}
          />
        </Box>
        <Box gap="xsmall">
          <Field
            data-testid="new-password"
            disabled={pending}
            error={!!errorType && errorType === ErrorScope.password}
            errorMessage={
              errorMessage && errorType === ErrorScope.password
                ? t(errorMessage.tKey)
                : null
            }
            label={t('common.label.newPassword')}
            maxLength={100}
            onChange={e => {
              setPassword(e.target.value);
            }}
            placeholder={t('common.placeholder.newPassword')}
            type="password"
            value={password}
          />
          <Text data-testid="password-rules" size="small">
            {t('common.text.passwordRules')}
          </Text>
        </Box>
        <Field
          data-testid="confirm-password"
          disabled={pending}
          error={!!errorType && errorType === ErrorScope.confirmedPassword}
          errorMessage={
            errorMessage && errorType === ErrorScope.confirmedPassword
              ? t(errorMessage.tKey)
              : null
          }
          label={t('common.label.confirmPassword')}
          maxLength={100}
          onChange={e => {
            setConfirmPassword(e.target.value);
          }}
          placeholder={t('common.placeholder.confirmPassword')}
          type="password"
          value={confirmPassword}
        />
        <Box direction="row">
          <Button
            data-testid="reset-password"
            disabled={pending}
            label={t('common.button.save')}
            primary
            onClick={() => {
              handleSubmit();
            }}
          />
        </Box>
      </Box>
    </>
  );
}

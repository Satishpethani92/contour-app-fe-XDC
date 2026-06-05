import React, { useEffect, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Text, Alert } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import TextWithLinks from 'src/appv2/components/TextWithLinks';
import { ScaffoldContent, Field } from 'src/appv2/features/Login/components';
import { useToken, ValidationPattern } from 'src/appv2/features/Login/hooks';
import { resetPasswordRequiresMfa } from 'src/appv2/features/Login/redux/mfa';
import { MainRoutes } from 'src/appv2/routes';
import { resetPassword } from 'src/appv2/services';
import { useAppSettings } from 'src/appv2/modules/app';
import { ErrorMessage, ExceptionMessage } from 'src/types';
import { GeneralErrorKey } from './enums';
import { ErrorScope, useErrorScope } from './hooks';
import { isValid } from './utils/password';

export type ResetPasswordFormProps = {
  onSubmitted: () => void;
};

export default function ResetPasswordForm({
  onSubmitted
}: ResetPasswordFormProps) {
  const { isMFAEnabled } = useAppSettings();
  const [dispatch] = useAppDispatch();
  const { t } = useTranslation();
  const token = useToken(ValidationPattern.ResetPasswordToken);
  const [pending, setPending] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | null>();
  const errorType = useErrorScope(errorMessage?.tKey);
  useEffect(() => {
    if (!token?.valid) {
      setErrorMessage({
        tKey: GeneralErrorKey.invalidRequestToken
      });
    }
  }, [token.valid]);

  // TODO we can create a callabck hook for submission handling including pending / etc
  const handleSubmit = useCallback(async () => {
    setErrorMessage(() => null);
    const validationError = isValid(password, confirmPassword);
    if (validationError) {
      setErrorMessage({
        tKey: validationError
      });
      return;
    }
    try {
      setPending(() => true);
      if (isMFAEnabled) {
        dispatch(resetPasswordRequiresMfa({ token: token.value, password }));
      } else {
        await resetPassword(token.value, password);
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
        if (message === ExceptionMessage.invalidToken) {
          return {
            tKey: GeneralErrorKey.invalidRequestToken
          };
        }
        return {
          tKey: GeneralErrorKey.unknown
        };
      });
    } finally {
      setPending(() => false);
    }
  }, [
    confirmPassword,
    dispatch,
    isMFAEnabled,
    onSubmitted,
    password,
    token.value
  ]);

  return (
    <ScaffoldContent title={t('features.Public.ForgetPassword.text.header')}>
      <Box gap="medium">
        <Text>{t('features.Public.ResetPassword.text.SubHeader')}</Text>
        {errorMessage && (
          <Alert
            type="error"
            message={
              errorType === ErrorScope.others ? (
                <TextWithLinks
                  i18nKey={errorMessage && errorMessage.tKey}
                  link1={MainRoutes.FORGOT_PASSWORD}
                />
              ) : (
                t(GeneralErrorKey.inputValidationError)
              )
            }
          />
        )}
        <Box gap="xsmall">
          <Field
            autoFocus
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
          label={t('common.label.confirmNewPassword')}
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
            label={t('features.Public.ResetPassword.text.submitButton')}
            primary
            onClick={() => {
              handleSubmit();
            }}
          />
        </Box>
      </Box>
    </ScaffoldContent>
  );
}

import React from 'react';
import { useCallback, useRef, useState } from 'react';
import { Box, Button, Text, Alert } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { ScaffoldContent, Field } from 'src/appv2/features/Login/components';
import { forgetPasswordRequiresMfa } from 'src/appv2/features/Login/redux/mfa';
import { forgetPassword } from 'src/appv2/services';
import { useAppSettings } from 'src/appv2/modules/app';
import {
  isEmpty,
  isValid,
  ValidationPattern
} from 'src/appv2/utils/validation';
import { useAppI18nContext } from '../../i18n';
import { AuthMode } from 'src/types';

type ForgetPasswordFormProps = {
  onSubmitted?: () => void;
};
function ForgetPasswordForm({ onSubmitted }: ForgetPasswordFormProps) {
  const { isMFAEnabled, authMode } = useAppSettings();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const [validationError, setValidationError] = useState<string | null>();
  const [email, setEmail] = useState<string>('');
  const [pending, setPending] = useState<boolean>(false);

  const submitForgetPasswordRequest = useCallback(() => {
    const inputValidationError = isEmpty(email)
      ? 'validation:emailRequired'
      : !isValid(ValidationPattern.Email, email)
      ? 'validation:emailInvalid'
      : null;

    setValidationError(inputValidationError);

    if (!inputValidationError) {
      if (isMFAEnabled) {
        dispatch(forgetPasswordRequiresMfa({ username: email }));
      } else {
        setPending(() => true);
        forgetPassword(email)
          .catch(() => {
            // Do nothing
          })
          .finally(() => {
            setPending(() => false);
            onSubmitted?.();
          });
      }
    }
  }, [dispatch, isMFAEnabled, onSubmitted, email]);

  return (
    <ScaffoldContent title={t('features.Public.ForgetPassword.text.header')}>
      {authMode === AuthMode.OPENLDAP ? (
        <Alert type="warning" message={t('alert.notAllowedToChangePassword')} />
      ) : (
        <Box gap="large">
          <Text color="dark-2">
            {t('features.Public.ForgetPassword.text.SubHeader')}
          </Text>
          {validationError && (
            <Alert type="error" message={t('common.error.validationError')} />
          )}
          <Field
            data-testid="username"
            disabled={pending}
            error={!!validationError}
            errorMessage={validationError && t(validationError)}
            label={t('common.label.email')}
            maxLength={100}
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={t('features.Public.Login.placeholder.enterEmail')}
            ref={inputRef}
            type="email"
          />
          <Box direction="row" fill="horizontal" wrap>
            <Button
              data-testid="request-reset-link"
              disabled={pending}
              label={t(
                'features.Public.ForgetPassword.text.requestResetButtonText'
              )}
              margin={{ right: 'large' }}
              onClick={submitForgetPasswordRequest}
              primary
              type="submit"
            />
          </Box>
        </Box>
      )}
    </ScaffoldContent>
  );
}
ForgetPasswordForm.defaultProps = {
  onSubmitted: undefined
};

export default ForgetPasswordForm;

import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Alert, Button } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { login } from 'src/appv2/services';
import { isIE } from 'src/appv2/utils/browser';
import {
  requiresSetup,
  loginRequriesMfa,
  resetRequestedException,
  mfaIsSuccessfulSelector,
  mfaResetIsRequestedSelector
} from 'src/appv2/features/Login/redux/mfa';
import {
  Exception,
  ErrorMessage,
  MfaStatus,
  ExceptionMessage,
  BackendApiException,
  AuthMode
} from 'src/types';
import { Form, Field, FormFieldType } from 'src/appv2/components/Form';
import { ScaffoldContent } from 'src/appv2/features/Login/components';
import {
  isEmpty,
  isValid,
  ValidationPattern
} from 'src/appv2/utils/validation';
import useStateMounted from 'src/appv2/hooks/useStateMounted';
import LoginLinks from './LoginLinks';
import { useAppI18nContext } from './i18n';
import { getErrorI18n } from './utils';
import { useSamlError } from './hooks';
import { useAppSettings } from 'src/appv2/modules/app';

export type LoginFormProps = {
  onUpdateMfaStatus: (mfaStatus: string) => void;
  onLoggedIn: () => Promise<void>;
};

type FormValue = { username: string; password: string };

export function LoginForm({ onLoggedIn, onUpdateMfaStatus }: LoginFormProps) {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const [pending, setPending] = useStateMounted(false);
  const [value, setValue] = useState<FormValue>({ username: '', password: '' });
  const samlError = useSamlError();
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | null>(
    samlError ? { tKey: 'error.ssoFail' } : null
  );
  const mfaResetRequested = useSelector(mfaResetIsRequestedSelector);
  const mfaIsSuccessful = useSelector(mfaIsSuccessfulSelector);

  const { authMode } = useAppSettings();
  const authTranslationContextType =
    authMode === AuthMode.OPENLDAP ? 'ldap' : undefined;

  const handleException = (exception: Error | BackendApiException) => {
    const msgId: Exception = (exception as any)?.msgId;
    const message: ExceptionMessage = (exception as any)?.message;
    if (message === ExceptionMessage.resetMfaRequested) {
      dispatch(resetRequestedException());
    } else {
      setErrorMessage({
        tKey: getErrorI18n(msgId, message)
      });
    }
  };

  const submitLoginHandler = useCallback(
    async ({ username, password }: FormValue) => {
      try {
        setPending(() => true);
        setErrorMessage(() => null);
        const { mfaStatus, mfaSecretQR, mfaSecret } = await login(
          username,
          password
        );
        onUpdateMfaStatus(mfaStatus);
        if (mfaStatus === MfaStatus.ENABLED) {
          dispatch(loginRequriesMfa({ username }));
        } else if (mfaStatus === MfaStatus.PENDING) {
          dispatch(
            requiresSetup({
              username,
              secretQr: mfaSecretQR ?? '',
              secretString: mfaSecret ?? ''
            })
          );
        } else {
          await onLoggedIn();
        }
      } catch (exception) {
        handleException(exception as Error | BackendApiException);
      } finally {
        setPending(() => false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onLoggedIn, onUpdateMfaStatus]
  );

  useEffect(() => {
    if (mfaIsSuccessful) {
      onUpdateMfaStatus(MfaStatus.ENABLED);
      onLoggedIn().catch(e => handleException(e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mfaIsSuccessful]);

  return !mfaResetRequested ? (
    <ScaffoldContent
      title={t('features.Public.Login.text.login', {
        productName: process.env.PRODUCT_NAME
      })}
    >
      {isIE() && <Alert type="warning" message={t('warning.IEWarning')} />}
      {errorMessage && (
        <Alert
          type="error"
          message={t(errorMessage.tKey, errorMessage.tParams)}
        />
      )}

      <Form
        value={value}
        disabled={pending}
        validate="change"
        onChange={nextValue => {
          setValue(nextValue);
        }}
        onSubmit={({ value: nextValue }) => {
          submitLoginHandler(nextValue);
        }}
      >
        <Field
          input={{
            type: FormFieldType.TextInput,
            name: 'username',
            label: t('common.label.email', {
              context: authTranslationContextType
            }),
            placeholder: t('placeholder.email', {
              context: authTranslationContextType
            }),
            validate: username => {
              if (isEmpty(username))
                return t('validation:emailRequired', {
                  context: authTranslationContextType
                });
              if (
                !isValid(ValidationPattern.Email, username) &&
                authMode !== AuthMode.OPENLDAP
              )
                return t('validation:emailInvalid');
              return undefined;
            },
            autoFocus: true,
            'data-testid': 'username'
          }}
        />
        <Field
          input={{
            type: FormFieldType.PasswordInput,
            name: 'password',
            label: t('common.label.password'),
            placeholder: t('features.Public.Login.placeholder.enterPassword'),
            validate: password =>
              isEmpty(password) ? t('validation:passwordRequired') : undefined,
            'data-testid': 'password'
          }}
        />
        <Button
          primary
          alignSelf="start"
          label={t('common.button.login')}
          disabled={pending}
          type="submit"
        />
      </Form>

      <LoginLinks />
    </ScaffoldContent>
  ) : null;
}

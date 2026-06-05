import React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { OneModal } from '@contour/ui-templates';
import { Box, Text, Button } from '@contour/ui-templates/components';
import { isValid, ValidationPattern } from 'src/appv2/utils/validation/regex';
import { Field } from './Field';

export type MfaVerifyModalProps = {
  disabled?: boolean;
  isOtpOptional?: boolean;
  errorMessage?: string;
  onSubmitOTP: (otp?: string) => void;
  onCancel: () => void;
  onResetMFARequested?: () => void;
};

export function MfaVerifyModal({
  isOtpOptional,
  disabled,
  errorMessage,
  onCancel,
  onResetMFARequested,
  onSubmitOTP
}: MfaVerifyModalProps) {
  const { t } = useTranslation();
  const [otp, setOTP] = useState('');

  return (
    <OneModal defaultOpen>
      {{
        header: t('components.MFA.OTPVerificationModal.title'),
        body: (
          <Box gap="medium">
            <Text size="xsmall">
              {t('components.MFA.OTPVerificationModal.description')}
            </Text>
            <Field
              disabled={disabled}
              error={!!errorMessage}
              errorIcon="label"
              errorMessage={errorMessage}
              label={t('components.MFA.label.authenticationCode')}
              ref={ref => ref && ref.focus()}
              placeholder="Code"
              value={otp}
              onChange={e => {
                if (
                  e.target.value.length === 0 ||
                  isValid(ValidationPattern.OTPUserInput, e.target.value)
                ) {
                  setOTP(e.target.value);
                }
              }}
              maxLength={6}
            />
            {isOtpOptional && (
              <Text size="xsmall">
                {t(
                  'components.MFA.OTPVerificationModal.ifNotConfigured.description'
                )}
              </Text>
            )}
            <Box align="stretch" direction="row" gap="medium" justify="end">
              <Button disabled={disabled} plain onClick={onCancel}>
                <Text color="brand" weight="bold">
                  {t('common.button.cancel')}
                </Text>
              </Button>
              <Button
                disabled={disabled}
                label={t('common.button.submit')}
                onClick={() => {
                  onSubmitOTP(otp);
                }}
                primary
              />
            </Box>
            {onResetMFARequested && (
              <Box direction="row" align="center" justify="between">
                <Box>
                  <Text color="light-gray" size="xsmall">
                    {t(
                      'components.MFA.OTPVerificationModal.footer.text.lostDevice'
                    )}
                  </Text>
                </Box>
                <Button disabled={disabled} onClick={onResetMFARequested}>
                  <Box>
                    <Text color="brand" size="xsmall">
                      {t(
                        'components.MFA.OTPVerificationModal.footer.button.requestAccountReset'
                      )}
                    </Text>
                  </Box>
                </Button>
              </Box>
            )}
          </Box>
        )
      }}
    </OneModal>
  );
}

export default MfaVerifyModal;

import React, { useRef, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';
import { OneModal } from '@contour/ui-templates';
import { Box, Button, Text } from '@contour/ui-templates/components';
import QR from 'src/appv2/components/QR';
import { isValid, ValidationPattern } from 'src/appv2/utils/validation/regex';
import { Field } from './Field';

const StepList = styled.ol`
  width: 100%;
  color: #4a4a4a;
  line-height: 1.67;
  list-style: decimal;
  ${({ theme }) => css`
    font-size: ${theme.text?.xsmall?.size};
  `}
`;

export type MfaSetupModalProps = {
  disabled?: boolean;
  errorMessage?: string;
  mfaSecretQR: string;
  mfaSecretString: string;
  onSubmit: (token: string) => void;
  onCancel: () => void;
};

export const MfaSetupModal = ({
  disabled,
  errorMessage,
  mfaSecretQR,
  mfaSecretString,
  onSubmit,
  onCancel
}: MfaSetupModalProps) => {
  const cancelled = useRef(false);
  useEffect(() => {
    cancelled.current = false;
    return () => {
      cancelled.current = true;
    };
  });
  const { t } = useTranslation();
  const [totp, setTOTP] = useState('');
  return (
    <OneModal defaultOpen containerProps={{ width: 'large' }}>
      {{
        header: t('components.MFA.SetupMFAModal.title'),
        body: (
          <Box gap="small">
            <Box gap="small">
              <Text size="small">
                {t('components.MFA.SetupMFAModal.description.part1')}
              </Text>
              <Text size="small">
                {t('components.MFA.SetupMFAModal.description.part2')}
              </Text>
            </Box>
            <Box align="start" direction="row" flex justify="between">
              <QR
                flex={{ grow: 1, shrink: 1 }}
                alt="qr-code"
                src={`data:image/png;base64,${mfaSecretQR}`}
              />
              <Box
                align="start"
                flex={{ grow: 2, shrink: 2 }}
                pad={{ left: 'medium' }}
              >
                <StepList>
                  <li>
                    {t(
                      'components.MFA.SetupMFAModal.description.instruction.step1'
                    )}
                  </li>
                  <li>
                    <Trans
                      i18nKey="components.MFA.SetupMFAModal.description.instruction.step2"
                      values={{ mfaSecretString }}
                      components={{ strong: <strong /> }}
                    >
                      Scan the QR code or Enter the key{' '}
                      <strong>{'{{mfaSecretString}}'}</strong> on your app
                    </Trans>
                  </li>
                  <li>
                    {t(
                      'components.MFA.SetupMFAModal.description.instruction.step3'
                    )}
                  </li>
                </StepList>
              </Box>
            </Box>
            <Field
              disabled={disabled}
              label={t('components.MFA.label.authenticationCode')}
              error={!!errorMessage}
              errorIcon="label"
              errorMessage={errorMessage}
              maxLength={6}
              onChange={e => {
                isValid(ValidationPattern.OTPUserInput, e.target.value) &&
                  setTOTP(e.target.value);
              }}
              placeholder="Code"
              value={totp}
            />
            <Box align="center" direction="row" gap="small" justify="end">
              <Button disabled={disabled} plain onClick={onCancel}>
                <Text color="brand" weight="bold">
                  {t('common.button.cancel')}
                </Text>
              </Button>
              <Button
                disabled={disabled}
                label={t('common.button.submit')}
                primary
                onClick={() => {
                  onSubmit(totp);
                }}
              />
            </Box>
          </Box>
        )
      }}
    </OneModal>
  );
};

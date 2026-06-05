import React, { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { httpService, loadingService, userService } from '../../services';
import FieldHintIcon from '../Common/FieldHintIcon';
import { ModalContainer } from '../Common/Modal/Elements';

const SetupMFAModal = ({
  mfaSecretQR,
  mfaSecretString,
  onSetupSuccess,
  onCancel
}) => {
  const { t } = useTranslation();
  const [totp, setTOTP] = useState('');
  const [error, setError] = useState(null);
  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (totp && !/^\d{6}$/.test(totp)) {
      setError('common.error.unauthenticatedCode');
      return;
    }

    if (totp && parseInt(totp)) {
      try {
        loadingService.show();
        await httpService.confirmMFASetup({ totp: parseInt(totp) });
        loadingService.hide();

        if (!userService.isMFAEnabled()) {
          sessionStorage.setItem('mfaStatus', 'ENABLED');
        }
        onSetupSuccess();
      } catch (e) {
        loadingService.hide();
        if (e.msgId === 'user.TOTP.invalid') {
          setError('common.error.unauthenticatedCode');
        } else if (
          e.msgId === '' &&
          !e.message.includes('Failed requirement')
        ) {
          setError('common.error.unauthenticatedCode');
        } else {
          setError(e.msgId || e.message);
        }
      }
    } else {
      setError('common.error.authenticationCodeRequired');
    }
  };

  const onKeyPress = event => {
    const keyCode = event.keyCode || event.which;
    const keyValue = String.fromCharCode(keyCode);
    if (!/^\d+$/.test(keyValue)) event.preventDefault();
  };

  return (
    <ModalContainer>
      <h2 className="modal-title mt-10 mb-20">
        {t('components.MFA.SetupMFAModal.title')}
      </h2>
      <form onSubmit={handleSubmit}>
        <ModalDescription>
          <p className="mb-20">
            {t('components.MFA.SetupMFAModal.description.part1')}
          </p>
          <p>{t('components.MFA.SetupMFAModal.description.part2')}</p>
        </ModalDescription>
        <div className="is-flex">
          <div className="vt-col is-4">
            <div className="pr-8">
              <QR src={`data:image/png;base64,${mfaSecretQR}`} />
            </div>
          </div>
          <div className="vt-col is-8 is-text-xs">
            <StepList>
              <li className="modal-text-content mb-20">
                {t(
                  'components.MFA.SetupMFAModal.description.instruction.step1'
                )}
              </li>
              <li className="modal-text-content mb-20">
                <Trans
                  i18nKey="components.MFA.SetupMFAModal.description.instruction.step2"
                  values={{ mfaSecretString }}
                  components={{ strong: <strong /> }}
                >
                  Scan the QR code or Enter the key{' '}
                  <strong>{'{{mfaSecretString}}'}</strong> on your app
                </Trans>
              </li>
              <li className="modal-text-content mb-20">
                {t(
                  'components.MFA.SetupMFAModal.description.instruction.step3'
                )}
              </li>
            </StepList>
          </div>
        </div>
        <FieldContainer className="mt-10">
          <Label>{t('components.MFA.label.authenticationCode')}</Label>
          {error && <FieldHintIcon type="danger" />}
          <input
            onKeyPress={onKeyPress}
            placeholder="Code"
            className={`vt-input modal-input ${error ? 'is-error' : ''}`}
            value={totp}
            onChange={e => setTOTP(e.target.value)}
            maxLength={6}
          />
          <span className="is-text-danger is-text-xs mt-5 is-block">
            {t(error)}
          </span>
        </FieldContainer>

        <ModalFooter>
          <div className="vt-col is-12 text-right">
            <button type="button" className="vt-btn is-link" onClick={onCancel}>
              {t('common.button.cancel')}
            </button>
            <button type="submit" className="vt-btn is-primary">
              {t('common.button.submit')}
            </button>
          </div>
        </ModalFooter>
      </form>
    </ModalContainer>
  );
};

const ModalDescription = styled.div`
  font-size: 12px;
  line-height: 1.67;
  margin-bottom: 50px;
`;

const ModalFooter = styled.div`
  margin: 30px 0 70px;
`;

const Label = styled.label`
  color: #757575;
  padding: 8px 0;
  display: block;
  font-size: 12px;
`;

const StepList = styled.ul`
  list-style: decimal;
  color: #4a4a4a;
  line-height: 1.67;
`;

const QR = styled.img`
  width: 100%;
  border: 1px solid #858585;
  border-radius: 6px;
`;

const FieldContainer = styled.div`
  position: relative;
  .lc-form-label-alert {
    top: 5px;
    right: 0;
  }
`;

export default SetupMFAModal;

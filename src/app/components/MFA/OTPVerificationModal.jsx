import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { httpService, loadingService } from '../../services';
import FieldHintIcon from '../Common/FieldHintIcon';

const OTPVerificationModal = ({
  username,
  onSubmitOTP,
  onSuccess,
  onError,
  onCancel,
  onResetMFARequested
}) => {
  const { t } = useTranslation();
  const [otp, setOTP] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (otp && !/^\d{6}$/.test(otp)) {
      setError('common.error.unauthenticatedCode');
      return;
    }

    if (otp && parseInt(otp)) {
      try {
        loadingService.show();
        const res = await onSubmitOTP(parseInt(otp));
        loadingService.hide();
        onSuccess(res);
      } catch (e) {
        loadingService.hide();
        if (e.msgId === 'user.TOTP.invalid') {
          setError('common.error.unauthenticatedCode');
        } else if (
          e.msgId === '' &&
          !e.message.includes('Failed requirement')
        ) {
          setError('common.error.unauthenticatedCode');
        } else if (e.error === 500) {
          setError('common.error.unauthenticatedCode');
        } else {
          onError(e);
        }
      }
    } else {
      setError('common.error.authenticationCodeRequired');
    }
  };

  const requestResetMFA = async () => {
    try {
      loadingService.show();
      await httpService.requestResetMFA(username);
      loadingService.hide();
      onResetMFARequested();
    } catch (error) {
      loadingService.hide();
      setError(error.message);
    }
  };

  const onKeyPress = event => {
    const keyCode = event.keyCode || event.which;
    const keyValue = String.fromCharCode(keyCode);
    if (!/^\d+$/.test(keyValue)) event.preventDefault();
  };

  return (
    <ModalContainer>
      <ModalHeader>
        {t('components.MFA.OTPVerificationModal.title')}
      </ModalHeader>
      <form onSubmit={handleSubmit}>
        <div className="mb-20 mt-10">
          <ModalDescription>
            {t('components.MFA.OTPVerificationModal.description')}
          </ModalDescription>
        </div>
        <FieldContainer>
          <Label className="is-text-xs">
            {t('components.MFA.label.authenticationCode')}
          </Label>
          {error && <FieldHintIcon type="danger" />}
          <input
            onKeyPress={onKeyPress}
            placeholder="Code"
            className={`vt-input modal-input ${error ? 'is-error' : ''}`}
            value={otp}
            onChange={e => setOTP(e.target.value)}
            maxLength={6}
          />
          <span className="is-text-danger is-text-xs mt-5 is-block">
            {t(error)}
          </span>
        </FieldContainer>

        <ModalListButton>
          <div className="vt-col is-12 text-right">
            <button type="button" className="vt-btn is-link" onClick={onCancel}>
              {t('common.button.cancel')}
            </button>
            <button
              type="submit"
              className="vt-btn is-primary"
              onClick={handleSubmit}
            >
              {t('common.button.submit')}
            </button>
          </div>
        </ModalListButton>
        {username && (
          <ModalFooter className="mt-20">
            <span className="is-text-xs">
              {t('components.MFA.OTPVerificationModal.footer.text.lostDevice')}
            </span>
            <ModalButton
              type="button"
              className="vt-btn is-link"
              onClick={requestResetMFA}
            >
              {t(
                'components.MFA.OTPVerificationModal.footer.button.requestAccountReset'
              )}
            </ModalButton>
          </ModalFooter>
        )}
      </form>
    </ModalContainer>
  );
};

const ModalDescription = styled.p`
  font-size: 12px;
  line-height: 1.67;
`;

const ModalContainer = styled.div`
  max-width: 400px;
  color: #4a4a4a;
  padding: 30px 40px;
  background: white;
  border-radius: 12px;
`;

const ModalHeader = styled.div`
  font-size: 20px;
  margin-bottom: 24px;
  font-weight: 700;
`;

const ModalListButton = styled.div`
  margin-top: 90px;
`;

const ModalFooter = styled.div`
  justify-content: flex-end;
  display: flex;
  align-items: center;
  color: #bbbbbb;
`;

const FieldContainer = styled.div`
  position: relative;
  .lc-form-label-alert {
    top: 5px;
    right: 0;
  }
`;

const Label = styled.label`
  color: #757575;
  padding: 8px 0;
  display: block;
`;

const ModalButton = styled.button`
  font-size: 12px;
  padding: 0;
`;

export default OTPVerificationModal;

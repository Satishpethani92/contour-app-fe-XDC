import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

const Icon = styled.span`
  display: inline-block;
  background-color: #f7a753;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  position: relative;
  svg {
    fill: #fff;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) rotate(180deg);
  }
`;

const ConfirmResetMFAContainer = ({ user, onConfirm, onCancel, error }) => {
  const { t } = useTranslation();
  const { email, displayName } = user;
  return (
    <Container>
      <h2 className="modal-title mb-20">
        <Icon>
          <SVG src="/assets/svgs/alert.svg" />
        </Icon>
        <span>{t('components.MFA.label.resetMFA')}</span>
      </h2>
      <Description className="mt-10 mb-20">
        <Trans
          i18nKey="components.MFA.AddMFAResetRequestModal.ConfirmResetMFAContainer.description.part1"
          email={email}
          displayName={displayName}
        >
          An email will be sent to <strong>{{ email }}</strong> with
          instructions for {{ displayName }} to reset MFA.
        </Trans>
        <p>
          {t(
            'components.MFA.AddMFAResetRequestModal.ConfirmResetMFAContainer.description.part2'
          )}
        </p>
      </Description>
      <span className="is-text-danger is-text-xs mt-5 is-block">{error}</span>
      <div className="text-right">
        <button
          data-testid="cancelMFARequest"
          className="vt-btn is-link has-border-none"
          onClick={onCancel}
        >
          {t('common.button.no')}
        </button>
        <button
          data-testid="confirmMFARequest"
          className="vt-btn is-primary has-border-none"
          onClick={onConfirm}
        >
          {t('common.button.yes')}
        </button>
      </div>
    </Container>
  );
};

const Container = styled.div`
  width: 480px;
  color: #4a4a4a;
  padding: 24px 28px;
  background: white;
  border-radius: 12px;
`;

const Description = styled.div`
  color: #4a4a4a;
  padding: 0 16px;
  line-height: 1.43;
  font-size: 12px;
`;

export default ConfirmResetMFAContainer;

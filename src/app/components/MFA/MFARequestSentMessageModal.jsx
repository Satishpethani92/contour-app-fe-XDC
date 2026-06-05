import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

const MFARequestSentMessageModal = ({ onConfirm }) => {
  const { t } = useTranslation();

  return (
    <ModalContainer>
      <ModalHeader>{t('common.text.mfaRequestSent')}</ModalHeader>
      <div className="mb-20 mt-10">
        <ModalDescription>
          {t('common.text.requestSentToAdmin')}
        </ModalDescription>
        <ModalDescription>
          {t('common.text.emailNotification')}
        </ModalDescription>
        <ModalDescription className="mt-10">
          {t('common.text.contactCompanyAdminForUpdates')}
        </ModalDescription>
      </div>

      <ModalListButton>
        <div className="vt-col is-12 text-right">
          <button
            type="submit"
            className="vt-btn is-primary"
            onClick={onConfirm}
          >
            {t('common.button.ok')}
          </button>
        </div>
      </ModalListButton>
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

export default MFARequestSentMessageModal;

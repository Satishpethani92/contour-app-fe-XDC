import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  AlertIcon,
  Button,
  Header,
  HeaderItem,
  Content,
  ModalContainer
} from './Elements';

const TemplateNotFoundModal = ({ closeModal, onConfirmationButtonClick }) => {
  const { t } = useTranslation();
  const handleOKButtonClick = () => {
    onConfirmationButtonClick();
    closeModal();
  };
  return (
    <ModalContainer>
      <Header>
        <HeaderItem>
          <AlertIcon />
        </HeaderItem>
        <HeaderItem>
          {t(
            'components.Common.Modal.TemplateNotFoundModal.text.templateNotFound.header'
          )}
        </HeaderItem>
      </Header>
      <Content>
        {t(
          'components.Common.Modal.TemplateNotFoundModal.text.templateNotFound.content'
        )}
      </Content>
      <Button onClick={handleOKButtonClick} className="vt-btn is-primary">
        {t('common.button.ok')}
      </Button>
    </ModalContainer>
  );
};

export default TemplateNotFoundModal;

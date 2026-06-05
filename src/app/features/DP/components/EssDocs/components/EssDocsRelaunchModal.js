import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

const EssDocsRelaunchModal = ({ onRelaunch, onBack }) => {
  const { t } = useTranslation();
  return (
    <ModalContainer>
      <div>
        {t(
          'features.DP.EssDocs.components.EssDocsRelaunchModal.text.relaunchModalDescription'
        )}
      </div>

      <ModalFooter>
        <Button className="has-margin-right" type="button" onClick={onBack}>
          {t('common.button.back')}
        </Button>
        <Button type="button" isPrimary onClick={onRelaunch}>
          {t('common.button.relaunch')}
        </Button>
      </ModalFooter>
    </ModalContainer>
  );
};

const ModalContainer = styled.div`
  max-width: 500px;
  color: #ffffff;
  text-align: center;
  line-height: 1.43;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 24px;
`;

const Button = styled.button`
  padding: 16px;
  border-radius: 6px;

  font-size: 16px;
  font-weight: bold;
  line-height: normal;
  text-align: center;
  color: ${props => (props.isPrimary ? '#4a4a4a' : '#ffffff')};
  background-color: ${props => props.isPrimary && '#ffffff'};
  box-shadow: ${props => props.isPrimary && '0 0 5px 1px rgba(0, 0, 0, 0.2)'};
`;

export default EssDocsRelaunchModal;

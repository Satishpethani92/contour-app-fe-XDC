import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { TextMd } from '../styled/Texts';

export const ReloadPanel = ({ errorMessage, onClick }) => {
  const { t } = useTranslation();
  return (
    <>
      <StyledReloadPanel>
        <h2>{t('common.label.error')}</h2>
        <TextMd>{errorMessage}</TextMd>
        <StyedIcon src="/assets/icons/autorenew.png" onClick={onClick} />
      </StyledReloadPanel>
    </>
  );
};

const StyledReloadPanel = styled.div`
  padding: 25px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
`;

const StyedIcon = styled.img`
  cursor: pointer;
`;

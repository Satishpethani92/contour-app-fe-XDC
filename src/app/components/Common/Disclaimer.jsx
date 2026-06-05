import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

const Disclaimer = () => {
  const { t } = useTranslation();

  return (
    <Container data-testid="Disclaimer">
      {t('common.Disclaimer.text.legalDisclaimer')}
    </Container>
  );
};

const Container = styled.div`
  padding: 0 32px;
  font-size: 14px;
  line-height: 1.43;
`;

export default Disclaimer;

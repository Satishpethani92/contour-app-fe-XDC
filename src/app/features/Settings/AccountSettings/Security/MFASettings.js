import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { httpService, loadingService } from 'Services';
import styled from 'styled-components';

import Button from '../../../../components/Common/Button';
import { mfaService } from '../../../../services/mfa.service';
import { Title, ButtonWrapper } from '../../components/Elements';
import { StatusWrapper } from '../components/Elements';

const MFASettings = ({ isMFAEnabled }) => {
  const [errorMessage, setErrorMessage] = useState();

  const { t } = useTranslation();

  const resetMFA = async () => {
    let response;
    setErrorMessage('');

    loadingService.show();
    try {
      response = await httpService.resetSelfMFA();
    } catch (err) {
      setErrorMessage(err.message || JSON.stringify(err, null, 2));
    }
    loadingService.hide();

    try {
      await mfaService.launchSetupMFAModal(response);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  return isMFAEnabled ? (
    <>
      <Section>
        <Title>{t('features.UserProfile.PasswordSettings.label.mfa')}</Title>
        <StatusTitle>{t('common.label.status')}</StatusTitle>
        <SecurityRow>
          <StatusWrapper>
            <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
            <span>{t('common.label.enabled')}</span>
          </StatusWrapper>
        </SecurityRow>
        <SecurityDescription>
          {t('common.text.mfaDescription')}
        </SecurityDescription>
        {errorMessage && (
          <div className="lc-form-row">
            <div className="vt-col is-12">
              <span className="is-text-danger">{errorMessage}</span>
            </div>
          </div>
        )}
      </Section>
      <ButtonWrapper>
        <Button onClick={resetMFA}>{t('common.button.resetMfa')}</Button>
      </ButtonWrapper>
    </>
  ) : null;
};

const Section = styled.div`
  margin: 40px 90px 32px 32px;
`;

const StatusTitle = styled.div`
  font-size: 12px;
  color: #858585;
`;

const SecurityRow = styled.div`
  font-weight: 500;
  box-shadow: inset 0 -3px 0 0 #dde3e8;
  padding: 10px 0;
  font-size: 14px;
`;

const SecurityDescription = styled.div`
  padding: 16px 12px 16px 0;
  line-height: 1.43;
  font-size: 14px;
`;

export default MFASettings;

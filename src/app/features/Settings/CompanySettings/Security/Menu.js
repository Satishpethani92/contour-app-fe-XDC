import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { httpService } from 'Services';
import styled from 'styled-components';

import NavLink from '../../../../components/Common/NavLink';
import { Arrow, Title } from '../../components/Elements';
import { StatusWrapper, Wrapper } from '../components/Elements';

import { MFA_SETTINGS_STATUS } from './MFA/components/constants';

const Menu = () => {
  const [mfaStatus, setMFAStatus] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  const refreshCounter = 0;

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    (async () => {
      try {
        const mfaStatus = await httpService.getMFAStatus();

        if (!isCancelled) {
          setMFAStatus(mfaStatus);
          setIsLoading(false);
        }
      } catch (e) {
        console.error(e);
        setIsLoading(false);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [refreshCounter]);

  let convertedMFAStatus;

  if (mfaStatus) {
    if (mfaStatus.proposed) {
      convertedMFAStatus =
        mfaStatus.proposed === MFA_SETTINGS_STATUS.DISABLE
          ? MFA_SETTINGS_STATUS.PENDING_DISABLE
          : MFA_SETTINGS_STATUS.PENDING_ENABLE;
    } else {
      convertedMFAStatus =
        mfaStatus.existing === MFA_SETTINGS_STATUS.DISABLE
          ? MFA_SETTINGS_STATUS.DISABLE
          : MFA_SETTINGS_STATUS.ENABLE;
    }
  }

  return isLoading ? null : (
    <Wrapper>
      <StyledTitle>
        {t('features.Settings.CompanySettings.button.securitySettings')}
      </StyledTitle>
      <Row to="/ui/company/security/mfa">
        <PageInfo>
          <PageHeader>
            {t('features.UserProfile.PasswordSettings.label.mfa')}
          </PageHeader>
          <PageDescription>
            {t(
              'features.Settings.CompanySettings.Security.Menu.description.mfa'
            )}
          </PageDescription>
        </PageInfo>
        <PageStatus>
          <div>{t('common.label.status')}</div>
          {convertedMFAStatus === MFA_SETTINGS_STATUS.ENABLE ? (
            <StyledStatusWrapper>
              <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
              <span>{t('common.label.enabled')}</span>
            </StyledStatusWrapper>
          ) : convertedMFAStatus === MFA_SETTINGS_STATUS.DISABLE ? (
            <StyledStatusWrapper>
              <SVG src="/assets/svgs/forbidden-12-px.svg" />
              <span>{t('common.label.disabled')}</span>
            </StyledStatusWrapper>
          ) : convertedMFAStatus === MFA_SETTINGS_STATUS.PENDING_ENABLE ? (
            <StyledStatusWrapper status="PENDING">
              {t(
                'features.Settings.CompanySettings.Security.components.AuthenticationStatus.label.pendingActivation'
              )}
            </StyledStatusWrapper>
          ) : convertedMFAStatus === MFA_SETTINGS_STATUS.PENDING_DISABLE ? (
            <StyledStatusWrapper status="PENDING">
              {t(
                'features.Settings.CompanySettings.Security.components.AuthenticationStatus.label.pendingDeactivation'
              )}
            </StyledStatusWrapper>
          ) : null}
        </PageStatus>
        <ArrowWrapper>
          <Arrow />
        </ArrowWrapper>
      </Row>
    </Wrapper>
  );
};

const ArrowWrapper = styled.div`
  width: 10%;
  position: relative;
  ${Arrow} {
    position: absolute;
    right: 0;
    top: 14px;
    border-width: 2px;
  }
`;

const StyledStatusWrapper = styled(StatusWrapper)`
  font-size: 14px !important;
`;

const StyledTitle = styled(Title)`
  margin: 12px 90px 0;
`;

const Row = styled(NavLink)`
  display: flex;
  padding: 42px 90px;
  box-shadow: inset 0 -2px 0 0 #e4e8eb;
`;

const PageInfo = styled.div`
  width: 70%;
`;

const PageHeader = styled.div`
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 8px;
`;

const PageDescription = styled.div`
  color: #858585;
  font-size: 12px;
`;

const PageStatus = styled.div`
  width: 20%;
  > div {
    color: #858585;
    font-size: 12px;
    margin-bottom: 8px;
  }
`;

export default Menu;

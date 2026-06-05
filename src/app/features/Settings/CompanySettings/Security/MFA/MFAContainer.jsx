import { get } from 'lodash';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Accordion from '../../../../../components/Common/Accordion';
import BaseHint from '../../../../../components/Common/BaseHint';
import Notification from '../../../../../components/Common/notification/Notification';
import { userService } from '../../../../../services';
import { HintWrapper } from '../../components/CompanySettingsHint';
import DetailHeader from '../../components/DetailHeader';
import { Wrapper, Title } from '../../components/Elements';
import { Container } from '../components/Elements';

import MFAResetRequestList from './components/MFAResetRequestList';
import MFASettings from './components/MFASettings';

const MFAContainer = () => {
  const { t } = useTranslation();
  const [error, setError] = useState();
  const [isMFAEnabled, setIsMFAEnabled] = useState(userService.isMFAEnabled);

  return (
    <Wrapper disabledVerticalPadding>
      <DetailHeader
        title={
          'features.UserManagement.Security.SecuritySettingsDetail.label.mfaSettings'
        }
      />
      <div className="has-padding">
        {error && (
          <Notification type="danger" className="no-print">
            {get(error, 'message')}
          </Notification>
        )}

        <HintWrapper>
          <BaseHint
            message={'common.Hint.text.mfaSecuritySettings'}
            showCloseButton={false}
          />
        </HintWrapper>
        <Container>
          <Title>
            {t(
              'features.UserManagement.Security.SecuritySettingsDetail.label.mfaSettings'
            )}
          </Title>
          <MFASettings
            onIsMFAEnabledChange={setIsMFAEnabled}
            onError={setError}
          />
          {isMFAEnabled && (
            <Accordion
              header={
                'features.UserManagement.Security.SecuritySettingsDetail.label.mfaResetRequest'
              }
            >
              <SectionBody>
                <SectionBodyRow>
                  <MFAResetRequestList onError={setError} />
                </SectionBodyRow>
              </SectionBody>
            </Accordion>
          )}
        </Container>
      </div>
    </Wrapper>
  );
};

const SectionBody = styled.div`
  padding-top: 16px;
`;

const SectionBodyRow = styled.div`
  padding: 0 24px;
  margin-bottom: 12px;
`;

export default MFAContainer;

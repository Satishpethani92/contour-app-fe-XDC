import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Loader from '../../../../../../../components/Common/Loader';
import {
  httpService,
  loadingService,
  userService
} from '../../../../../../../services';
import { MFA_SETTINGS_STATUS, mfaSettingsActions } from '../constants';

import MFASettingsAction from './MFASettingsAction';

const mfaStatusToI18nKeyMap = status => {
  switch (status) {
    case MFA_SETTINGS_STATUS.ENABLE:
    case MFA_SETTINGS_STATUS.PENDING_DISABLE:
      return 'common.label.enabled';
    case MFA_SETTINGS_STATUS.DISABLE:
    case MFA_SETTINGS_STATUS.PENDING_ENABLE:
      return 'common.label.disabled';
  }
};

const mfaPendingStatusToI18nKeyMap = status => {
  switch (status) {
    case MFA_SETTINGS_STATUS.PENDING_ENABLE:
      return 'features.UserManagement.Security.components.MFASettings.label.requestedToEnable';
    case MFA_SETTINGS_STATUS.PENDING_DISABLE:
      return 'features.UserManagement.Security.components.MFASettings.label.requestedToDisable';
  }
};

const MFASettings = ({ onError, onIsMFAEnabledChange }) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [mfaStatus, setMFAStatus] = useState();
  const [pendingAction, setPendingAction] = useState();
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [disabled, setDisabled] = useState(!userService.isSuperAdmin());

  useEffect(() => {
    let isCancelled = false;

    const fetchMFAStatus = async () => {
      let status;
      setIsLoading(true);

      try {
        const { existing, proposed, createdBy } =
          await httpService.getMFAStatus();
        if (
          !userService.isMFAEnabled() &&
          existing === MFA_SETTINGS_STATUS.ENABLE
        ) {
          onIsMFAEnabledChange(true);
        }
        if (
          userService.isMFAEnabled() &&
          existing === MFA_SETTINGS_STATUS.DISABLE
        ) {
          onIsMFAEnabledChange(false);
        }
        status = existing;
        if (proposed === MFA_SETTINGS_STATUS.ENABLE) {
          status = MFA_SETTINGS_STATUS.PENDING_ENABLE;
        } else if (proposed === MFA_SETTINGS_STATUS.DISABLE) {
          status = MFA_SETTINGS_STATUS.PENDING_DISABLE;
        }
        if (proposed && createdBy === userService.getScopedId()) {
          setDisabled(true);
        }
      } catch (e) {
        console.error(e);
      }

      if (!isCancelled) {
        setMFAStatus(status);
        setIsLoading(false);
      }
    };

    fetchMFAStatus();

    return () => {
      isCancelled = true;
    };
  }, [refreshCounter, onIsMFAEnabledChange]);

  const handleConfirm = async () => {
    loadingService.show();

    try {
      onError(null);

      const fn = mfaSettingsActions[pendingAction];
      if (typeof fn === 'function') {
        await fn();
        setPendingAction(null);
        setRefreshCounter(counter => counter + 1);
      }
    } catch (e) {
      onError(e);
    }

    loadingService.hide();
  };
  const mftPendingStatus = t(mfaPendingStatusToI18nKeyMap(mfaStatus));

  return (
    <Loader isLoading={isLoading}>
      <div>{t('common.label.status')}</div>
      <Status>
        <div className="is-strong is-text-sm">
          {t(mfaStatusToI18nKeyMap(mfaStatus))}
          {mftPendingStatus && (
            <span className="is-normal"> {mftPendingStatus}</span>
          )}
        </div>
      </Status>
      <Description>{t('common.text.mfaDescription')}</Description>
      <ButtonWrapper>
        {!disabled && (
          <MFASettingsAction
            mfaStatus={mfaStatus}
            pendingAction={pendingAction}
            onAction={setPendingAction}
            onCancel={() => setPendingAction(null)}
            onConfirm={handleConfirm}
          />
        )}
      </ButtonWrapper>
    </Loader>
  );
};

const Status = styled.div`
  font-weight: bold;
  box-shadow: inset 0 -3px 0 0 #dde3e8;
  padding: 10px 0;
  justify-content: space-between;
  align-items: center;
  display: flex;
  min-height: 50px;
`;

const Description = styled.div`
  padding: 16px 12px 16px 0;
  line-height: 1.43;
  font-size: 14px;
`;

const ButtonWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  margin: 24px 0;
`;

export default MFASettings;

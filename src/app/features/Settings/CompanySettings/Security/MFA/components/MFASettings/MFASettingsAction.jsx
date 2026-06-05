import React from 'react';
import { useTranslation } from 'react-i18next';

import { userService } from '../../../../../../../services';
import CompanySettingsButton from '../../../../components/CompanySettingsButton';
import { MFA_SETTINGS_ACTION_TYPE, MFA_SETTINGS_STATUS } from '../constants';

const MFASettingsAction = ({
  mfaStatus,
  pendingAction,
  onAction,
  onConfirm,
  onCancel
}) => {
  const { t } = useTranslation();
  if (userService.canEditUserRole() === false) {
    return null;
  }

  if (pendingAction) {
    return (
      <>
        <CompanySettingsButton
          data-testid="cancel"
          onClick={onCancel}
          secondary
        >
          {t('common.button.cancel')}
        </CompanySettingsButton>
        <CompanySettingsButton data-testid="confirm" onClick={onConfirm}>
          {t('common.button.confirm')}
        </CompanySettingsButton>
      </>
    );
  }

  switch (mfaStatus) {
    case MFA_SETTINGS_STATUS.ENABLE:
      return (
        <CompanySettingsButton
          data-testid="disableMFA"
          onClick={() => onAction(MFA_SETTINGS_ACTION_TYPE.DISABLE)}
        >
          {t('common.button.disable')}
        </CompanySettingsButton>
      );
    case MFA_SETTINGS_STATUS.DISABLE:
      return (
        <CompanySettingsButton
          data-testid="enableMFA"
          onClick={() => onAction(MFA_SETTINGS_ACTION_TYPE.ENABLE)}
        >
          {t('common.button.enable')}
        </CompanySettingsButton>
      );
    case MFA_SETTINGS_STATUS.PENDING_ENABLE:
    case MFA_SETTINGS_STATUS.PENDING_DISABLE:
      return (
        <>
          <CompanySettingsButton
            data-testid="rejectRequest"
            secondary
            onClick={() => onAction(MFA_SETTINGS_ACTION_TYPE.REJECT)}
          >
            {t('common.button.reject')}
          </CompanySettingsButton>
          <CompanySettingsButton
            data-testid="approveRequest"
            onClick={() => onAction(MFA_SETTINGS_ACTION_TYPE.APPROVE)}
          >
            {t('common.button.approve')}
          </CompanySettingsButton>
        </>
      );

    default:
      return null;
  }
};

export default MFASettingsAction;

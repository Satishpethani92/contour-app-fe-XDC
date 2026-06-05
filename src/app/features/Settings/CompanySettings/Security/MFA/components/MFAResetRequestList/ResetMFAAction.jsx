import React from 'react';
import { useTranslation } from 'react-i18next';

import { MFA_STATUS } from '../../../../../../../constant/auth';
import { userService } from '../../../../../../../services';
import { RESET_MFA_ACTION_TYPE } from '../constants';

const ResetMFAAction = ({
  requestIndex,
  request,
  onAction,
  onConfirm,
  onCancel
}) => {
  const { t } = useTranslation();
  if (request.pendingAction) {
    return (
      <>
        <button
          data-testid="cancelMFARequest"
          className="vt-btn is-link has-border-none"
          onClick={() => onCancel(requestIndex)}
        >
          {t('common.button.cancel')}
        </button>
        <button
          data-testid="confirmMFARequest"
          className="vt-btn is-primary has-border-none"
          onClick={() => onConfirm(requestIndex)}
        >
          {t('common.button.confirm')}
        </button>
      </>
    );
  }

  if ([MFA_STATUS.REQUESTED, MFA_STATUS.REJECTED].includes(request.status)) {
    return (
      <button
        data-testid="requestResetMFA"
        className="vt-btn is-link has-border-none"
        onClick={() => onAction(RESET_MFA_ACTION_TYPE.REQUEST, requestIndex)}
      >
        {t('common.button.resetMfa')}
      </button>
    );
  } else if (
    request.status === MFA_STATUS.PENDING &&
    (request.updatedBy || request.createdBy) !== userService.getScopedId()
  ) {
    return (
      <>
        <button
          data-testid="rejectMFAResetRequest"
          className="vt-btn is-link has-border-none"
          onClick={() => onAction(RESET_MFA_ACTION_TYPE.REJECT, requestIndex)}
        >
          {t('common.button.reject')}
        </button>
        <button
          data-testid="approveMFAResetRequest"
          className="vt-btn is-link has-border-none"
          onClick={() => onAction(RESET_MFA_ACTION_TYPE.APPROVE, requestIndex)}
        >
          {t('common.button.approve')}
        </button>
      </>
    );
  } else {
    return null;
  }
};

export default ResetMFAAction;

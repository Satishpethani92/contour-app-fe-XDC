import React from 'react';
import { useTranslation } from 'react-i18next';

import { USER_ROLE } from '../../../../../../appv2/constant/User';

// this is only for beneficiary
const DPButton = ({ userRole, form, save, disabled }) => {
  const { t } = useTranslation();
  return (
    <div className={'dp-action-row dp-buttons'}>
      {userRole === USER_ROLE.beneficiary && ['', 'revise'].includes(form) && (
        <button
          className={'vt-btn is-primary'}
          onClick={save}
          disabled={disabled}
          data-testid={t('common.button.saveAndNext')}
        >
          {t('common.button.saveAndNext')}
        </button>
      )}
    </div>
  );
};

export default DPButton;

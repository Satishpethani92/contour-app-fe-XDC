import React from 'react';
import { toast } from 'react-toastify';

import { Alert } from '../../../../../ui/components/common/Alert';
import { Toast } from '../../../../../ui/components/common/Toast';
import { TextMd } from '../../../../../ui/components/styled/Texts';

const successToastMessages = {
  approve: {
    add: 'features.Settings.Shared.SharedMailbox.text.addRequestApproved',
    edit: 'features.Settings.Shared.SharedMailbox.text.editRequestApproved',
    delete: 'features.Settings.Shared.SharedMailbox.text.deleteRequestApproved'
  },
  reject: {
    add: 'features.Settings.Shared.SharedMailbox.text.addRequestRejected',
    edit: 'features.Settings.Shared.SharedMailbox.text.editRequestRejected',
    delete: 'features.Settings.Shared.SharedMailbox.text.deleteRequestRejected'
  }
};

export const getToasterMessageForVerifyChange = (
  t,
  isApproved,
  requestType
) => {
  let messageHeader = isApproved
    ? 'features.Settings.Shared.SharedMailbox.text.requestApproved'
    : 'features.Settings.Shared.SharedMailbox.text.requestRejected';
  let message = isApproved
    ? successToastMessages.approve[requestType]
    : successToastMessages.reject[requestType];
  toast(
    <Toast>
      <TextMd fontStyle="bold">{t(messageHeader)}</TextMd>
      <TextMd>{t(message)}</TextMd>
    </Toast>
  );
};

export const getToasterMessageForInitiateChange = t => {
  toast(
    <Toast>
      <TextMd fontStyle="bold">
        {t(
          'features.Settings.Shared.SharedMailbox.MailboxForm.text.requestSent'
        )}
      </TextMd>
    </Toast>
  );
};

export const generateErrorBanner = (t, error, validationError) => {
  let key = '';
  if (error) {
    key = 'common.error.default.message';
  } else if (validationError) {
    key = 'common.error.validationError';
  }
  return (
    key && (
      <div className="shared-mailbox__item error" data-testid="error-banner">
        <Alert type="error" content={t(key)} />
      </div>
    )
  );
};

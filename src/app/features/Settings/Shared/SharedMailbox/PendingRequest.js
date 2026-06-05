import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '../../../../ui/components/styled/Button';
import { LabelMd } from '../../../../ui/components/styled/Labels';
import { TextMd, HeaderMd } from '../../../../ui/components/styled/Texts';

import {
  SHARED_MAILBOX_REQUEST_TYPES,
  PENDING_REQUESTS_HEADERS
} from './common/constants';
import { getConfirmationMessage } from './common/helper';
import { UpdateConfirmationModal } from './templates/modals';

const PendingRequest = props => {
  const { sharedMailboxDetails, requestType, onVerify } = props;
  const { t } = useTranslation();
  const [confirmMsg, setConfirmMsg] = useState('');
  const [modalIsOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const isRequestApproved = true;

  const header = PENDING_REQUESTS_HEADERS[requestType] || '';

  const clickActionButton = isApproved => {
    const title = isApproved
      ? 'features.Settings.Shared.SharedMailbox.PendingRequest.header.approveRequest'
      : 'features.Settings.Shared.SharedMailbox.PendingRequest.header.rejectRequest';
    const message = getConfirmationMessage(requestType, isApproved);
    setModalTitle(title);
    setConfirmMsg(message);
    setIsModalOpen(true);
  };

  const handleRequest = approve => {
    onVerify(approve);
    setIsModalOpen(false);
  };

  return (
    <div>
      <div className="pending-area form" data-testid="pending-wrapper">
        <div className="form__item" data-testid="pending-header">
          <HeaderMd>{t(header)}</HeaderMd>
        </div>
        <div className="form__item" data-testid="pending-mailbox-info">
          <LabelMd>
            {requestType === SHARED_MAILBOX_REQUEST_TYPES.EDIT
              ? t(
                  'features.Settings.Shared.SharedMailbox.PendingRequest.label.newEmail'
                )
              : t('common.text.emailAddress')}
          </LabelMd>
          <TextMd>
            {sharedMailboxDetails?.newEmail || sharedMailboxDetails?.email}
          </TextMd>
        </div>
        <div className="form__item" data-testid="pending-buttons">
          <Button
            category="primary"
            onClick={() => clickActionButton(isRequestApproved)}
            data-testid="pending-approve"
          >
            {t('common.button.approve')}
          </Button>
          <span className="ml-2">
            <Button
              category="secondary"
              className="btn-reject"
              onClick={() => clickActionButton(!isRequestApproved)}
              data-testid="pending-reject"
            >
              {t('common.button.reject')}
            </Button>
          </span>
        </div>
      </div>
      <UpdateConfirmationModal
        {...{ modalTitle }}
        {...{ modalIsOpen }}
        {...{ setIsModalOpen }}
        {...{ sharedMailboxDetails }}
        {...{ confirmMsg }}
        {...{ handleRequest }}
      />
    </div>
  );
};

export default PendingRequest;

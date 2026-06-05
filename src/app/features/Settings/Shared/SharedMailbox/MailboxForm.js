/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { Alert } from '../../../../ui/components/common/Alert';
import FieldError from '../../../../ui/components/common/FieldError';
import Button from '../../../../ui/components/styled/Button';
import { InputTextLg } from '../../../../ui/components/styled/Input';
import { LabelMd } from '../../../../ui/components/styled/Labels';
import { TextMd } from '../../../../ui/components/styled/Texts';
import { colors } from '../../../../ui/components/Variables';

import {
  SHARED_MAILBOX_REQUEST_TYPES,
  SHARED_MAILBOX_STATUS,
  ACTIONS,
  PENDING_REQUESTS_INFO_MAP
} from './common/constants';
import { checkIsRequester } from './common/helper';
import { DeleteConfirmationModal } from './templates/modals';

const MailboxForm = props => {
  const {
    sharedMailboxDetails,
    validationErrorMessage,
    onSave,
    onDelete,
    setEmail,
    isEditing,
    executeAction,
    requestType,
    setRequestType
  } = props;
  const { t } = useTranslation();
  const [action, setAction] = useState();
  const [disabled, setDisabled] = useState(false);
  const [pendingContent, setPendingContent] = useState('');
  const [deleteModalIsOpen, setIsDeleteModalOpen] = useState(false);
  const status = sharedMailboxDetails?.status || '';
  const email = sharedMailboxDetails?.email || '';
  const isRequester = checkIsRequester(sharedMailboxDetails?.requestedBy);
  const isMailboxEmpty =
    !sharedMailboxDetails?.email ||
    (sharedMailboxDetails?.status === SHARED_MAILBOX_STATUS.PENDING_CREATION &&
      !isRequester);

  useEffect(() => {
    setAction(generateAction());
    setPendingApprovalNotification();
    setVisiblity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedMailboxDetails]);

  const setPendingApprovalNotification = () => {
    isRequester && setPendingContent(PENDING_REQUESTS_INFO_MAP[status]);
  };

  const setVisiblity = () => {
    !status || status === SHARED_MAILBOX_STATUS.ACTIVE
      ? setDisabled(false)
      : setDisabled(true);
  };

  const generateAction = () => {
    if (!status) {
      setRequestType(SHARED_MAILBOX_REQUEST_TYPES.ADD);
      return ACTIONS.ADD;
    }
    switch (status) {
      case SHARED_MAILBOX_STATUS.ACTIVE:
        setRequestType(SHARED_MAILBOX_REQUEST_TYPES.EDIT);
        return ACTIONS.EDIT;
      case SHARED_MAILBOX_STATUS.PENDING_CREATION:
        setRequestType(SHARED_MAILBOX_REQUEST_TYPES.ADD);
        return ACTIONS.ADD;
      case SHARED_MAILBOX_STATUS.PENDING_EDIT:
        setRequestType(SHARED_MAILBOX_REQUEST_TYPES.EDIT);
        return ACTIONS.EDIT;
      case SHARED_MAILBOX_STATUS.PENDING_DELETION:
        setRequestType(SHARED_MAILBOX_REQUEST_TYPES.DELETE);
        return ACTIONS.EDIT;
      default:
        return;
    }
  };

  const generateButtons = action => {
    let buttonText = '';
    switch (action) {
      case ACTIONS.ADD:
        buttonText = t('common.button.save');
        break;
      case ACTIONS.EDIT:
        buttonText = t(
          'features.Settings.Shared.SharedMailbox.MailboxForm.button.changeEmail'
        );
        break;
      default:
        break;
    }
    return (
      <Button category="primary" onClick={onSave}>
        {buttonText}
      </Button>
    );
  };

  const showEmailId = () => {
    let emailId;
    if (status !== SHARED_MAILBOX_STATUS.ACTIVE && !isRequester) {
      emailId = email || sharedMailboxDetails?.newEmail;
    } else {
      emailId = sharedMailboxDetails?.newEmail || email;
    }
    return emailId;
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setRequestType(SHARED_MAILBOX_REQUEST_TYPES.EDIT);
  };

  return (
    <div className="form">
      {pendingContent && (
        <div className="form__item" data-testid="info-banner">
          <Alert
            type="info"
            content={t(pendingContent, { email: sharedMailboxDetails?.email })}
          />
        </div>
      )}
      <div className="form__item" data-testid="form-header">
        <div className="form__sub-header">
          <StyledHeader fontStyle="bold">
            {t('common.text.sharedMailbox')}
          </StyledHeader>

          <StyledButton
            category="link"
            disabled={disabled}
            onClick={executeAction}
            data-testid="action"
          >
            {isEditing ? t(ACTIONS.CANCEL) : t(action)}
          </StyledButton>
        </div>
      </div>
      {isEditing ? (
        <>
          {sharedMailboxDetails?.status === SHARED_MAILBOX_STATUS.ACTIVE && (
            <div className="form__row" data-testid="info">
              <TextMd>{sharedMailboxDetails?.email}</TextMd>
            </div>
          )}
          <div className="form__item">
            <LabelMd data-testid="email-label">
              {requestType === SHARED_MAILBOX_REQUEST_TYPES.EDIT
                ? t(
                    'features.Settings.Shared.SharedMailbox.PendingRequest.label.newEmail'
                  )
                : t('common.text.emailAddress')}
            </LabelMd>
            <InputTextLg
              maxLength="100"
              onChange={e => setEmail(e.target.value)}
              hasError={!!validationErrorMessage}
              data-testid="email"
              autoFocus
            />
            {validationErrorMessage && (
              <FieldError>{t(validationErrorMessage || null)}</FieldError>
            )}
          </div>
          <div className="form__item" data-testid="action-buttons">
            {generateButtons(action)}
          </div>
        </>
      ) : (
        <div className="form__row" data-testid="info">
          {isMailboxEmpty ? (
            <div className="form__row--item">
              <EmptyText>
                {t(
                  'features.Settings.Shared.SharedMailbox.MailboxForm.notProvided'
                )}
              </EmptyText>
            </div>
          ) : (
            <>
              <div className="form__row--item">
                <TextMd>{showEmailId()}</TextMd>
              </div>
              <div className="form__row--item">
                <Button
                  category="link"
                  disabled={disabled}
                  onClick={() => {
                    setIsDeleteModalOpen(true);
                    setRequestType(SHARED_MAILBOX_REQUEST_TYPES.DELETE);
                  }}
                >
                  {t(ACTIONS.REMOVE)}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
      <DeleteConfirmationModal
        {...{ deleteModalIsOpen }}
        {...{ setIsDeleteModalOpen }}
        {...{ onDelete }}
        {...{ closeDeleteModal }}
        {...{ email }}
      />
    </div>
  );
};

const StyledButton = styled(Button)`
  padding: 0;
  float: right;
`;

const StyledHeader = styled(TextMd)`
  display: inline-block;
`;

const EmptyText = styled(TextMd)`
  color: ${colors.steelGray};
`;

export default MailboxForm;

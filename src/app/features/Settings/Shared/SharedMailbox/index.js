import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { httpService } from '../../../../../app/services';
import Loader from '../../../../components/Common/Loader';
import { ToastContainer } from '../../../../ui/components/common/Toast';
import { HeaderLg, TextMd } from '../../../../ui/components/styled/Texts';
import { validateEmail } from '../../../../utils/common';
import MailboxForm from '../SharedMailbox/MailboxForm';
import PendingRequest from '../SharedMailbox/PendingRequest';

import {
  onConfirmChange,
  onDeleteEmail,
  onChangeEmail
} from './common/actions';
import { SHARED_MAILBOX_STATUS } from './common/constants';
import { checkIsRequester } from './common/helper';
import { generateErrorBanner } from './templates/messages';

const SharedMailbox = () => {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [sharedMailboxDetails, setSharedMailBoxDetails] = useState([]);
  const [validationErrorMessage, setValidationErrorMessage] = useState();
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const id = sharedMailboxDetails?.id;
  const [refresh, setRefresh] = useState();
  const currentMailBoxstatus = sharedMailboxDetails?.status;

  const isApprovalPending =
    currentMailBoxstatus === SHARED_MAILBOX_STATUS.PENDING_CREATION ||
    currentMailBoxstatus === SHARED_MAILBOX_STATUS.PENDING_DELETION ||
    currentMailBoxstatus === SHARED_MAILBOX_STATUS.PENDING_EDIT;
  let requestParams = {
    requestType,
    id,
    payLoad: { email }
  };
  const shouldShowPendingRequests =
    isApprovalPending && !checkIsRequester(sharedMailboxDetails?.requestedBy);

  useEffect(() => {
    let unMounted = false;
    setError(false);
    const fetchSharedMailbox = async () => {
      try {
        setIsLoading(true);
        let response = await httpService.getSharedMailboxes();
        response =
          response.length > 0 &&
          response.filter(m => m.status !== 'REJECTED')[0];
        setSharedMailBoxDetails(response);
      } catch {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    if (!unMounted) fetchSharedMailbox();
    return () => (unMounted = true);
  }, [refresh]);

  const clickSave = e => {
    let errorMsg = '';
    e.preventDefault();
    setValidationErrorMessage();

    if (!validateEmail(email)) {
      errorMsg = t(
        'features.Settings.Shared.SharedMailbox.error.invalidEmailAddress'
      );
    } else if (email === sharedMailboxDetails?.email) {
      errorMsg = t(
        'features.Settings.Shared.SharedMailbox.error.sameEmailAddress'
      );
    }
    if (!email) {
      errorMsg = 'common.text.enterEmailAddress';
    }

    if (errorMsg) {
      setValidationErrorMessage(errorMsg);
      return;
    }
    onChangeEmail(
      setIsLoading,
      requestParams,
      setRefresh,
      refresh,
      t,
      setError,
      setIsEditing
    );
  };

  const onVerify = onConfirmChange(
    setIsLoading,
    requestParams,
    setRefresh,
    refresh,
    t,
    requestType,
    setError
  );
  const clickDelete = onDeleteEmail(
    setIsLoading,
    requestParams,
    setRefresh,
    refresh,
    setError,
    t
  );

  const executeAction = () => {
    setIsEditing(!isEditing);
    setValidationErrorMessage();
  };

  return (
    <Loader isLoading={isLoading}>
      <div className="main-global-admin" data-testid="shared-mailbox-container">
        <div
          className="main-global-admin__header"
          data-testid="shared-mailbox-header"
        >
          <HeaderLg>{t('common.text.sharedMailbox')}</HeaderLg>
        </div>
        <div className="shared-mailbox" data-testid="shared-mailbox-content">
          <div
            className="shared-mailbox__main"
            data-testid="shared-maibox-main"
          >
            {generateErrorBanner(t, error, validationErrorMessage)}
            <div
              className="shared-mailbox__main is-card"
              data-testid="form-card"
            >
              {shouldShowPendingRequests && (
                <PendingRequest
                  {...{ sharedMailboxDetails }}
                  {...{ requestType }}
                  {...{ onVerify }}
                />
              )}
              <MailboxForm
                {...{ sharedMailboxDetails }}
                {...{ executeAction }}
                {...{ requestType }}
                {...{ setRequestType }}
                {...{ isEditing }}
                {...{ setEmail }}
                onSave={clickSave}
                onDelete={clickDelete}
                {...{ validationErrorMessage }}
              />
            </div>
          </div>
          <div
            className="shared-mailbox__description"
            data-testid="shared-maibox-description"
          >
            <div
              className="shared-mailbox__description is-card"
              data-testid="description-card"
            >
              <div className="shared-mailbox__item">
                <TextMd fontStyle="bold">
                  {t(
                    'features.Settings.Shared.SharedMailbox.description.header'
                  )}
                </TextMd>
              </div>
              <div className="shared-mailbox__item">
                <TextMd>
                  {t(
                    'features.Settings.Shared.SharedMailbox.description.content1',
                    { productName: process.env.PRODUCT_NAME }
                  )}
                </TextMd>
              </div>
              <div className="shared-mailbox__item">
                <TextMd>
                  {t(
                    'features.Settings.Shared.SharedMailbox.description.content2'
                  )}
                </TextMd>
              </div>
            </div>
          </div>
        </div>
        <ToastContainer hideProgressBar />
      </div>
    </Loader>
  );
};

export default SharedMailbox;

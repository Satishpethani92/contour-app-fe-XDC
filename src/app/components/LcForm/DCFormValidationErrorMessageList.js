import React from 'react';
import { useTranslation } from 'react-i18next';

import { DC_FORM_VALIDATION_ERROR } from '../../constant/DcForm';
import { AmendmentConversion } from '../../convert/amendmentConversion';
import { browserService } from '../../services';
import NotificationBasic from '../Common/notification/NotificationBasic';

const DCFormValidationErrorMessage = ({ header, content, type }) => {
  const { t } = useTranslation();

  const scrollToFieldLabel = label => () => {
    if (!label) {
      return;
    }
    const errorNotification = document.getElementById(
      'dc-form-error-message-container'
    );
    let messageHeight = 0;
    if (errorNotification) {
      messageHeight = errorNotification.clientHeight;
    }
    browserService.scrollToElementByDataLabel(label, -messageHeight - 20);
  };

  return (
    <NotificationBasic
      type={type}
      id={header}
      className="no-print"
      header={<div className="title">{t(header)}</div>}
    >
      {Array.isArray(content) && content.length > 0 && (
        <ul className="lc-form-error-list">
          {content.map(item => (
            <li key={item.key}>
              <u
                className="is-clickable"
                onClick={scrollToFieldLabel(item.fieldName)}
              >
                {t(item.key, item.params)}
              </u>
            </li>
          ))}
        </ul>
      )}
    </NotificationBasic>
  );
};

const DCFormValidationErrorMessageList = ({ validationErrors, type }) => {
  const validationErrorList = [...validationErrors.entries()];
  const missingFieldMessageList = validationErrorList
    .filter(([fieldName, errors]) =>
      errors.has(DC_FORM_VALIDATION_ERROR.REQUIRED)
    )
    .map(([fieldName]) => {
      const [transKey, documentType] =
        AmendmentConversion.getAmendmentTitle(fieldName);
      return {
        key: transKey,
        params: { documentType },
        fieldName
      };
    });
  const otherErrorSet = validationErrorList
    .filter(
      ([fieldName, errors]) => !errors.has(DC_FORM_VALIDATION_ERROR.REQUIRED)
    )
    .map(([fieldName, errors]) => errors)
    .reduce((acc, cur) => new Set([...acc, ...cur]), new Set());

  let validationErrorMessageList = [];
  if (missingFieldMessageList.length > 0) {
    validationErrorMessageList.push({
      header: type
        ? 'common.error.completeAllRequiredFields'
        : 'common.error.incompletedFields',
      content: missingFieldMessageList
    });
  }
  if (otherErrorSet.size > 0) {
    validationErrorMessageList = validationErrorMessageList.concat(
      [...otherErrorSet].map(error => ({
        header: dcFormValidationErrorToI18nKeyMap[error]
      }))
    );
  }

  return validationErrorMessageList.length > 0
    ? validationErrorMessageList.map(message => (
        <DCFormValidationErrorMessage
          key={message.header}
          type={type}
          {...message}
        />
      ))
    : null;
};

const dcFormValidationErrorToI18nKeyMap = {
  [DC_FORM_VALIDATION_ERROR.DUPLICATED_OTHER_DOCUMENTS]:
    'common.LcForm.LcApplication.error.duplicatedOtherDocuments'
};

export default DCFormValidationErrorMessageList;

import classNames from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { DOCUMENT_MAILING_OPTIONS } from '../../enum';

const mailingOptionToI18nKeyMap = {
  DIGITAL_COPY_FOR_PRESENTATION:
    'components.RequiredDocuments.text.electronicRecordAvailable',
  PAPER_COPY_MAILED_OR_CONTOUR:
    'components.RequiredDocuments.text.paperCopyMailedOrContour',
  TRANSFERRED_OUTSIDE_OF_CONTOUR:
    'components.RequiredDocuments.text.transferredOutsideOfContour',
  DOCUMENT_NOT_AVAILABLE:
    'components.RequiredDocuments.text.documentNotAvailable'
};

const MailingOptions = ({
  currentChecked,
  disabled,
  inputClassName,
  onChange,
  fieldName,
  isTransferFormAvailable
}) => {
  const { t } = useTranslation();
  const classes = classNames('lc-form-radio', inputClassName);
  let options = [];
  if (isTransferFormAvailable) {
    const { PAPER_COPY_MAILED_OR_CONTOUR, ...restOptions } =
      DOCUMENT_MAILING_OPTIONS;
    options = restOptions;
  } else {
    const { TRANSFERRED_OUTSIDE_OF_CONTOUR, ...restOptions } =
      DOCUMENT_MAILING_OPTIONS;
    options = restOptions;
  }

  return (
    <div className="is-flex-column" onChange={onChange}>
      {Object.keys(options).map((key, index) => {
        return (
          <label htmlFor={key} className="vt-radio" key={index}>
            <input
              id={key}
              value={key}
              type="radio"
              name={`${fieldName || 'mailingType'}`}
              className={classes}
              disabled={disabled}
              defaultChecked={currentChecked === key}
              checked={currentChecked === key}
            />
            <span>{t(mailingOptionToI18nKeyMap[key])}</span>
          </label>
        );
      })}
    </div>
  );
};

export default MailingOptions;

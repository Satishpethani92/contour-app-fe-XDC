import Textbox from 'Components/Common/Textbox';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { classNames } from 'Services';

import { formatFieldPath } from '../utils';

const AvailableByDeferredPaymentForm = ({
  typeCreditsMap,
  isFormEditable,
  disabled,
  isFieldModified,
  isFieldAmended,
  hasFieldError,
  onChange,
  typeCredit
}) => {
  const { t } = useTranslation();
  const typeCreditObj = typeCreditsMap.get(typeCredit);
  const { deferredPaymentDetails } = typeCreditObj?.availableCreditsProps ?? {};

  const handleChange = e => {
    typeCreditsMap.set(typeCredit, {
      typeCredit,
      availableCreditsProps: { deferredPaymentDetails: e.target.value }
    });

    onChange({ typeCredits: [...typeCreditsMap.values()] });
  };
  const fieldPath = formatFieldPath(typeCredit, 'deferredPaymentDetails');

  return (
    <div className="vt-col">
      <label
        className="lc-form-label"
        htmlFor="availableByDeferredPayment"
        data-label={fieldPath}
      >
        {t('common.LcForm.label.deferredPaymentDetails')}
      </label>
      <Textbox
        data-testid="deferredPaymentDetails"
        placeholder={t(
          'components.LcForm.section.availableBy.placeholder.specifyPaymentDetails'
        )}
        className={classNames({
          'lc-form-input': true,
          'is-changed':
            (isFormEditable && isFieldModified(fieldPath)) ||
            isFieldAmended(fieldPath),
          'is-error': hasFieldError(fieldPath)
        })}
        disabled={disabled}
        type="text"
        key={typeCredit}
        value={deferredPaymentDetails || ''}
        onChange={handleChange}
        maxLength="1120"
      />
    </div>
  );
};

export default AvailableByDeferredPaymentForm;

import React from 'react';
import { useTranslation } from 'react-i18next';

import { classNames } from '../../services';

/*
    FormActionButton is used on both guarantee form and amendment form
    And react-i18next translation is skipped on guarantee
    Therefore for guarantee, a custom translate function is passed as prop
*/
const FormActionButton = props => {
  const { t } = useTranslation();
  const { action, disabled, onClick, t: guaranteeTranslate } = props;
  const { type, label = type, isPrimaryButton } = action;
  const translatedLabel = guaranteeTranslate
    ? guaranteeTranslate(label)
    : t(label);

  return (
    <button
      data-testid={translatedLabel}
      type="button"
      className={classNames({
        'vt-btn': true,
        'is-primary': isPrimaryButton
      })}
      disabled={disabled}
      onClick={() => onClick(action)}
    >
      {translatedLabel}
    </button>
  );
};

export default FormActionButton;

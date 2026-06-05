import React from 'react';
import { classNames, t } from 'Services';

export const FormActionButton = props => {
  const { action, disabled, onClick } = props;
  const { type, label = type, isPrimaryButton } = action;

  return (
    <button
      data-testid={label}
      type="button"
      className={classNames({
        'vt-btn': true,
        'is-primary': isPrimaryButton
      })}
      disabled={disabled}
      onClick={() => onClick(action)}
    >
      {t(`button.${label}`)}
    </button>
  );
};

export default FormActionButton;

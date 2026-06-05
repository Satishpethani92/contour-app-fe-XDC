import React, { useState } from 'react';
import SVG from 'react-inlinesvg';
import '../../../../style/components/_password.scss';

import { InputTextLg } from '../styled/Input';

export const Password = ({
  id,
  disabled,
  onChange,
  placeholder,
  hasError,
  autoFocus,
  dataTestId
}) => {
  const [passwordOptions, setPasswordOptions] = useState({
    type: 'password',
    eye: 'visibility-on'
  });

  const setFlagForPassword = () => {
    passwordOptions.type === 'password'
      ? setPasswordOptions({ type: '', eye: 'visibility-off' })
      : setPasswordOptions({ type: 'password', eye: 'visibility-on' });
  };

  return (
    <div className="password-container">
      <InputTextLg
        id={id}
        type={passwordOptions.type}
        maxLength="100"
        disabled={disabled}
        onChange={onChange}
        placeholder={placeholder}
        hasError={hasError}
        data-testid={dataTestId}
        autoFocus={autoFocus}
      />

      <span
        className={'visibility'}
        data-testid="visibility-eye"
        onClick={setFlagForPassword}
      >
        <SVG src={`/assets/icons/${passwordOptions.eye}.svg`} />
      </span>
    </div>
  );
};

import React from 'react';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import { classNames } from '../../services';

const FieldHintIcon = ({ type, toggleFieldHint }) => {
  const className = classNames({
    'is-danger': type === 'danger',
    'is-warn': type === 'warn',
    'lc-form-label-alert': true
  });

  return (
    <div
      className={className}
      onClick={() => toggleFieldHint && toggleFieldHint(true)}
    >
      <SVG src="/assets/svgs/alert.svg" className="icon ion-android-alert" />
    </div>
  );
};

export const FieldHintIconContainerForFileUpload = styled.div`
  .lc-form-label-alert {
    top: 12px;
    right: 24px;
  }
`;

export default FieldHintIcon;

import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

const Checkbox = props => {
  const { t } = useTranslation();
  const {
    metaData,
    value,
    disabled,
    className = '',
    id = metaData.name,
    onChange
  } = props;
  return (
    <div>
      <StyledCheckbox
        id={id}
        type={'checkbox'}
        className={className}
        checked={value}
        onChange={e => onChange(e.target.checked)}
        disabled={disabled}
      />
      {metaData.checkboxLabel && <Label>{t(metaData.checkboxLabel)}</Label>}
    </div>
  );
};

const StyledCheckbox = styled.input`
  position: absolute;
  margin: 3px 0px;
  top: 0px;
  left: 10px;
`;

const Label = styled.div`
  padding-left: 22px;
  font-size: 14px;
  line-height: 20px;
`;

export default Checkbox;

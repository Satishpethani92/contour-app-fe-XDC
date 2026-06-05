import React from 'react';
import { useTranslation } from 'react-i18next';
import Switch from 'react-switch';
import styled from 'styled-components';

const TextIndicator = styled.span`
  vertical-align: middle;
`;

const StyledSwitch = styled(Switch)`
  vertical-align: middle;
  margin-right: 8px;
`;

const Toggle = ({
  checked,
  disabled,
  onChange,
  hideSwitch,
  checkedLabel = 'components.toggle.label.on',
  uncheckedLabel = 'components.toggle.label.off'
}) => {
  const { t } = useTranslation();
  const textIndicator = checked ? checkedLabel : uncheckedLabel;

  return (
    <div data-testid="toggle">
      {!hideSwitch && (
        <StyledSwitch
          height={24}
          width={48}
          checked={checked}
          uncheckedIcon={false}
          checkedIcon={false}
          onChange={onChange}
          disabled={disabled}
        />
      )}
      <TextIndicator>{t(textIndicator)}</TextIndicator>
    </div>
  );
};

export default Toggle;

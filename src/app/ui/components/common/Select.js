import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import ReactSelect, { components } from 'react-select';
import styled from 'styled-components';

import SelectStyles from './shared/SelectStyles';

const StyledSVG = styled(SVG)`
  margin-right: 8px;
  color: #999;
  cursor: pointer;
`;

const defaultPlaceHolder = 'common.react-select.placeholder';

const DropdownIndicator = ({ selectProps }) => {
  if (selectProps.isDisabled) {
    return null;
  } else {
    return (
      <div aria-label="icon">
        <StyledSVG
          src={`/assets/icons/expand-${
            selectProps.menuIsOpen ? 'less' : 'more'
          }.svg`}
        />
      </div>
    );
  }
};

const Option = props => {
  return (
    <div data-testid={props.label}>
      <components.Option {...props} />
    </div>
  );
};

const Input = props => {
  return (
    <div data-testid="react-select-input">
      <components.Input {...props} />
    </div>
  );
};

/**
 * This is used for the underlying components across the platform to deliver consistent style and component behavior
 */
const Select = ({
  value,
  onChange,
  disabled,
  isClearable = false,
  placeholder = defaultPlaceHolder,
  ...restProps
}) => {
  const { t } = useTranslation();
  return (
    <div
      className={`react-select react-select-${
        restProps.isMulti ? 'multi-select' : 'single-select'
      } ${disabled ? 'is-disabled' : ''}`}
      data-testid={restProps['data-testid']}
    >
      <ReactSelect
        components={{
          DropdownIndicator,
          Option,
          Input,
          IndicatorSeparator: () => null
        }}
        styles={SelectStyles}
        classNamePrefix="react-select"
        placeholder={t(placeholder)}
        value={value}
        onChange={onChange}
        isDisabled={disabled}
        isClearable={isClearable}
        {...restProps}
      />
    </div>
  );
};

export default Select;

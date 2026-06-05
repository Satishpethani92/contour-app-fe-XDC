import React from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import ReactSelect, { components } from 'react-select';
import styled from 'styled-components';

import { defaultPlaceHolder } from '../../constant/Select';

const StyledSVG = styled(SVG)`
  margin-right: 8px;
  color: #999;
  cursor: pointer;
`;

const DropdownIndicator = ({ selectProps }) => {
  if (selectProps.isDisabled) {
    return null;
  } else {
    return (
      <StyledSVG
        src={`/assets/svgs/solid-triangle-pointing-${
          selectProps.menuIsOpen ? 'up' : 'down'
        }.svg`}
      />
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

const ControlStyles = (provided, state) => {
  return {
    ...provided,
    minHeight: '40px',
    borderColor: '#dde3e8',
    ...(state.isDisabled && {
      border: 'none',
      backgroundColor: 'transparent',
      color: '#4a4a4a',
      height: '40px',
      borderBottom: '1px solid #cccccc',
      borderRadius: '0',
      padding: '12px 0'
    }),
    ...(state.isFocused && {
      border: '1px solid #3878a9',
      boxShadow: '0px 0px 8px rgba(0, 135, 221, 0.3)'
    }),
    ...(state.menuIsOpen && {
      borderBottom: 'none',
      borderRadius: '3px 3px 0 0'
    })
  };
};

const OptionStyles = (provided, state) => {
  return {
    ...provided,
    padding: '8px 16px',
    ...(state.isFocused && {
      boxShadow: '0px 0px 8px rgba(#ebf6ff, 0.3)',
      backgroundColor: '#ebf6ff',
      color: '#4A4A4A'
    }),
    ...(state.isSelected && {
      backgroundColor: 'rgba(0,126,255,.04)',
      color: '#4A4A4A'
    })
  };
};

const MultiValueStyles = (provided, state) => {
  return {
    ...provided,
    borderRadius: '2px',
    backgroundColor: '#ebf6ff',
    fontSize: '14px',
    marginLeft: '0',
    marginRight: '4px'
  };
};

const MultiValueLabelStyles = (provided, state) => {
  return {
    ...provided,
    padding: '4px 0 4px 8px',
    lineHeight: '20px',
    color: '#4a4a4a'
  };
};

const MultiValueRemoveStyles = (provided, state) => {
  return {
    ...provided,
    color: '#858585'
  };
};

const PlaceholderStyles = (provided, state) => {
  return {
    ...provided,
    color: '#ccc',
    margin: '0'
  };
};

const SingleValueStyles = (provided, state) => {
  return {
    ...provided,
    margin: '0',
    ...(state.isDisabled && {
      color: '#4a4a4a',
      height: '24px'
    })
  };
};

const ValueContainerStyles = (provided, state) => {
  return {
    ...provided,
    fontSize: '14px',
    lineHeight: '16px',
    padding: '4px 16px',
    ...(state.isMulti && {
      minHeight: '40px'
    }),
    ...(state.isDisabled && {
      padding: '0',
      color: '#4a4a4a'
    })
  };
};

const MenuStyles = (provided, state) => {
  return {
    ...provided,
    marginTop: '0',
    border: '1px solid #3878a9',
    borderTop: 'none',
    borderRadius: '0 0 3px 3px',
    fontSize: '14px',
    boxShadow: '0px 0px 8px rgba(0, 135, 221, 0.3)'
  };
};

const MenuListStyles = (provided, state) => {
  return {
    ...provided,
    padding: '0'
  };
};

const InputStyles = (provided, state) => {
  return {
    ...provided,
    margin: '0',
    height: '28px',
    lineHeight: '28px'
  };
};

/**
 * This is used for the underlying components across the platform to deliver consistent style and component behavior
 */
const Select = ({
  value,
  onChange,
  disabled,
  isClearable = false,
  ...restProps
}) => {
  const { t } = useTranslation();
  let normalizedValue = normalizeSelectedOptionValue(value, restProps.options);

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
        styles={{
          control: ControlStyles,
          option: OptionStyles,
          multiValue: MultiValueStyles,
          multiValueLabel: MultiValueLabelStyles,
          multiValueRemove: MultiValueRemoveStyles,
          placeholder: PlaceholderStyles,
          singleValue: SingleValueStyles,
          valueContainer: ValueContainerStyles,
          input: InputStyles,
          menu: MenuStyles,
          menuList: MenuListStyles
        }}
        classNamePrefix="react-select"
        placeholder={t(defaultPlaceHolder)}
        value={normalizedValue}
        onChange={option => {
          if (restProps.isMulti) {
            const options = option ?? []; // option will be null if selected options are removed
            onChange(options); // array of all selected options
          } else {
            onChange(option.value);
          }
        }}
        isDisabled={disabled}
        isClearable={isClearable}
        {...restProps}
      />
    </div>
  );
};

const normalizeSelectedOptionValue = (value, options) => {
  let result = value;
  if (typeof value === 'string' || typeof value === 'number') {
    result = options.find(option => option.value === value);
  } else if (
    Array.isArray(value) &&
    value.some(item => typeof item !== 'object')
  ) {
    result = value.map(item => {
      if (typeof item === 'string' || typeof value === 'number') {
        return options.find(
          option => option.value === item || option.label === item
        );
      } else {
        return item;
      }
    });
  }

  return result;
};

export default Select;

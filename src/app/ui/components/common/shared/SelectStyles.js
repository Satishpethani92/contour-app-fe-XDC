import { useTheme } from 'styled-components';

import { colors } from '../../Variables';

const ControlStyles = (provided, state) => {
  var theme = useTheme();
  return {
    ...provided,
    minHeight: '48px',
    width: '496px',
    borderColor: colors.graniteGray,
    borderRadius: '4px',
    ...(state.isDisabled && {
      border: 'none',
      backgroundColor: 'transparent',
      color: colors.ironGray,
      minHeight: '48px',
      padding: '12px 0'
    }),
    ...(state.isFocused && {
      borderColor: `${theme?.global.colors.brand} !important`,
      borderStyle: 'solid',
      borderWidth: '2px',
      boxShadow: 'none'
    })
  };
};

const OptionStyles = (provided, state) => {
  return {
    ...provided,
    padding: '8px 16px',
    ...(state.isFocused && {
      boxShadow: `0px 0px 8px rgba(${colors.iceBlue}, 0.3)`,
      backgroundColor: colors.iceBlue,
      color: colors.ironGray
    }),
    ...(state.isSelected && {
      backgroundColor: colors.cloudGray,
      color: colors.ironGray
    })
  };
};

const MultiValueStyles = provided => {
  return {
    ...provided,
    borderRadius: '4px',
    backgroundColor: colors.cloudGray,
    fontSize: '14px',
    marginLeft: '0',
    marginRight: '4px'
  };
};

const MultiValueLabelStyles = provided => {
  return {
    ...provided,
    padding: '2px 0',
    paddingLeft: '4px',
    lineHeight: '20px',
    color: colors.ironGray
  };
};

const MultiValueRemoveStyles = provided => {
  return {
    ...provided,
    color: '#858585'
  };
};

const PlaceholderStyles = provided => {
  return {
    ...provided,
    color: colors.steelGray,
    margin: '0'
  };
};

const SingleValueStyles = (provided, state) => {
  return {
    ...provided,
    margin: '0',
    ...(state.isDisabled && {
      color: colors.ironGray,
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
      color: colors.ironGray
    })
  };
};

const MenuStyles = provided => {
  return {
    ...provided,
    marginTop: '8px',
    borderRadius: '4px',
    fontSize: '14px'
  };
};

const MenuListStyles = provided => {
  return {
    ...provided,
    padding: '0'
  };
};

const InputStyles = provided => {
  return {
    ...provided,
    margin: '0',
    height: '28px',
    lineHeight: '28px'
  };
};

const ClearIndicatorStyles = provided => {
  return {
    ...provided,
    cursor: 'pointer'
  };
};

const SelectStyles = {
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
  menuList: MenuListStyles,
  clearIndicator: ClearIndicatorStyles
};

export default SelectStyles;

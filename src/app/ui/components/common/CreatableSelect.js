import _ from 'lodash';
import React from 'react';
import SVG from 'react-inlinesvg';
import Creatable from 'react-select/creatable';
import styled from 'styled-components';

import { colors } from '../Variables';

import SelectStyles from './shared/SelectStyles';

const StyledSVG = styled(SVG)`
  color: ${colors.graniteGray} !important;
`;

const CreatableSelect = ({
  value,
  inputValue,
  onChange,
  onInputChange,
  ...restProps
}) => {
  const createOption = label => ({
    label,
    value: label
  });
  const components = {
    DropdownIndicator: null,
    ClearIndicator: props => ClearIndicator(props)
  };

  const ClearIndicator = props => {
    const {
      getStyles,
      innerProps: { ref, ...restInnerProps }
    } = props;

    return (
      <div
        {...restInnerProps}
        ref={ref}
        style={getStyles('clearIndicator', props)}
      >
        <StyledSVG src="/assets/icons/delete-all.svg" />
      </div>
    );
  };

  const handleKeyDown = event => {
    if (_.find(value, { label: inputValue }) || !inputValue) {
      return;
    }
    switch (event.key) {
      case 'Enter':
      case 'Tab':
      case ',':
        value = value || [];
        onInputChange('');
        onChange([...value, createOption(inputValue)]);
        event.preventDefault();
    }
  };

  return (
    <div data-testid={restProps['data-testid']}>
      <Creatable
        components={components}
        inputValue={inputValue}
        isClearable
        isMulti
        menuIsOpen={false}
        onChange={onChange}
        onInputChange={onInputChange}
        onKeyDown={handleKeyDown}
        value={value}
        styles={SelectStyles}
        classNamePrefix="creatable-select"
        {...restProps}
      />
    </div>
  );
};

export default CreatableSelect;

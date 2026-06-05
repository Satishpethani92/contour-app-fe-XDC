import React, { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import useOnClickOutside from '../../../hooks/useOnClickOutside';
import { Checkbox } from '../styled/Checkbox';
import { colors, fontWeights } from '../Variables';

export const Filter = ({
  title,
  items,
  selectedItems,
  onSelect,
  disabled,
  className,
  'data-testid': testId
}) => {
  const { t } = useTranslation();
  const [isOpened, setIsOpened] = useState(false);
  const wrapperRef = useRef(null);
  const handleFilterBlur = useCallback(() => setIsOpened(false), []);
  useOnClickOutside(wrapperRef, handleFilterBlur);

  const isAllSelected = selectedItems.length === 0;

  const handleChange = e => {
    const target = e.target;
    if (target.checked) {
      if (selectedItems.length === items.length - 1) {
        onSelect([]);
      } else {
        onSelect([...selectedItems, items.find(it => it.value === target.id)]);
      }
    } else if (selectedItems.length > 1) {
      onSelect(selectedItems.filter(it => it.value !== target.id));
    } else if (isAllSelected) {
      onSelect(items.filter(it => it.value !== target.id));
    }
  };

  return (
    <FilterContainer ref={wrapperRef} data-testid={testId}>
      <FilterButton
        className={className}
        isActivated={isOpened || !isAllSelected}
        onClick={() => setIsOpened(x => !x)}
        disabled={disabled}
      >
        <Label>
          <Title>
            {isAllSelected
              ? title
              : `${selectedItems[0].label}${
                  selectedItems.length > 1
                    ? ` +${selectedItems.length - 1}`
                    : ''
                }`}
          </Title>
          {isOpened ? (
            <SVG src="/assets/icons/expand-less.svg" />
          ) : (
            <SVG src="/assets/icons/expand-more.svg" />
          )}
        </Label>
      </FilterButton>
      {isOpened && (
        <OptionsContainer>
          {items.map(item => (
            <OptionContainer key={item.value}>
              <Checkbox
                id={item.value}
                checked={
                  isAllSelected ||
                  selectedItems.some(it => it.value === item.value)
                }
                onChange={handleChange}
              />
              <OptionLabel htmlFor={item.value}>{item.label}</OptionLabel>
            </OptionContainer>
          ))}
          <ResetButton onClick={() => onSelect([])} disabled={isAllSelected}>
            {t('components.common.Filter.button.reset')}
          </ResetButton>
        </OptionsContainer>
      )}
    </FilterContainer>
  );
};

const FilterContainer = styled.div`
  display: inline-block;
  position: relative;
`;

const FilterButton = styled.button`
  box-sizing: border-box;
  align-items: center;
  border-radius: 24px;
  border-width: ${props => (props.isActivated ? '2px' : '1px')};
  border-style: solid;
  border-color: ${props =>
    props.isActivated ? colors.deepBlue : colors.graniteGray};
  color: ${colors.steelGray};
  background: ${colors.white};
  line-height: 24px;
  padding: ${props =>
    props.isActivated ? '11px 23px 11px 31px' : '12px 24px 12px 32px'};
  user-select: none;

  &:hover,
  &:focus {
    background: ${colors.fogGray};
  }

  &:disabled {
    opacity: 0.32;
  }
`;

const Label = styled.div`
  display: flex;
`;

const Title = styled.span`
  margin-right: 8px;
  font-weight: ${fontWeights.semiBold};
`;

const OptionsContainer = styled.div`
  position: absolute;
  left: 0;
  top: 56px;
  background: #ffffff;

  border: 1px solid ${colors.graniteGray};
  box-sizing: border-box;
  box-shadow: 0 0 16px rgba(38, 50, 56, 0.16);
  border-radius: 4px;

  padding: 24px;
`;

const OptionContainer = styled.div`
  color: ${colors.slateGray};
  line-height: 24px;
  margin-bottom: 16px;
`;

const OptionLabel = styled.label`
  margin-left: 8px;
  vertical-align: top;
  user-select: none;
`;

const ResetButton = styled.button`
  background: transparent;
  color: ${colors.linkColor};
  font-weight: ${fontWeights.semiBold};

  &:disabled {
    opacity: 0.32;
  }
`;

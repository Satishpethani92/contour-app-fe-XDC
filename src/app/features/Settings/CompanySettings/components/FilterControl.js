import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  CompanySettingsTab,
  FunctionHeader,
  StyledSearchInput
} from '../../components/Elements';

import { CreateButton } from './Elements';

const FilterControl = ({
  options,
  selectedOptionValue,
  onOptionClick,
  searchInputPlaceholder,
  onSearchInputChange,
  onSearchInputSubmit,
  shouldShowCreateButton,
  createButtonIcon,
  createButtonLabel,
  onCreateButtonClick
}) => {
  const { t } = useTranslation();
  return (
    <>
      <FunctionHeader>
        {Array.isArray(options) &&
          options.length > 0 &&
          options.map(option => {
            return (
              <CompanySettingsTab
                key={option.value}
                onClick={onOptionClick(option.value)}
                isSelected={selectedOptionValue === option.value}
              >
                {t(option.label)}
              </CompanySettingsTab>
            );
          })}
      </FunctionHeader>
      <FunctionHeader>
        <StyledSearchInput
          placeholder={searchInputPlaceholder}
          onChange={onSearchInputChange}
          onSubmit={onSearchInputSubmit}
        />
        {shouldShowCreateButton && (
          <CreateButton
            icon={createButtonIcon}
            label={t(createButtonLabel)}
            onClick={onCreateButtonClick}
          />
        )}
      </FunctionHeader>
    </>
  );
};

export default FilterControl;

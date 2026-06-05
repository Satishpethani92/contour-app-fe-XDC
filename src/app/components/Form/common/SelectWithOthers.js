/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { withTranslation } from 'react-i18next';
import styled from 'styled-components';

import BaseSelect from './BaseSelect';
import Input from './Input';
import Label from './Label';

const SelectWithOthers = props => {
  const { metaData, value, onChange, t } = props;

  const [selectValue, setSelectValue] = useState(null);
  const [othersValue, setOthersValue] = useState('');
  const [isOthersValueShown, setIsOthersValueShown] = useState(false);

  useEffect(() => {
    if (selectValue === 'Others') {
      setOthersValue(value);
      setIsOthersValueShown(true);
    } else if (metaData.options.map(it => it.value).includes(value) || !value) {
      setSelectValue(value);
      setOthersValue('');
      setIsOthersValueShown(false);
    } else {
      setSelectValue('Others');
      setOthersValue(value);
      setIsOthersValueShown(true);
    }
  }, [value]);

  const handleSelectChange = value => {
    setSelectValue(value);
    if (value === 'Others') {
      onChange('');
    } else {
      onChange(value);
    }
  };

  const handleOthersChange = value => {
    onChange(value);
  };

  const selectOptions = [
    ...metaData.options,
    {
      value: 'Others',
      label: 'Others'
    }
  ];
  const selectLabel = t(
    'components.Form.common.SelectWithOthers.label.select',
    { label: t(metaData.label) }
  );
  const othersLabel = t(
    'components.Form.common.SelectWithOthers.label.others',
    { label: t(metaData.label) }
  );

  return (
    <div className="is-flex">
      <SelectContainer data-testid={selectLabel}>
        <Label htmlFor={`${metaData.name}-select`} isHidden>
          {selectLabel}
        </Label>
        <BaseSelect
          {...props}
          id={`${metaData.name}-select`}
          value={selectValue}
          onChange={handleSelectChange}
          options={selectOptions}
        />
      </SelectContainer>
      {isOthersValueShown && (
        <OthersContainer data-testid={othersLabel}>
          <Label htmlFor={`${metaData.name}-others`} isHidden>
            {othersLabel}
          </Label>
          <Input
            {...props}
            id={`${metaData.name}-others`}
            value={othersValue}
            onChange={handleOthersChange}
            placeholder={metaData.othersPlaceholder}
          />
        </OthersContainer>
      )}
    </div>
  );
};

const SelectContainer = styled.div`
  width: 50%;
  padding-right: 24px;
`;

const OthersContainer = styled.div`
  width: 50%;
  padding-left: 24px;
`;

export default withTranslation()(SelectWithOthers);

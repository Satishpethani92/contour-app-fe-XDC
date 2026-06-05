/* eslint-disable react-hooks/exhaustive-deps */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import Select from '../../Common/Select';

const BaseSelect = props => {
  const { t } = useTranslation();
  const {
    metaData,
    value,
    disabled,
    className = '',
    id = metaData.name,
    placeholder = metaData.placeholder,
    onChange
  } = props;

  let optionsWithTranslation = useMemo(() => {
    let options = [];
    if (props.options) {
      options = props.options;
    } else if (metaData.options) {
      options = metaData.options;
    }
    return options.map(o => ({ value: o.value, label: t(o.label) }));
  }, [props.options, metaData]);

  return (
    <Select
      {...props}
      id={id}
      className={`lc-form-input ${className}`}
      placeholder={t(placeholder)}
      options={optionsWithTranslation}
      value={value ?? null}
      onChange={selected => onChange(selected ?? null)}
      disabled={disabled}
      isClearable={false}
    />
  );
};

export default BaseSelect;

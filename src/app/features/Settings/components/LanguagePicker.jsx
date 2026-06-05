import React from 'react';
import { useTranslation } from 'react-i18next';

import Select from '../../../components/Common/Select';
import { LANGUAGE_LIST } from '../../../i18n';
import { languageToI18nKey } from '../utils';

const LanguagePicker = ({ value, onChange }) => {
  const { t } = useTranslation();

  return (
    <Select
      options={LANGUAGE_LIST.map(it => ({
        value: it,
        label: t(languageToI18nKey[it])
      }))}
      value={value}
      onChange={onChange}
    />
  );
};

export default LanguagePicker;

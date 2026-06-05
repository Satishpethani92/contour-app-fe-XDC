import React from 'react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FieldText, StaticText } from 'src/appv2/components/Form';
import {
  BankCoverLetter as BankCoverLetterField,
  getBankI18N,
  replaceBank
} from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/core';
import { getFormDataSelector } from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/redux';
import { useAppI18nContext } from 'src/appv2/i18n';
import { RemittanceCodeType } from 'src/types';
import { BankCoverLetterProps } from '../common';

export default ({ bank }: BankCoverLetterProps) => {
  const t = useAppI18nContext();
  const data = useSelector(getFormDataSelector);
  const remittanceCodes = useMemo(() => {
    const field = replaceBank(BankCoverLetterField.remittanceCode, bank);
    const fieldValue = (data[field] as RemittanceCodeType[]) || [];
    return fieldValue.length ? fieldValue.map(code => t(code)) : <StaticText />;
  }, [bank, data, t]);

  return (
    <FieldText label={t(getBankI18N(BankCoverLetterField.remittanceCode)[0])}>
      {remittanceCodes}
    </FieldText>
  );
};

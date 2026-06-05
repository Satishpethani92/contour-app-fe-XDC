import React from 'react';
import { useFieldState } from 'src/appv2/components/Form';
import { BankCoverLetter } from '../../../../../../core';
import { BankCoverLetterProps } from '../common';
import BankField from '../BankField';
import BankRemittanceCodeReadOnly from './BankRemittanceCodeReadOnly';

export default (props: BankCoverLetterProps) => {
  const { bank, preview } = props;
  const { readOnly: readOnlyField } = useFieldState();
  const readOnly = preview || readOnlyField;

  return readOnly ? (
    <BankRemittanceCodeReadOnly {...props} />
  ) : (
    <BankField bank={bank} name={BankCoverLetter.remittanceCode} />
  );
};

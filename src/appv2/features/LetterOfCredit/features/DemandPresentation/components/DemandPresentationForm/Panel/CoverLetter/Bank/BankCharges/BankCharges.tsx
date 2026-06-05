import React from 'react';
import { useFieldState } from 'src/appv2/components/Form';
import EditableBankCharges from './BankChargesEditable';
import ReadOnlyBankCharges from './BankChargesReadOnly';
import { BankCoverLetterProps } from '../common';

export default (props: BankCoverLetterProps) => {
  const { preview } = props;
  const { readOnly: readOnlyField } = useFieldState();
  const readOnly = preview || readOnlyField;

  return readOnly ? (
    <ReadOnlyBankCharges {...props} />
  ) : (
    <EditableBankCharges {...props} />
  );
};

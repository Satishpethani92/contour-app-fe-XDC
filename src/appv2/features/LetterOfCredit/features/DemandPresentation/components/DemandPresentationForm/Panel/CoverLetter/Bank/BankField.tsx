import React from 'react';
import { ComponentProps, useMemo } from 'react';
import { FormField } from 'src/appv2/components/Form';
import { replaceBank } from '../../../../../core';

export default ({
  bank,
  name: nameProp,
  ...props
}: ComponentProps<typeof FormField> & { bank?: string }) => {
  const name = useMemo(
    () => bank && replaceBank(nameProp, bank),
    [bank, nameProp]
  );
  if (!name) return null;
  return <FormField name={name} {...props} />;
};

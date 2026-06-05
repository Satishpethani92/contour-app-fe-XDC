import React, { useContext } from 'react';
import { FormContext } from '@contour/ui-templates/components';

export type HiddenInputProps = JSX.IntrinsicElements['input'];

export const HiddenInput: React.FC<HiddenInputProps> = ({
  name,
  value: valueProp
}: HiddenInputProps) => {
  const formContext = useContext(FormContext);
  const [value] = formContext.useFormInput(name, valueProp, '');
  return <input name={name} type="hidden" value={value} />;
};

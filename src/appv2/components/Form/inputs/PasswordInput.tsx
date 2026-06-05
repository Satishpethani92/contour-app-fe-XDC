import React, { useState } from 'react';
import { Button } from '@contour/ui-templates/components';
import { VisibilityOff, VisibilityOn } from '@contour/ui-templates/icons';
import { TextInput, TextInputProps } from './TextInput';

export type PasswordInputProps = TextInputProps;

export const PasswordInput: React.FC<PasswordInputProps> = (
  props: PasswordInputProps
) => {
  const [reveal, setReveal] = useState<boolean>(false);

  return (
    <TextInput
      {...props}
      type={reveal ? 'text' : 'password'}
      reverse
      interactive
      icon={
        <Button
          plain
          icon={reveal ? <VisibilityOff /> : <VisibilityOn />}
          onClick={() => setReveal(current => !current)}
          tabIndex={-1}
        />
      }
    />
  );
};

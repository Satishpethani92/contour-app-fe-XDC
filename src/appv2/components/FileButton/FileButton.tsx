import React, { useRef, ChangeEventHandler } from 'react';
import { Button, ButtonExtendedProps } from '@contour/ui-templates/components';
import { StyledFileButtonInput, StyledFileButtonBox } from './StyledFileButton';
import { Nullable } from 'src/types';

type FileButtonProps = Omit<ButtonExtendedProps, 'onChange'> & {
  accept?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  onTrigger?: (element: Nullable<HTMLInputElement>) => void;
  multiple?: boolean;
};

// TODO: Allow customization on `ui-components` FileInput to support simple button.
const FileButton = ({
  onChange,
  margin,
  alignSelf,
  fill,
  accept,
  onTrigger,
  multiple,
  ...props
}: FileButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <StyledFileButtonBox margin={margin} alignSelf={alignSelf} fill={fill}>
      <Button
        fill
        {...props}
        onClick={() => {
          if (onTrigger) {
            onTrigger(inputRef.current);
          } else {
            inputRef.current?.click();
          }
        }}
      />
      <StyledFileButtonInput
        ref={inputRef}
        accept={accept}
        type="file"
        onChange={event => {
          event.persist();
          onChange?.(event);
          // This is to clear the value of the input after the file is selected.
          event.target.value = '';
        }}
        multiple={multiple}
      />
    </StyledFileButtonBox>
  );
};

export default FileButton;

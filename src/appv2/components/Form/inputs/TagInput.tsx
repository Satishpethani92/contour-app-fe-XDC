import React, { useMemo } from 'react';
import {
  TagInput as TI,
  TagInputProps as TIProps
} from '@contour/ui-templates/components';
import { FormFieldChangeEvent, FormFieldOption } from '../types';

export type TagInputProps = TIProps & {
  options: FormFieldOption[];
  onChange?: FormFieldChangeEvent;
};

export const TagInput: React.FC<TagInputProps> = ({
  options,
  ...props
}: TagInputProps) => {
  // TODO: mismatch between TagInput.suggestions and FormFieldOption.
  const suggestions = useMemo(
    () =>
      options.length
        ? options.map(option =>
            typeof option === 'object' ? option : String(option)
          )
        : undefined,
    [options]
  );

  return <TI plain suggestions={suggestions} {...props} />;
};

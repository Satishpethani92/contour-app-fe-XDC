import React from 'react';
import { TFunction, TFunctionResult } from 'i18next';
import { FormFieldProps } from '@contour/ui-templates/components';
import { Values } from 'src/types';

export const FormFieldType = {
  TextInput: 'TextInput',
  TextArea: 'TextArea',
  CheckBox: 'CheckBox',
  CheckBoxGroup: 'CheckBoxGroup',
  DateInput: 'DateInput',
  FileInput: 'FileInput',
  PasswordInput: 'PasswordInput',
  Select: 'Select',
  PercentageInput: 'PercentageInput',
  RadioButton: 'RadioButton',
  RadioButtonGroup: 'RadioButtonGroup',
  CurrencyInput: 'CurrencyInput',
  NumberInput: 'NumberInput',
  TagInput: 'TagInput',
  HiddenInput: 'HiddenInput',
  StaticText: 'StaticText',
  DateTimeInput: 'DateTimeInput'
} as const;

export type FormFieldTypeType = Values<typeof FormFieldType>;

export type FormFieldChangeEvent = {
  (value: string | React.ChangeEvent<HTMLInputElement>): void;
  (value: { value: string | string[] }): void;
  (value: string | string[]): void;
  (value: number): void;
  (value: boolean): void;
  (value: FileList | null): void;
  (value: { value: Option[] }): void;
  (value?: string): void;
};

export type Option = {
  label: string;
  value: any;
};

export type FormFieldOption = string | number | boolean | object | Option;

// Expects truthy function return for error.
export type FormFieldValidationFunc = (...args: any[]) => boolean;

// Expects falsy regex match for error.
export type FormFieldValidationRegex = string;

// TODO: extract validate definition into type.
export type FormFieldValidation = (t: TFunction) =>
  | {
      regexp?: object;
      message?: string | React.ReactNode;
      status?: 'error' | 'info';
    }
  | ((...args: any[]) => any);

/** @todo native input props, input component props, type, and custom props */
/* export type FormFieldMetadata<
  T = typeof Inputs,
  P = FormFieldTypeType
> = T extends {}
  ? P extends keyof T
    ? FormFieldExtendedProps &
        // @ts-ignore
        ComponentProps<T[P]> & {
          type: P
          skipOptionTranslate?: boolean
        }
    : never
  : never */

export type FormFieldMetadata = {
  // Field component name to render
  type: FormFieldTypeType;

  // Key to "_data" property and unique identifier for field in form context
  name: string;

  // Key to "drafts.action.args" property
  // If set, prioritize it over key
  // TODO: remove, set due to inconsistent between property keys
  draftName?: string;

  // Field default value for controlled input
  defaultValue?: any;

  // Field value for controlled input
  value?: any;

  // Field previous value to display differences.
  valueDefault?: any;

  // List of value to be use by Select, CheckBoxGroup, RadioGroup
  options?: FormFieldOption[];

  // Apply to Select
  multiple?: boolean;

  // Apply to Checkbox and Radio
  checked?: boolean;

  // Field label to display
  label?: TFunctionResult | string | boolean;

  // If true, field will render as text instead of field
  readOnly?: boolean;

  // Whether the field edit-able and submit-able
  disabled?: boolean;

  // Whether the field has required validation
  // TODO: move to validation?
  required?: boolean;

  // FormField.validate
  validate?: FormFieldProps['validate'];

  // Simplified validate configuration,
  // list of functions that return validate prop.
  validation?: FormFieldValidation[];

  // Info text for FormField component.
  help?: TFunctionResult | string | boolean;

  // Input placeholder text.
  placeholder?: TFunctionResult | string | boolean;

  // Provides input level change handler.
  // DEVNOTE: explicitly list out all supported args types.
  onChange?:
    | ((value: React.ChangeEvent<HTMLInputElement>) => void)
    | ((value: { value: string }) => void)
    | ((value: { value: string[] }) => void)
    | ((value: { value: Option[] }) => void)
    | ((value: string) => void)
    | ((value: string[]) => void)
    | ((value: number) => void)
    | ((value: boolean) => void)
    | ((value: FileList | null) => void);

  // Pass through the option label instead of.
  skipOptionTranslate?: boolean;

  // Use the placeholder as is
  skipPlaceholderTranslate?: boolean;

  // Show changes against default value.
  tracked?: boolean;

  // Whether the field is displayed inline
  // Disables the flex sizing
  inline?: boolean;

  /* 
  Whether to sort options alphabetically by default,
  config object to provide options to avoid for sorting or accept callback function (callback logic still not implemented).
  */
  sortOptionsConfig?: boolean | { optionsToAvoid: Option[] };

  // Display `Optional` word for non-required field.
  showOptional?: boolean;

  // Provides additional property to allow open-ended customisation.
  // Will not be use in "Field" component, good for dynamic field data.
  config?: any;
};

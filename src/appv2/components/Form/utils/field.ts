import { TFunction } from 'react-i18next';
import {
  FormFieldMetadata,
  FormFieldType,
  FormFieldTypeType,
  FormFieldValidationFunc,
  FormFieldValidationRegex,
  FormFieldValidation
} from '../types';
import { getOptionLabel, getOptionValue } from './select';

/** @todo use `readOnly` to determine show optional? */
const excludeOptionalSuffixFields: FormFieldTypeType[] = [
  FormFieldType.StaticText
];

// Build FormField.validate prop.
export const validator =
  (
    validation: FormFieldValidationFunc | FormFieldValidationRegex,
    messageArg?: [string, { [k: string]: string | number }] | string | null,
    ...args: (string | ((data: any) => any))[]
  ): FormFieldValidation =>
  (t: TFunction) => {
    // DEVNOTE: Form do not support falsy value as validation error. e.g. empty string.
    // Resolve to message property with 'true' value to allow error state without message.
    const message = {
      message: messageArg
        ? typeof messageArg === 'object'
          ? t(...messageArg)
          : t(messageArg)
        : true
    };

    return typeof validation === 'function'
      ? (value: any, data: any) =>
          validation(
            value,
            ...args.map(key =>
              typeof key === 'function' ? key(data) : data[key]
            )
          ) && message
      : {
          regexp: new RegExp(validation),
          ...message
        };
  };

export const buildField = (
  {
    label: fieldLabel,
    help,
    placeholder: fieldPlaceholder,
    options: fieldOptions,
    skipOptionTranslate,
    skipPlaceholderTranslate,
    showOptional,
    sortOptionsConfig,
    validate: fieldValidate,
    validation: fieldValidation,
    ...field
  }: FormFieldMetadata,
  t: TFunction
): FormFieldMetadata => {
  const { name } = field;
  // Optional suffix on label.
  let label =
    fieldLabel &&
    (typeof fieldLabel === 'string'
      ? t(fieldLabel)
      : t('field', { context: name }));
  if (
    label &&
    showOptional &&
    !field.required &&
    !excludeOptionalSuffixFields.includes(field.type)
  ) {
    label = t('common.label.optionalSuffix', { label }) as string;
  }

  // Validate manipulation to FormField.validate prop,
  // merge validation into validate.
  let validate = fieldValidate && [
    ...(Array.isArray(fieldValidate) ? fieldValidate : [fieldValidate])
  ];
  if (fieldValidation) {
    validate = validate ?? [];
    fieldValidation.forEach(fieldValidator => {
      const fieldValidatorResult = fieldValidator(t);
      fieldValidatorResult && validate?.push(fieldValidatorResult);
    });
  }

  let options =
    fieldOptions &&
    fieldOptions.map(option => ({
      label: skipOptionTranslate
        ? t(getOptionLabel(option))
        : t('option', { context: getOptionLabel(option) }),
      value: getOptionValue(option)
    }));

  const optionsToAvoidWhileSorting = sortOptionsConfig
    ? typeof sortOptionsConfig === 'object'
      ? sortOptionsConfig.optionsToAvoid
      : []
    : undefined;
  if (optionsToAvoidWhileSorting !== undefined && options) {
    const optionsAfterSorting = options
      .filter(
        option =>
          !optionsToAvoidWhileSorting.some(
            optionToAvoid => optionToAvoid.label === option.label
          )
      )
      .sort((o1, o2) => o1.label.localeCompare(o2.label));
    options =
      optionsToAvoidWhileSorting.length && optionsAfterSorting
        ? [...optionsToAvoidWhileSorting, ...optionsAfterSorting]
        : optionsAfterSorting;
  }

  let placeholder = fieldPlaceholder;
  if (!skipPlaceholderTranslate && placeholder) {
    placeholder =
      typeof placeholder === 'string'
        ? t(placeholder)
        : t('placeholder', { context: name });
  }

  return {
    ...field,
    label,
    validate,
    help:
      help &&
      (typeof help === 'string' ? t(help) : t('help', { context: name })),
    placeholder,

    options
  };
};

export const buildFields = (
  fields: FormFieldMetadata[],
  t: TFunction
): FormFieldMetadata[] => fields.map(field => buildField(field, t));

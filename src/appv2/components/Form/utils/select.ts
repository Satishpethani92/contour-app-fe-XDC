import { FormFieldOption, Option } from '../types';
import { TFunction } from 'react-i18next';

type ValuesObject = { [key: string]: any };

type Values = string[] | ValuesObject | ValuesObject[];

const getLabel = (value: any, t?: TFunction, tOptions?: { key: string }) => {
  let label = value;
  if (t && tOptions) {
    label = t(tOptions.key, { context: value });
    if (label === tOptions.key) {
      label = t(tOptions.key);
    }
  }
  if (label === tOptions?.key && t) {
    label = t(value);
  }

  return label;
};

export const getOptions = (
  values: Values,
  valueKey?: keyof ValuesObject,
  labelKey?: keyof ValuesObject,
  t?: TFunction,
  tOptions?: { key: string }
): Option[] => {
  if (valueKey && labelKey) {
    return values.map((value: ValuesObject) => ({
      label: getLabel(value[labelKey], t, tOptions),
      value: value[valueKey]
    }));
  }

  if (Array.isArray(values)) {
    return values.map((value: any) => ({
      label: getLabel(value, t, tOptions),
      value
    }));
  }

  return Object.keys(values).map(key => ({
    label: getLabel(values[key], t, tOptions),
    value: key
  }));
};

export const getOptionLabel = (option: any): string => {
  if (typeof option === 'object' && option.label) {
    return option.label;
  }
  return option;
};

export const getOptionValue = (option: any): any => {
  if (typeof option === 'object' && option.value) {
    return option.value;
  }
  return option;
};

export const getOptionByValue = (item: FormFieldOption, options: any[]) => {
  const index = options.findIndex(
    option => getOptionValue(option) === getOptionValue(item)
  );
  return options[index];
};

export const getLabelByValue = (item: FormFieldOption, options?: any[]) => {
  return options?.length
    ? getOptionLabel(getOptionByValue(item, options))
    : getOptionLabel(item);
};

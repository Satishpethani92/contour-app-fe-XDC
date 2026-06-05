import { ComponentProps, useContext, useMemo } from 'react';
import { FormContext } from '@contour/ui-templates/components';
import { ElementOf } from 'src/types';
import { formatDateTime, DateTimeFormat } from 'src/appv2/utils/moment';
import { FormFieldMetadata, FormFieldType } from '../../types';
import { useFormContext } from '../../Form';
import TextWithDiff from '../../../TextWithDiff';
import { getOptionByValue, getOptionLabel } from '../../utils';

type UseFormFieldDiffChangesOptions = Pick<
  FormFieldMetadata,
  'options' | 'name' | 'label' | 'type'
> & {
  suppress?: boolean;
};

const getOptionLabelFinder =
  (options: FormFieldMetadata['options']) =>
  (value: FormFieldMetadata['value'] | FormFieldMetadata['valueDefault']) => {
    if (!options || !value) {
      return value ?? '';
    }
    return getOptionLabel(getOptionByValue(value, options));
  };

const getTextWithDiffs = ({
  label,
  options,
  value,
  valueDefault,
  type
}: Pick<FormFieldMetadata, 'options' | 'value' | 'valueDefault' | 'type'> & {
  label: string;
}): Pick<ComponentProps<typeof TextWithDiff>, 'source' | 'target'>[] => {
  const toOptionLabel = getOptionLabelFinder(options);
  const dateTimeValues = type === FormFieldType.DateInput;
  if (dateTimeValues) {
    return [
      {
        source: valueDefault
          ? formatDateTime(valueDefault, DateTimeFormat.ShortDate)
          : '',
        target: value ? formatDateTime(value, DateTimeFormat.ShortDate) : ''
      }
    ];
  }
  const arrayLikeValues = Array.isArray(value) || Array.isArray(valueDefault);
  if (arrayLikeValues) {
    const diffMap: Record<
      any,
      ElementOf<ReturnType<typeof getTextWithDiffs>>
    > = {};
    valueDefault?.forEach((element: any) => {
      diffMap[element] = {
        source: toOptionLabel(element)
      };
    });
    value?.forEach((element: any) => {
      diffMap[element] = {
        ...diffMap[element],
        target: toOptionLabel(element)
      };
    });
    return Object.values(diffMap).filter(
      ({ source, target }) => source !== target
    );
  }
  const booleanValues =
    typeof value === 'boolean' || typeof valueDefault === 'boolean';
  if (booleanValues) {
    return [
      value ? { source: '', target: label } : { source: label, target: '' }
    ];
  }
  return [
    { source: toOptionLabel(valueDefault), target: toOptionLabel(value) }
  ];
};

export default ({
  name,
  label,
  options,
  suppress,
  type
}: UseFormFieldDiffChangesOptions) => {
  const { useFormInput } = useContext(FormContext);
  const { trackable, useFormValueDefault } = useFormContext();
  const [formValue] = useFormInput(name, undefined, undefined);
  const formValueDefault = useFormValueDefault(name, undefined);

  return useMemo(
    () =>
      !suppress && trackable
        ? getTextWithDiffs({
            label: label as string,
            options,
            value: formValue,
            valueDefault: formValueDefault,
            type
          })
        : null,
    [formValue, formValueDefault, label, options, suppress, trackable, type]
  );
};

import { useContext, useMemo } from 'react';
import { FormContext } from '@contour/ui-templates/components';
import { hasDifferences } from 'src/appv2/utils/diff';
import { DateTimeFormat, toIsoFromFormat } from 'src/appv2/utils/moment';
import { useFormContext } from '../../Form';
import { FormFieldMetadata, FormFieldType } from '../../types';

export default ({ name, type }: Pick<FormFieldMetadata, 'name' | 'type'>) => {
  const { useFormInput } = useContext(FormContext);
  const { tracked, useFormValueDefault } = useFormContext();
  const [formValue] = useFormInput(name, undefined, undefined);
  const formValueDefault = useFormValueDefault(name, undefined);
  return useMemo(() => {
    if (!tracked) return;
    // quick fix to force comparison with undefined as empty string and avoid false positives
    const diffInput = { text1: formValue ?? '', text2: formValueDefault ?? '' };
    if (type === FormFieldType.DateInput) {
      diffInput.text1 = toIsoFromFormat(formValue, DateTimeFormat.ShortDate);
      diffInput.text2 = toIsoFromFormat(
        formValueDefault,
        DateTimeFormat.ShortDate
      );
    }
    return hasDifferences(diffInput);
  }, [formValue, formValueDefault, tracked, type]);
};

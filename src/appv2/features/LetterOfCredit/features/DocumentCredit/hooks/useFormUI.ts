import { useMemo } from 'react';
import { FlowAmendment } from 'src/types';
import { useFormStatus, useFormValue, useFormFlow } from '.';

/*
Todo: add field hidden logic at the field component level as well.
*/
type UseFormUI = {
  hideNestedDefault: boolean;
  isFieldHidden: (name: string) => boolean | undefined;
};

export default (): UseFormUI => {
  const { flow } = useFormFlow();
  const { isEditMode } = useFormStatus();
  const { formTracked } = useFormValue();
  const { formFlowConfig } = useFormFlow();

  return useMemo(
    () => ({
      hideNestedDefault:
        !formTracked || isEditMode || flow === FlowAmendment.CREATE_AMENDMENT,
      isFieldHidden: (name: string) =>
        formFlowConfig.fields[name]?.hidden || !flow
    }),
    [formTracked, isEditMode, flow, formFlowConfig.fields]
  );
};

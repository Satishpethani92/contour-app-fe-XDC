import { useCallback, useMemo } from 'react';
import { useFieldState } from 'src/appv2/components/Form';
import { Sections, getFormFlowReadOnly } from '../form';
import useFormFlow from './useFormFlow';

type UseFormReadOnly = {
  configReadOnly: boolean;
  contextReadOnly: boolean | undefined;
  commentReadOnly: boolean | undefined;
  fieldReadOnly: (name: string, readOnly?: boolean) => boolean | undefined;
};

export default (): UseFormReadOnly => {
  const { readOnly: contextReadOnly } = useFieldState();
  const { formFlowConfig } = useFormFlow();

  const configReadOnly = useMemo(() => {
    const {
      sections: { [Sections.comments]: comments, ...restSections },
      ...restConfig
    } = formFlowConfig;
    return getFormFlowReadOnly({ ...restConfig, sections: restSections });
  }, [formFlowConfig]);

  const commentReadOnly = useMemo(
    () => formFlowConfig.sections.comments?.readOnly ?? formFlowConfig.readOnly,
    [formFlowConfig]
  );

  const fieldReadOnly = useCallback(
    (name: string, readOnly?: boolean) =>
      readOnly || formFlowConfig.fields[name]?.readOnly,
    [formFlowConfig.fields]
  );

  return useMemo(
    () => ({
      configReadOnly,
      contextReadOnly,
      commentReadOnly,
      fieldReadOnly
    }),
    [commentReadOnly, configReadOnly, contextReadOnly, fieldReadOnly]
  );
};

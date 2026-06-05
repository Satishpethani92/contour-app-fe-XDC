import { FormContext as FCtx } from '@contour/ui-templates/components';
import { Dictionary, EntityId } from '@reduxjs/toolkit';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useFormContext } from './Form';
import { usePanelContext } from './FormPanel';
import { FormSliceState, getFieldsSelector } from './redux';
import { FormFieldMetadata } from './types';

export const useFields = (
  ids: EntityId[]
): [
  Dictionary<FormFieldMetadata>,
  React.Dispatch<React.SetStateAction<Dictionary<FormFieldMetadata>>>,
  Dictionary<FormFieldMetadata>
] => {
  const lookupFields = useSelector<
    FormSliceState,
    Dictionary<FormFieldMetadata>
  >(getFieldsSelector);

  const originalFields = useMemo(
    () =>
      ids.reduce((foundFields, id) => {
        foundFields[id] = lookupFields[id];
        return foundFields;
      }, {} as Dictionary<FormFieldMetadata>),
    [ids, lookupFields]
  );

  const [fields, setFields] = useState(originalFields);

  useEffect(() => {
    setFields(originalFields);
  }, [originalFields]);

  return [fields, setFields, originalFields];
};

type UseFieldStateOpts = {
  readOnly?: boolean;
  disabled?: boolean;
  tracked?: boolean;
};

export const useFieldState = (opts?: UseFieldStateOpts) => {
  const {
    readOnly: readOnlyForm,
    disabled: disabledForm,
    tracked: trackedForm,
    preview: isFormInPreviewMode
  } = useFormContext();
  const { readOnly: readOnlyPanel } = usePanelContext();

  /**
   * readOnly: take highest priority from preview mode (all fields needs to readonly),then opts, then panel, then form.
   */
  return useMemo(
    () => ({
      readOnly:
        isFormInPreviewMode ?? opts?.readOnly ?? readOnlyPanel ?? readOnlyForm,
      disabled: opts?.disabled ?? disabledForm,
      tracked: opts?.tracked ?? trackedForm
    }),
    [
      disabledForm,
      isFormInPreviewMode,
      opts?.disabled,
      opts?.readOnly,
      opts?.tracked,
      readOnlyForm,
      readOnlyPanel,
      trackedForm
    ]
  );
};

type UseFieldNestedFieldsStateOpts = {
  defaultState?: boolean;
  name: string;
  value?: any;
  initialValue?: any;
};

export const useFieldNestedFieldsState = ({
  name,
  defaultState,
  value,
  initialValue
}: UseFieldNestedFieldsStateOpts) => {
  const [reveal, setReveal] = useState(defaultState ?? false);
  const { useFormInput } = useContext(FCtx);
  const [formValue] = useFormInput(name, value, initialValue);
  useEffect(() => {
    typeof defaultState === 'boolean' && setReveal(defaultState);
  }, [defaultState]);
  useEffect(() => {
    setReveal(formValue as boolean);
  }, [formValue]);
  return [reveal, setReveal] as [typeof reveal, typeof setReveal];
};

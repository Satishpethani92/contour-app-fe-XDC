import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FormFieldMetadata } from 'src/appv2/components/Form';
import {
  fieldsAdded,
  fieldsRemoved,
  hasPanelsErrorSelector
} from 'src/appv2/components/Form/redux';
import { useAppDispatch } from 'src/store';
import { Nullable } from 'src/types';
import {
  DocumentCreditForm,
  formdataSelector,
  formStateSelector,
  updateFormdata,
  updateFormstate,
  removeFormdata,
  DocumentCreditFormState,
  formdataDefaultSelector,
  formdataSnapshotSelector
} from '../redux';

type UseFormValueReturn = {
  formValue: DocumentCreditForm;
  formValueDefault: Nullable<DocumentCreditForm>;
  formValueSnapshot: Nullable<DocumentCreditForm>;
  formTouched: boolean;
  formValid: boolean;
  formTracked: boolean;
  formHideLengthRestriction: boolean;
  formError: boolean;
  addFormField: (
    fields: FormFieldMetadata[],
    values?: DocumentCreditForm,
    withValue?: boolean
  ) => void;
  removeFormField: (keys: (keyof DocumentCreditForm)[]) => void;
  setFormValue: (
    nextValue: DocumentCreditForm,
    touched?: Record<string, boolean>
  ) => void;
  setFormValid: (valid: boolean) => void;
  setFormTracked: (tracked: boolean) => void;
};

export default (): UseFormValueReturn => {
  const [dispatch] = useAppDispatch();
  const formError = useSelector(hasPanelsErrorSelector);
  const formValue = useSelector(formdataSelector);
  const formValueDefault = useSelector(formdataDefaultSelector);
  const formValueSnapshot = useSelector(formdataSnapshotSelector);
  const {
    valid: formValid,
    tracked: formTracked,
    touched: formTouched,
    hideLengthRestriction: formHideLengthRestriction
  } = useSelector(formStateSelector);

  const setFormValue = useCallback(
    (nextValue: DocumentCreditForm, touched?: Record<string, boolean>) => {
      dispatch(updateFormdata(nextValue));
      touched && dispatch(updateFormstate({ touched }));
    },
    [dispatch]
  );

  const addFormField = useCallback(
    (
      fields: FormFieldMetadata[],
      values?: DocumentCreditForm,
      withValue?: boolean
    ) => {
      if (withValue) {
        dispatch(
          updateFormdata(
            fields.reduce((accu, { name }) => {
              return {
                ...accu,
                [name]: values?.[name] ?? formValue[name] ?? ''
              };
            }, {})
          )
        );
      }
      dispatch(fieldsAdded(fields));
    },
    [dispatch, formValue]
  );

  const removeFormField = useCallback(
    (keys: (keyof DocumentCreditForm)[]) => {
      dispatch(removeFormdata(keys));
      dispatch(fieldsRemoved(keys));
    },
    [dispatch]
  );

  const setFormState = useCallback(
    (state: Partial<DocumentCreditFormState>) => {
      dispatch(updateFormstate(state));
    },
    [dispatch]
  );

  return useMemo(
    () => ({
      formValue,
      formValueDefault,
      formValueSnapshot,
      formTouched: !!formTouched,
      formValid,
      formTracked,
      formHideLengthRestriction,
      formError,
      addFormField,
      removeFormField,
      setFormValue,
      setFormValid: (valid: boolean) => {
        setFormState({ valid });
      },
      setFormTracked: (tracked: boolean) => {
        setFormState({ tracked });
      }
    }),
    [
      formValue,
      formValueDefault,
      formValueSnapshot,
      formTouched,
      formValid,
      formTracked,
      formHideLengthRestriction,
      formError,
      addFormField,
      removeFormField,
      setFormValue,
      setFormState
    ]
  );
};

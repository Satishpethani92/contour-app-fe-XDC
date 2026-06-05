import React from 'react';
import { useEffect } from 'react';
import { useAppDispatch } from 'src/store';
import {
  useFormAlerts,
  useFormFlow,
  useFormValue,
  useLinearState
} from '../../hooks';
import DocumentCreditForm from '../../components/DocumentCreditForm';
import DocumentCreditLayout from '../../components/DocumentCreditLayout';
import DocumentCreditNav from '../../components/DocumentCreditNav';
import { useDocumentCreditContext } from '../../context';
import { initialiseAmendForm } from './redux';
import DocumentCreditAmendActions from './DocumentCreditAmendActions';
import { formFlow } from './form';
import { useAmendFormActions } from './hooks';

const DocumentCreditAmend = () => {
  const { setContext } = useDocumentCreditContext();
  const [dispatch] = useAppDispatch();
  const { linearId } = useLinearState();
  const alert = useFormAlerts();
  const { flow } = useFormFlow();
  const {
    formId,
    formRef,
    formSubmit,
    onFormChange,
    onFormValidate,
    onFormSubmit,
    goBack
  } = useAmendFormActions();
  const {
    formValue,
    formValueDefault,
    formTracked,
    formHideLengthRestriction
  } = useFormValue();

  useEffect(() => {
    linearId && dispatch(initialiseAmendForm(linearId));
  }, [dispatch, linearId]);

  useEffect(() => {
    setContext({
      formConfig: flow ? formFlow[flow] : undefined
    });
  }, [flow, setContext]);

  return (
    <DocumentCreditLayout>
      {{
        header: {
          left: <DocumentCreditNav onClick={goBack} />,
          right: <DocumentCreditAmendActions onSubmit={formSubmit} />
        },
        main: (
          <DocumentCreditForm
            ref={formRef}
            container={formId}
            value={formValue}
            alert={alert}
            validate="submit"
            onChange={onFormChange}
            onValidate={onFormValidate}
            onSubmit={onFormSubmit}
            valueDefault={formValueDefault ?? undefined}
            tracked={formTracked}
            hideLengthRestriction={formHideLengthRestriction}
          />
        )
      }}
    </DocumentCreditLayout>
  );
};

export default DocumentCreditAmend;

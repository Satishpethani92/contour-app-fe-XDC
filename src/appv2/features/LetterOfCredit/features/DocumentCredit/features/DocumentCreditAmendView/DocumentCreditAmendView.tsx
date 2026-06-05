import React from 'react';
import { useEffect } from 'react';
import { useAppDispatch } from 'src/store';
import {
  useFormFlow,
  useFormAlerts,
  useFormValue,
  useFormUser,
  useLinearState,
  useFormReadOnly
} from '../../hooks';
import DocumentCreditForm from '../../components/DocumentCreditForm';
import DocumentCreditLayout from '../../components/DocumentCreditLayout';
import DocumentCreditNav from '../../components/DocumentCreditNav';
import { useDocumentCreditContext } from '../../context';
import { initialiseAmendViewForm } from './redux';
import { useAmendViewFormActions } from './hooks';
import { formFlow, flowReceiveParty, editableFlows } from './form';
import DocumentCreditAmendViewActions from './DocumentCreditAmendViewActions';

const DocumentCreditAmendView = () => {
  const { setContext } = useDocumentCreditContext();
  const { linearId } = useLinearState();
  const [dispatch] = useAppDispatch();
  const alert = useFormAlerts();
  const { flow } = useFormFlow();
  const { configReadOnly } = useFormReadOnly();
  const { userHasCreateAction, userHasRespondAction } = useFormUser();
  const {
    formValue,
    formValueDefault,
    formTracked,
    formHideLengthRestriction
  } = useFormValue();
  const {
    formId,
    formRef,
    formSubmit,
    onFormChange,
    onFormValidate,
    onFormSubmit,
    viewMode,
    revertMode,
    goBack
  } = useAmendViewFormActions();

  useEffect(() => {
    linearId && dispatch(initialiseAmendViewForm(linearId));
  }, [dispatch, linearId]);

  useEffect(() => {
    !userHasCreateAction && !userHasRespondAction ? viewMode() : revertMode();
  }, [viewMode, revertMode, userHasCreateAction, userHasRespondAction]);

  useEffect(() => {
    setContext({
      formConfig: flow ? formFlow[flow] : undefined,
      formReceivers: flow ? flowReceiveParty[flow] : undefined,
      formFlowsEditable: editableFlows
    });
  }, [flow, setContext]);

  return (
    <DocumentCreditLayout>
      {{
        header: {
          left: <DocumentCreditNav onClick={goBack} />,
          right: <DocumentCreditAmendViewActions onSubmit={formSubmit} />
        },
        main: (
          <DocumentCreditForm
            ref={formRef}
            alert={alert}
            value={formValue}
            valueDefault={formValueDefault ?? undefined}
            tracked={formTracked}
            container={!configReadOnly ? formId : undefined}
            onChange={!configReadOnly ? onFormChange : undefined}
            onValidate={onFormValidate}
            onSubmit={onFormSubmit}
            hideLengthRestriction={formHideLengthRestriction}
          />
        )
      }}
    </DocumentCreditLayout>
  );
};

export default DocumentCreditAmendView;

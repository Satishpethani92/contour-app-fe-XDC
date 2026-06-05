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
import { initialiseLatestForm, loadCancelFlow } from './redux';
import DocumentCreditLatestActions from './DocumentCreditLatestActions';
import { formFlow, flowReceiveParty } from './form';
import { useLatestFormActions } from './hooks';

const DocumentCreditLatest = () => {
  const { setContext } = useDocumentCreditContext();
  const { linearId } = useLinearState();
  const [dispatch] = useAppDispatch();
  const alert = useFormAlerts();
  const { flow } = useFormFlow();
  const { configReadOnly } = useFormReadOnly();
  const { userFormParty, userHasCreateAction, userHasRespondAction } =
    useFormUser();
  const {
    formId,
    formRef,
    onFormChange,
    onFormValidate,
    onFormSubmit,
    viewMode,
    revertMode,
    goBack
  } = useLatestFormActions();
  const { formValue, formHideLengthRestriction } = useFormValue();

  useEffect(() => {
    linearId && dispatch(initialiseLatestForm(linearId));
  }, [dispatch, linearId]);

  useEffect(() => {
    userFormParty.issuingBank && dispatch(loadCancelFlow());
  }, [dispatch, userFormParty.issuingBank]);

  useEffect(() => {
    !userHasCreateAction && !userHasRespondAction ? viewMode() : revertMode();
  }, [viewMode, revertMode, userHasCreateAction, userHasRespondAction]);

  useEffect(() => {
    setContext({
      formConfig: flow ? formFlow[flow] : undefined,
      formReceivers: flow ? flowReceiveParty[flow] : undefined
    });
  }, [flow, setContext]);

  return (
    <DocumentCreditLayout>
      {{
        header: {
          left: <DocumentCreditNav onClick={goBack} />,
          right: <DocumentCreditLatestActions />
        },
        main: (
          <DocumentCreditForm
            ref={formRef}
            alert={alert}
            value={formValue}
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

export default DocumentCreditLatest;

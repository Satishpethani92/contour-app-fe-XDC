import React from 'react';
import { useEffect, useMemo } from 'react';
import { useAppDispatch } from 'src/store';
import {
  useFormFlow,
  useFormAlerts,
  useFormValue,
  useFormUser,
  useLinearState,
  useFormReadOnly,
  useFormStatus
} from '../../hooks';
import DocumentCreditForm from '../../components/DocumentCreditForm';
import DocumentCreditLayout from '../../components/DocumentCreditLayout';
import DocumentCreditNav from '../../components/DocumentCreditNav';
import { useDocumentCreditContext } from '../../context';
import { initialiseViewForm } from './redux';
import DocumentCreditViewActions from './DocumentCreditViewActions';
import { useViewFormActions } from './hooks';
import { editableFlows, formFlow, flowReceiveParty } from './form';
import { FormValueDefaultBaseline } from '../../form';

const DocumentCreditView = () => {
  const { formConfig, setContext } = useDocumentCreditContext();
  const { linearId } = useLinearState();
  const [dispatch] = useAppDispatch();
  const alert = useFormAlerts();
  const { flow } = useFormFlow();
  const { configReadOnly } = useFormReadOnly();
  const { userHasCreateAction, userHasRespondAction } = useFormUser();
  const { isDraft } = useFormStatus();
  const {
    formValue,
    formValueDefault,
    formValueSnapshot,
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
  } = useViewFormActions();

  useEffect(() => {
    linearId && dispatch(initialiseViewForm(linearId));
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

  const formDefault = useMemo(
    () =>
      formConfig?.diffBaseline === FormValueDefaultBaseline.Current && !isDraft
        ? formValueSnapshot
        : formValueDefault,
    [formConfig?.diffBaseline, formValueDefault, formValueSnapshot, isDraft]
  );

  return (
    <DocumentCreditLayout>
      {{
        header: {
          left: <DocumentCreditNav onClick={goBack} />,
          right: <DocumentCreditViewActions onSubmit={formSubmit} />
        },
        main: (
          <DocumentCreditForm
            ref={formRef}
            alert={alert}
            value={formValue}
            valueDefault={formDefault ?? undefined}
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

export default DocumentCreditView;

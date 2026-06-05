import React from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import useQuery, { QueryKey } from 'src/appv2/hooks/useQuery';
import {
  useFormAlerts,
  useFormFlow,
  useFormParty,
  useFormValue
} from '../../hooks';
import DocumentCreditForm from '../../components/DocumentCreditForm';
import DocumentCreditLayout from '../../components/DocumentCreditLayout';
import DocumentCreditNav from '../../components/DocumentCreditNav';
import { useDocumentCreditContext } from '../../context';
import { initialiseCreateForm } from './redux';
import DocumentCreditCreateActions from './DocumentCreditCreateActions';
import { formFlow } from './form';
import { useCreateFormActions } from './hooks';
import { templatedataSelector } from '../../redux';
import { useAppI18nContext } from '../../i18n';

const DocumentCreditCreate = () => {
  const { setContext } = useDocumentCreditContext();
  const [dispatch] = useAppDispatch();
  const [templateId] = useQuery(QueryKey.template);
  const [linearId] = useQuery(QueryKey.linear);
  const alert = useFormAlerts();
  const { flow } = useFormFlow();
  const { setFormVersion } = useFormParty();
  const templateData = useSelector(templatedataSelector);
  const {
    formId,
    formRef,
    formSubmit,
    onFormChange,
    onFormValidate,
    onFormSubmit,
    goBack
  } = useCreateFormActions();
  const { formValue, formHideLengthRestriction } = useFormValue();
  const t = useAppI18nContext();

  useEffect(() => {
    dispatch(initialiseCreateForm({ linearId, templateId, t }));
  }, [dispatch, linearId, templateId, t]);

  /*
   *@note: Set the create form version based on the template data
   */
  useEffect(() => {
    if (templateData && templateId) {
      setFormVersion({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateData, templateId]);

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
          right: <DocumentCreditCreateActions onSubmit={formSubmit} />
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
            hideLengthRestriction={formHideLengthRestriction}
          />
        )
      }}
    </DocumentCreditLayout>
  );
};

export default DocumentCreditCreate;

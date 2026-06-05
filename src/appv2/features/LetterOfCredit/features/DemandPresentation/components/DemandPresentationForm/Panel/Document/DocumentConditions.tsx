import React from 'react';
import { useContext } from 'react';
import {
  FieldText,
  FormContext,
  FormPanelCollapsible,
  FormPanelContent,
  usePanelContext
} from 'src/appv2/components/Form';
import { Document } from 'src/types';
import { useAppI18nContext } from '../../../../i18n';

type DocumentConditionsProps = {
  document: Document;
};

const DocumentConditions = ({ document }: DocumentConditionsProps) => {
  const { readOnly: readOnlyForm } = useContext(FormContext);
  const { readOnly: readOnlyPanel } = usePanelContext();
  const readOnly = readOnlyPanel ?? readOnlyForm;
  const t = useAppI18nContext();

  const content = (
    <FormPanelContent>
      <FieldText
        label={t('field', { context: 'document:conditions' })}
        value={document.description}
      />
    </FormPanelContent>
  );

  if (readOnly) return content;
  return (
    <FormPanelCollapsible
      label={t('action', { context: 'showDocumentConditions' })}
      altLabel={t('action', { context: 'hideDocumentConditions' })}
    >
      {content}
    </FormPanelCollapsible>
  );
};

export default DocumentConditions;

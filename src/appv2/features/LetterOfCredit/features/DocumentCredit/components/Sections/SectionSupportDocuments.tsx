import React from 'react';
import { useMemo } from 'react';
import {
  FieldFiles,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { Sections, SupportDocuments } from '../../form';
import { useFormValue } from '../../hooks';
import { useAppI18nContext } from '../../i18n';

type SectionSupportDocumentsProps = {
  readOnly?: boolean;
};

const SectionSupportDocuments = (props: SectionSupportDocumentsProps) => {
  const t = useAppI18nContext();
  const { formValue } = useFormValue();

  const hasAttachments = useMemo(
    () => !!formValue[SupportDocuments.attachments]?.length,
    [formValue]
  );

  return hasAttachments ? (
    <FormPanel
      title={t('section', { context: Sections.supportDocuments })}
      description={t('sectionText', { context: Sections.supportDocuments })}
      {...props}
    >
      <FormPanelContent>
        <FieldFiles name={SupportDocuments.attachments} />
      </FormPanelContent>
    </FormPanel>
  ) : null;
};

export default SectionSupportDocuments;

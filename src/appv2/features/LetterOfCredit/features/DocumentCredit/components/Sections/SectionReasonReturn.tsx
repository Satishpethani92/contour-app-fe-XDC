import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { ReasonReturn, Sections } from '../../form';
import { useFormValidation } from '../../hooks';
import { useAppI18nContext } from '../../i18n';

type SectionReasonReturnProps = {
  readOnly?: boolean;
};

const SectionReasonReturn = (props: SectionReasonReturnProps) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();

  return (
    <FormPanel
      title={t('section', { context: Sections.reasonReturn })}
      {...props}
    >
      <FormPanelContent>
        <FormField
          name={ReasonReturn.returnReason}
          fieldProps={{ validation: emptyValidation }}
        />
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionReasonReturn;

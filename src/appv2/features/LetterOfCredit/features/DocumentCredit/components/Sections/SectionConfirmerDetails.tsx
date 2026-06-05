import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { ConfirmerDetails, Sections } from '../../form';
import { useFormValidation } from '../../hooks';
import { useAppI18nContext } from '../../i18n';

type SectionConfirmerDetailsProps = {
  readOnly?: boolean;
};

const SectionConfirmerDetails = (props: SectionConfirmerDetailsProps) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();

  return (
    <FormPanel
      title={t('section', { context: Sections.confirmerDetails })}
      {...props}
    >
      <FormPanelContent>
        <FormField
          name={ConfirmerDetails.confirmedLCRef}
          fieldProps={{ validation: emptyValidation }}
        />
        <></>
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionConfirmerDetails;

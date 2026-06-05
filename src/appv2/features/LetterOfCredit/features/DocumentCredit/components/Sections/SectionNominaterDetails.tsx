import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { NominaterDetails, Sections } from '../../form';
import { useFormValidation } from '../../hooks';
import { useAppI18nContext } from '../../i18n';

type SectionNominaterDetailsProps = {
  readOnly?: boolean;
};

const SectionNominaterDetails = (props: SectionNominaterDetailsProps) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();

  return (
    <FormPanel
      title={t('section', { context: Sections.nominaterDetails })}
      {...props}
    >
      <FormPanelContent>
        <FormField
          name={NominaterDetails.availableWithLCRef}
          fieldProps={{ validation: emptyValidation }}
        />
        <></>
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionNominaterDetails;

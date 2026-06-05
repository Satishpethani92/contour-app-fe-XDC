import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { AdviserDetails, Sections } from '../../form';
import { useFormValidation } from '../../hooks';
import { useAppI18nContext } from '../../i18n';

type SectionAdviserDetailsProps = {
  readOnly?: boolean;
};

const SectionAdviserDetails = (props: SectionAdviserDetailsProps) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();

  return (
    <FormPanel
      title={t('section', { context: Sections.adviserDetails })}
      {...props}
    >
      <FormPanelContent>
        <FormField
          name={AdviserDetails.advisedLCRef}
          fieldProps={{ validation: emptyValidation }}
        />
        <></>
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionAdviserDetails;

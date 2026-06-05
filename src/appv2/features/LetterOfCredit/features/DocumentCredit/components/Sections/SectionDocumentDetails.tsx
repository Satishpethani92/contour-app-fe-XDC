import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { DocumentDetails, Sections } from '../../form';
import { useFormValue } from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import { FieldDocumentsRequired } from '../Fields';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

type SectionDocumentDetailsProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

const SectionDocumentDetails = (props: SectionDocumentDetailsProps) => {
  const t = useAppI18nContext();
  const { formValue } = useFormValue();

  return (
    <FormPanel
      title={t('section', { context: Sections.documentDetails })}
      {...props}
    >
      <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
        {props.isSwiftToggle && (
          <TagContainer
            left="252px"
            style={{ width: 'fit-content' }}
            bottom="62px"
          >
            <Tags
              text={t('common.label.documentsRequired')}
              fontWeight={fontWeights.semiBold}
              number="46A"
            />
          </TagContainer>
        )}
      </div>
      <FieldDocumentsRequired />
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField name={DocumentDetails.detailsCharges} />
          {props.isSwiftToggle && (
            <TagContainer
              left="218px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.charges')}
                fontWeight={fontWeights.semiBold}
                number="71D"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      <FormPanelContent>
        <div style={{ marginBottom: props.isSwiftToggle ? '-24px' : 0 }}>
          <FormField name={DocumentDetails.additionalConditions} />
          {props.isSwiftToggle && (
            <TagContainer
              left="328px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t('common.label.additionalConditions')}
                fontWeight={fontWeights.semiBold}
                number="47A"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
      {formValue[DocumentDetails.issuerClause] && (
        <FormPanelContent>
          <FormField name={DocumentDetails.issuerClause} />
        </FormPanelContent>
      )}
      {formValue[DocumentDetails.instructionsToPayingBank] && (
        <FormPanelContent>
          <FormField name={DocumentDetails.instructionsToPayingBank} />
        </FormPanelContent>
      )}
    </FormPanel>
  );
};

export default SectionDocumentDetails;

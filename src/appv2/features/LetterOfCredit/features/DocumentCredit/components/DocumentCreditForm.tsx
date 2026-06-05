import React from 'react';
import { OneMainForm, OneMainFormProps } from '@contour/ui-templates';
import { Text } from '@contour/ui-templates/components';
import { forwardRef, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';
import {
  Form,
  FormElement,
  FormProps,
  FormScrollSpy
} from 'src/appv2/components/Form';
import { DocumentCreditContainer } from '../form';
import { useFormFlow, useFormInformation } from '../hooks';
import { useAppI18nContext } from '../i18n';
import {
  DocumentCreditForm as DocumentCreditFormType,
  IDENTIFIER
} from '../redux';
import {
  SectionActivityLogs,
  SectionAdviserDetails,
  SectionBankDetailsAndMarkAsIssuerDetails,
  SectionBanks,
  SectionComments,
  SectionConfirmerDetails,
  SectionCorporates,
  SectionDocumentDetails,
  SectionIssuerDetails,
  SectionKeyTerms,
  SectionNominaterDetails,
  SectionReasonReturn,
  SectionShipmentDetails,
  SectionSupportDocuments
} from './Sections';
import SectionMarkAsIssueDetailsForAmedment from './Sections/SectionMarkAsIssueDetailsForAmedment';
import { colors, fontWeights } from 'src/app/ui/components/Variables';
import styled from 'styled-components';

export type DocumentCreditFormProps = FormProps<DocumentCreditFormType> & {
  alert?: OneMainFormProps['alert'];
  preview?: boolean;
};

export const Tags = styled(({ text, number, className, ...props }) => (
  <div {...props} className={className}>
    <Text size="xsmall" color={colors.functionalBlue}>
      {text}
    </Text>
    <Text size="xsmall" weight="bold" color={colors.functionalBlue}>
      {number}
    </Text>
  </div>
))`
  box-sizing: border-box;
  border-radius: 4px;
  display: flex;
  align-items: center;
  max-width: 100%;
  overflow: hidden;
  padding: 2px 8px;
  white-space: nowrap;
  text-overflow: ellipsis;
  gap: 4px;
  font-weight: ${fontWeights.regular};
  line-height: 18px;
  background: ${colors.bglightBlueLight};
`;

export const TagContainer = styled.div<{
  right?: string;
  left?: string;
  top?: string;
  bottom?: string;
}>`
  position: relative;
  right: ${({ right }) => (right ? right : '0px')};
  height: fit-content;
  left: ${({ left }) => (left ? left : '')};
  top: ${({ top }) => (top ? top : '')};
  bottom: ${({ bottom }) => (bottom ? bottom : '')};
`;

const DocumentCreditForm = forwardRef<FormElement, DocumentCreditFormProps>(
  ({ alert, preview, readOnly: readOnlyProp, ...formProps }, ref) => {
    const t = useAppI18nContext();
    const { formFlowConfig } = useFormFlow();
    const [isSwiftToggle, setIsSwiftToggle] = useState(false);

    const { title, tags, descriptionProps } = useFormInformation({
      t,
      ns: [IDENTIFIER],
      preview
    });

    const toggleSwift = () => {
      setIsSwiftToggle(prev => !prev);
    };

    const readOnly = useMemo(
      () => preview ?? readOnlyProp ?? formFlowConfig.readOnly,
      [preview, readOnlyProp, formFlowConfig.readOnly]
    );

    return (
      <OneMainForm
        sticky
        tags={tags}
        title={title}
        titleBottom={
          descriptionProps && (
            <Text>
              <Trans
                {...descriptionProps}
                components={{
                  bold: <strong />
                }}
              />
            </Text>
          )
        }
        alert={alert}
        id={!preview ? DocumentCreditContainer : undefined}
      >
        {{
          nav: !preview && (
            <FormScrollSpy
              header={t('title', { context: 'nav' })}
              container={DocumentCreditContainer}
              toggleSwift={toggleSwift}
              isSwiftToggle={isSwiftToggle}
            />
          ),
          main: (
            <Form
              ref={ref}
              noSpy={preview}
              readOnly={readOnly}
              messages={{ required: t('validation', { context: 'required' }) }}
              preview={preview}
              {...formProps}
            >
              {formFlowConfig.sections.reasonReturn && (
                <SectionReasonReturn
                  readOnly={
                    preview ?? formFlowConfig.sections.reasonReturn.readOnly
                  }
                />
              )}
              {formFlowConfig.sections.issuerDetails && (
                <SectionIssuerDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.issuerDetails?.readOnly
                  }
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.bankDetailsAndMarkAsIsserDetails && (
                <SectionBankDetailsAndMarkAsIssuerDetails
                  readOnly={
                    preview ??
                    formFlowConfig.sections.bankDetailsAndMarkAsIsserDetails
                      .readOnly
                  }
                />
              )}
              {formFlowConfig.sections.amendmentMarkAsIssuerDetails && (
                <SectionMarkAsIssueDetailsForAmedment
                  readOnly={
                    preview ??
                    formFlowConfig.sections.amendmentMarkAsIssuerDetails
                      .readOnly
                  }
                />
              )}
              {formFlowConfig.sections.confirmerDetails && (
                <SectionConfirmerDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.confirmerDetails.readOnly
                  }
                />
              )}
              {formFlowConfig.sections.nominaterDetails && (
                <SectionNominaterDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.nominaterDetails.readOnly
                  }
                />
              )}
              {formFlowConfig.sections.adviserDetails && (
                <SectionAdviserDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.adviserDetails.readOnly
                  }
                />
              )}
              {formFlowConfig.sections.corporates && (
                <SectionCorporates
                  readOnly={
                    preview ?? formFlowConfig.sections.corporates.readOnly
                  }
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.banks && (
                <SectionBanks
                  readOnly={preview ?? formFlowConfig.sections.banks.readOnly}
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.keyTerms && (
                <SectionKeyTerms
                  readOnly={
                    preview ?? formFlowConfig.sections.keyTerms.readOnly
                  }
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.shipmentDetails && (
                <SectionShipmentDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.shipmentDetails.readOnly
                  }
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.documentDetails && (
                <SectionDocumentDetails
                  readOnly={
                    preview ?? formFlowConfig.sections.documentDetails.readOnly
                  }
                  isSwiftToggle={isSwiftToggle}
                />
              )}
              {formFlowConfig.sections.supportDocuments && (
                <SectionSupportDocuments
                  readOnly={
                    preview ?? formFlowConfig.sections.supportDocuments.readOnly
                  }
                />
              )}
              {formFlowConfig.sections.comments && !preview && (
                <SectionComments
                  readOnly={
                    preview ?? formFlowConfig.sections.comments.readOnly
                  }
                />
              )}
              {!preview && <SectionActivityLogs />}
            </Form>
          )
        }}
      </OneMainForm>
    );
  }
);

export default DocumentCreditForm;

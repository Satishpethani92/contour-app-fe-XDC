import React from 'react';
import {
  FormField,
  FormPanel,
  FormPanelContent,
  validator
} from 'src/appv2/components/Form';
import { IssuerDetails, Sections } from '../../form';
import { useFormStatus, useFormValidation } from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import {
  issuedAmendmentsNumbersSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { TagContainer, Tags } from '../DocumentCreditForm';
import { fontWeights } from 'src/app/ui/components/Variables';

type SectionIssuerDetailsProps = {
  readOnly?: boolean;
  isSwiftToggle: boolean;
};

const SectionIssuerDetails = (props: SectionIssuerDetailsProps) => {
  const t = useAppI18nContext();
  const { emptyValidation } = useFormValidation();
  const { stateType, isAmendment } = useFormStatus();
  const issuedAmendmentNumbers = useSelector(issuedAmendmentsNumbersSelector);
  const documentVersion = useSelector(versionSelector);

  return (
    <FormPanel
      title={t('section', { context: Sections.issuerDetails })}
      {...props}
    >
      {stateType?.LOCApplicationState && (
        <FormPanelContent>
          <div>
            <FormField
              name={IssuerDetails.issuedLCRef}
              fieldProps={{ validation: emptyValidation }}
            />
            {props.isSwiftToggle && (
              <TagContainer
                left="172px"
                style={{ width: 'fit-content' }}
                bottom="84%"
              >
                <Tags
                  text={t('common.label.documentaryCreditNumber')}
                  fontWeight={fontWeights.semiBold}
                  number="20"
                />
              </TagContainer>
            )}
          </div>
        </FormPanelContent>
      )}
      {isAmendment &&
        isVersionCompatible(Feature.NumberOfAmendment, documentVersion) && (
          <FormPanelContent>
            <FormField
              name={IssuerDetails.numberOfAmendment}
              fieldProps={{
                validation: [
                  ...emptyValidation,
                  validator((value?: any) => {
                    return issuedAmendmentNumbers.includes(value);
                  }, 'validation_duplicateAmendmentNumber')
                ]
              }}
            />
          </FormPanelContent>
        )}
      <FormPanelContent>
        <FormField name={IssuerDetails.issuerClause} />
      </FormPanelContent>
      <FormPanelContent>
        <div>
          <FormField name={IssuerDetails.instructionsToPayingBank} />
          {props.isSwiftToggle && (
            <TagContainer
              left="464px"
              style={{ width: 'fit-content' }}
              bottom="84%"
            >
              <Tags
                text={t(
                  'common.label.instructionsToPaying/Accepting/NegotiatingBank'
                )}
                fontWeight={fontWeights.semiBold}
                number="78"
              />
            </TagContainer>
          )}
        </div>
      </FormPanelContent>
    </FormPanel>
  );
};

export default SectionIssuerDetails;

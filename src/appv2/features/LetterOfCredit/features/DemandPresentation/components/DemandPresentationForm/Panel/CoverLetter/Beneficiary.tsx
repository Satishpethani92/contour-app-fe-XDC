import React from 'react';
import { Box, FormContext } from '@contour/ui-templates/components';
import { useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  FormContext as FCtx,
  FieldText,
  FormField,
  FormPanel,
  FormPanelContent,
  usePanelContext
} from 'src/appv2/components/Form';
import { draftActionArgs } from 'src/appv2/utils/api/draft';
import { beneficiaryCoverLetter } from 'src/appv2/utils/api/presentationState';
import { CoverLetterInstruction, CoverLetterInstructionType } from 'src/types';
import { getDPEntitySelector, getDPInfoSelector } from '../../../../redux';
import { BeneficiaryCoverLetter } from '../../../../core';
import { useIsCreateDP } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';

const AdditionalInstructionFields = ({
  instruction,
  readOnly
}: {
  readOnly?: boolean;
  instruction?: CoverLetterInstructionType;
}) => {
  if (!instruction) return null;
  if (instruction === CoverLetterInstruction.NONE) return null;
  return (
    <>
      {instruction === CoverLetterInstruction.PAYMENT && (
        <FormField
          name={BeneficiaryCoverLetter.checkingRequired}
          fieldProps={{ readOnly }}
        />
      )}
      <FormField
        name={BeneficiaryCoverLetter.additionalInstructions}
        fieldProps={{ readOnly }}
      />
    </>
  );
};

const ReadOnlyInstructions = () => {
  const t = useAppI18nContext();
  const { useFormInput } = useContext(FormContext);
  const [instruction] = useFormInput(
    BeneficiaryCoverLetter.instructions,
    undefined,
    undefined
  );

  const textValue = useMemo(() => {
    if (!instruction) return null;
    return t('option', {
      context: `${BeneficiaryCoverLetter.instructions}:${instruction}`
    });
  }, [instruction, t]);

  return (
    <Box>
      <FieldText
        label={t('field', { context: BeneficiaryCoverLetter.instructions })}
        value={textValue}
      />
      <AdditionalInstructionFields instruction={instruction} />
    </Box>
  );
};

const Instructions = () => {
  const { readOnly: readOnlyForm } = useContext(FCtx);
  const { readOnly: readOnlyPanel } = usePanelContext();
  const readOnly = readOnlyPanel || readOnlyForm;
  const instructionsFieldProps = useMemo(
    () => ({
      children: (
        {
          value: optionValue
        }: { label: string; value: CoverLetterInstructionType },
        {
          checked: optionChecked,
          disabled: optionDisabled
        }: { checked: boolean; disabled: boolean }
      ) => {
        if (!optionChecked) return null;
        if (optionValue === CoverLetterInstruction.NONE) return null;
        return (
          <Box margin={{ left: 'small', top: 'small' }}>
            <AdditionalInstructionFields
              instruction={optionValue}
              readOnly={optionDisabled}
            />
          </Box>
        );
      }
    }),
    []
  );
  if (readOnly) return <ReadOnlyInstructions />;
  return (
    <FormField
      name={BeneficiaryCoverLetter.instructions}
      fieldProps={instructionsFieldProps}
    />
  );
};

const Beneficiary = () => {
  const t = useAppI18nContext();
  const isCreatePresentation = useIsCreateDP();
  const dpEntity = useSelector(getDPEntitySelector);
  const { myRoles, beneficiaryDisplayName } =
    useSelector(getDPInfoSelector) || {};
  const coverLetterExists = useMemo(
    () =>
      isCreatePresentation ||
      !!beneficiaryCoverLetter(dpEntity) ||
      !!draftActionArgs(dpEntity)?.exportDCInstructions,
    [dpEntity, isCreatePresentation]
  );
  const [title, subtitle] = useMemo(
    () => [
      t('title', {
        context: myRoles.beneficiary ? 'coverLetter' : 'coverLetterFrom',
        party: beneficiaryDisplayName
      }),
      t('subTitle', {
        context: myRoles.beneficiary ? 'coverLetter' : 'coverLetterAlternate'
      })
    ],
    [beneficiaryDisplayName, myRoles, t]
  );

  if (!coverLetterExists) return null;
  return (
    <FormPanel title={title} description={subtitle}>
      <FormPanelContent separator>
        <Instructions />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={BeneficiaryCoverLetter.debitAccount} />
        <FormField name={BeneficiaryCoverLetter.proceedAccount} />
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={BeneficiaryCoverLetter.exchangeContract} />
        {null}
      </FormPanelContent>
      <FormPanelContent>
        <FormField name={BeneficiaryCoverLetter.otherProceeds} />
      </FormPanelContent>
    </FormPanel>
  );
};

export default Beneficiary;

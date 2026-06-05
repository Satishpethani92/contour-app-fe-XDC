import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  FormField,
  FormFieldMetadata,
  CheckBoxGroupProps,
  getOptionValue,
  FormPanelContent
} from 'src/appv2/components/Form';
import { versionSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { InputRestrictions } from 'src/types';
import {
  BankCoverLetter,
  BankChargesSubField,
  replaceBank
} from '../../../../../../core';
import BankField from '../BankField';
import { BankCoverLetterProps } from '../common';
import { TagContainer, Tags } from '../../../../DemandPresentationForm';
import { fontWeights } from 'src/app/ui/components/Variables';
import { useAppI18nContext } from 'src/appv2/i18n';

export default ({ bank, isSwiftToggle }: BankCoverLetterProps) => {
  const fieldName = useMemo(
    () => replaceBank(BankCoverLetter.charges, bank),
    [bank]
  );
  const documentVersion = useSelector(versionSelector);
  const isExtendedDetailsSupported = isVersionCompatible(
    Feature.fieldPropsChangesV9,
    documentVersion
  );
  const t = useAppI18nContext();

  const fieldProps = useMemo(
    () =>
      ({
        children: ({ checked, option }) => {
          const optionValue = getOptionValue(option);
          return checked ? (
            <Box
              border="left"
              pad={{ left: 'small' }}
              margin={{ top: 'small', left: 'small' }}
            >
              <FormPanelContent>
                <BankField
                  bank={bank}
                  name={BankChargesSubField.Amount[optionValue]}
                />
                {null}
              </FormPanelContent>
              <BankField
                bank={bank}
                name={BankChargesSubField.Code[optionValue]}
              />

              <BankField
                bank={bank}
                name={BankChargesSubField.Detail[optionValue]}
                fieldProps={
                  isExtendedDetailsSupported
                    ? { maxLength: InputRestrictions.length10000 }
                    : undefined
                }
              />
            </Box>
          ) : null;
        }
      } as Partial<FormFieldMetadata & CheckBoxGroupProps>),
    [bank, isExtendedDetailsSupported]
  );

  return (
    <div>
      <FormField name={fieldName} fieldProps={fieldProps} />
      {isSwiftToggle && (
        <TagContainer
          left="158px"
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
  );
};

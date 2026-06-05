import React from 'react';
import { Text } from '@contour/ui-templates/components';
import { useContext } from 'react';
import { useSelector } from 'react-redux';
import {
  FieldText,
  FormContext,
  FormField,
  FormPanel,
  FormPanelContent
} from 'src/appv2/components/Form';
import { Declaration as DeclarationFieldName } from '../../../../core';
import { useAppI18nContext } from '../../../../i18n';
import { getDPInfoSelector, getFormDataSelector } from '../../../../redux';

const Declaration = () => {
  const t = useAppI18nContext();
  const { readOnly } = useContext(FormContext);
  const { beneficiaryDisplayName, myRoles } =
    useSelector(getDPInfoSelector) || {};
  const data = useSelector(getFormDataSelector);

  return (
    <FormPanel title={t('title', { context: 'declaration' })}>
      <FormPanelContent>
        {readOnly && !myRoles.beneficiary ? (
          <FieldText
            label={t('field', {
              context: DeclarationFieldName.noticeOfCompleteness
            })}
            value={t('declaration', {
              context: data[DeclarationFieldName.noticeOfCompleteness],
              party: beneficiaryDisplayName
            })}
          />
        ) : (
          <FormField name={DeclarationFieldName.noticeOfCompleteness} />
        )}
      </FormPanelContent>
      {!readOnly && (
        <FormPanelContent>
          <Text>{t('termsAndConditions')}</Text>
        </FormPanelContent>
      )}
    </FormPanel>
  );
};

export default Declaration;

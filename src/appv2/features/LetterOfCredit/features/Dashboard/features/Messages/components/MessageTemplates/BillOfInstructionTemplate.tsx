import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { isEmpty } from 'src/appv2/utils/validation';
import { Field, FormFieldType } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';
import { MessageTemplateBox } from './MessageTemplateBox';

export const BillOfInstructionTemplate = ({
  readOnly = false
}: {
  readOnly?: boolean;
}) => {
  const t = useAppI18nContext();

  return (
    <Box flex direction="column">
      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.TextInput,
            name: 'settlementMethod',
            label: t('settlementMethod'),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('settlementMethod')
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'settlementAmount',
            label: t('settlementAmount'),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('settlementAmount')
                  })
                : undefined,
            readOnly: readOnly,
            maxLength: 18
          }}
          width="100%"
        />
      </MessageTemplateBox>
      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'message',
          label: t('debitAccount'),
          placeholder: t('message_placeholder'),
          validate: message =>
            isEmpty(message)
              ? t('messageFormRequired', {
                  type: t('debitAccount')
                })
              : undefined,
          config: {
            maxLength: 10000
          },
          readOnly: readOnly
        }}
      />
    </Box>
  );
};

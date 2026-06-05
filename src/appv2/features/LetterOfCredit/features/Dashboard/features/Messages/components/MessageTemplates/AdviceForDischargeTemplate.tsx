import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { isEmpty } from 'src/appv2/utils/validation';
import { Field, FormFieldType } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';
import { MessageTemplateBox } from './MessageTemplateBox';

export const AdviceForDischargeTemplate = ({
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
            type: FormFieldType.DateInput,
            name: 'dateOfAdvice',
            label: t('dateOfAdvice'),
            placeholder: 'YYYY-MM-DD',
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('dateOfAdvice')
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'amount',
            label: t('amount'),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('amount')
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
          label: t('optionalMessage'),
          placeholder: t('message_placeholder'),
          config: {
            maxLength: 10000
          },
          readOnly: readOnly
        }}
      />
    </Box>
  );
};

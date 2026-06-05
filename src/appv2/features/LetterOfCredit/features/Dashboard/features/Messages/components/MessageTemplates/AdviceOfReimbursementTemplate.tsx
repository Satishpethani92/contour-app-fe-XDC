import { Box } from '@contour/ui-templates/components';
import React from 'react';
import {
  Field,
  FormFieldType,
  FormPanelContent
} from 'src/appv2/components/Form';
import { useAppI18nContext } from 'src/appv2/i18n';
import { toIsoString } from 'src/appv2/utils/moment';
import { isEmpty } from 'src/appv2/utils/validation';
import { MessageTemplateBox } from './MessageTemplateBox';

export const AdviceOfReimbursementTemplate = ({
  readOnly = false
}: {
  readOnly?: boolean;
}) => {
  const t = useAppI18nContext();

  return (
    <Box flex direction="column">
      <FormPanelContent>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'totalAmountClaimed',
            label: t('totalAmountClaimed'),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('totalAmountClaimed')
                  })
                : undefined,
            readOnly: readOnly,
            maxLength: 18
          }}
        />
        <></>
      </FormPanelContent>
      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'amountReimbursed',
            label: t('amountReimbursed'),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('amountReimbursed')
                  })
                : undefined,
            readOnly: readOnly,
            maxLength: 18
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.DateInput,
            name: 'reimbursementDueDate',
            label: t('reimbursementDueDate'),
            placeholder: 'YYYY-MM-DD',
            calendarProps: {
              bounds: [toIsoString(), toIsoString(null, '+3', 'y')]
            },
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('reimbursementDueDate')
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
      </MessageTemplateBox>
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'senderCorrespondent',
          label: t('senderCorrespondent'),
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'receiverCorrespondent',
          label: t('receiverCorrespondent'),
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'beneficiaryBank',
          label: t('beneficiaryBank'),
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'senderToReceiverInformation',
          label: t('senderToReceiverInformation'),
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'message',
          label: t('additionalInformation'),
          placeholder: t('message_placeholder'),
          config: {
            maxLength: 1750
          },
          readOnly: readOnly
        }}
      />
    </Box>
  );
};

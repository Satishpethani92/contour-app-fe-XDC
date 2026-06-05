import { Box, Text } from '@contour/ui-templates/components';
import React from 'react';
import {
  Field,
  FormFieldType,
  FormPanelContent
} from 'src/appv2/components/Form';
import { useAppI18nContext } from 'src/appv2/i18n';
import { isEmpty } from 'src/appv2/utils/validation';
import {
  AuthorisationIdentificationCodeOptions,
  ChargesDeductedCodeOptions
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';
import { ViewStructuredMessageTemplateExtraProps } from '../../hooks';
import { MessageTemplateBox } from './MessageTemplateBox';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';

export const AuthorizationToPayTemplate = ({
  readOnly,
  charges,
  updateFormValue
}: ViewStructuredMessageTemplateExtraProps) => {
  const t = useAppI18nContext();

  return (
    <Box flex direction="column">
      <Field
        input={{
          type: FormFieldType.RadioButtonGroup,
          options: AuthorisationIdentificationCodeOptions.map(code => ({
            label: t('AuthorizationPay:fieldLabelChargesAddedCodeOptions', {
              context: code
            }),
            value: code
          })),
          validate: code =>
            isEmpty(code)
              ? t('messageFormRequired', {
                  type: t('AuthorizationPay:fieldLabel', {
                    context: 'furtherIdentification'
                  })
                })
              : undefined,
          name: 'furtherIdentification',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'furtherIdentification'
          }),
          readOnly: readOnly
        }}
      />

      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.DateInput,
            name: 'dateOfAdviceOfDiscrepancy',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'dateOfAdviceOfDiscrepancy'
            }),
            placeholder: 'YYYY-MM-DD',
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AuthorizationPay:fieldLabel', {
                      context: 'dateOfAdviceOfDiscrepancy'
                    })
                  })
                : undefined,
            readOnly: readOnly,
            calendarProps: {
              reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
            }
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'totalAmountAdvised',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'totalAmountAdvised'
            }),
            readOnly: readOnly,
            maxLength: 18
          }}
          width="100%"
        />
      </MessageTemplateBox>
      {readOnly && (
        <Field
          input={{
            type: FormFieldType.StaticText,
            name: 'chargesToDeduct',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'chargesToDeduct'
            }),
            value: charges?.toDeduct || null,
            margin: 'none'
          }}
          margin="none"
        />
      )}
      <Field
        input={{
          type: readOnly ? FormFieldType.StaticText : FormFieldType.CheckBox,
          name: 'chargesToDeduct',
          label:
            !readOnly &&
            t('AuthorizationPay:fieldLabel', {
              context: 'chargesToDeduct'
            }),
          onChange: (value: boolean) => {
            if (!value) {
              updateFormValue?.({
                chargesToDeduct: value,
                chargesCodeDeduct: [],
                chargesCodeDeductAmount: '',
                detailsDeduct: ''
              });
            }
          }
        }}
        defaultShowNested={charges?.toDeduct}
        nestedContainerProps={{ margin: { top: 'small', left: 'large' } }}
      >
        <FormPanelContent>
          <Field
            input={{
              type: FormFieldType.CurrencyInput,
              name: 'chargesCodeDeductAmount',
              label: t('amount'),
              validate: chargesCodeAddAmount =>
                isEmpty(chargesCodeAddAmount)
                  ? t('messageFormRequired', {
                      type: t('amount')
                    })
                  : undefined,
              readOnly: readOnly,
              maxLength: 18
            }}
          />
          <></>
        </FormPanelContent>

        <Field
          input={{
            type: readOnly
              ? FormFieldType.StaticText
              : FormFieldType.CheckBoxGroup,
            options: ChargesDeductedCodeOptions.map(code => ({
              label: t(
                'AuthorizationPay:fieldLabelChargesDeductedCodeOptions',
                {
                  context: code
                }
              ),
              value: code
            })),
            label: t('AuthorizationPay:fieldLabel', {
              context: 'chargesCode'
            }),
            name: 'chargesCodeDeduct',
            validate: chargesCode =>
              isEmpty(chargesCode)
                ? t('messageFormRequired', {
                    type: t('AuthorizationPay:fieldLabel', {
                      context: 'chargesCode'
                    })
                  })
                : undefined,
            readOnly: readOnly
          }}
        />
        <Field
          input={{
            type: FormFieldType.TextArea,
            name: 'detailsDeduct',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'details'
            }),
            maxLength: 210,
            readOnly: readOnly
          }}
        />
      </Field>

      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'netAmount',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'netAmount'
            }),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AuthorizationPay:fieldLabel', {
                      context: 'netAmount'
                    })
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
            name: 'netAmountDate',
            label: t('AuthorizationPay:fieldLabel', {
              context: 'netAmountDate'
            }),
            placeholder: 'YYYY-MM-DD',
            readOnly: readOnly,
            calendarProps: {
              reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
            }
          }}
          width="100%"
        />
      </MessageTemplateBox>
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'senderCorrespondent',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'senderCorrespondent'
          }),
          maxLength: 175,
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'receiverCorrespondent',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'receiverCorrespondent'
          }),
          maxLength: 175,
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'beneficiaryBank',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'beneficiaryBank'
          }),
          maxLength: 175,
          readOnly: readOnly
        }}
      />

      <Text
        size="small"
        color="ironGrey"
        weight={600}
        margin={{
          bottom: 'xsmall'
        }}
      >
        {t('AuthorizationPay:fieldLabel', {
          context: 'senderToReceiver'
        })}
      </Text>
      <Field
        input={{
          type: FormFieldType.CheckBox,
          name: 'senderToReceiverCode',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'senderToReceiverCode'
          }),
          readOnly: readOnly
        }}
        margin={{ bottom: 'small' }}
      />
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'senderToReceiverInformation',
          maxLength: 210,
          readOnly: readOnly
        }}
      />

      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'additionalInformation',
          label: t('AuthorizationPay:fieldLabel', {
            context: 'additionalInformation'
          }),
          maxLength: 1750,
          readOnly: readOnly
        }}
      />
    </Box>
  );
};

import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { isEmpty } from 'src/appv2/utils/validation';
import { Field, FormFieldType, getOptions } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';
import { DisposalOfDocuments } from 'src/types';
import { MessageTemplateBox } from './MessageTemplateBox';

export const AdviceForRefusalTemplate = ({
  readOnly = false
}: {
  readOnly?: boolean;
}) => {
  const t = useAppI18nContext();

  return (
    <Box flex direction="column">
      <Box direction="column" gap="xsmall" margin={{ bottom: 'large' }}>
        <Text size="small" weight={600} color="ironGrey">
          {t('structuredTemplates', {
            context: 'descriptionTitle'
          })}
        </Text>
        <Text size="medium" color="slateGrey">
          {t('structuredTemplates:adviceOfRefusal', {
            context: 'description'
          })}
        </Text>
        {!readOnly && (
          <Text size="small" color="ironGrey">
            {t('structuredTemplates', {
              context: 'descriptionNote'
            })}
          </Text>
        )}
      </Box>
      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.TextInput,
            name: 'senderReferenceNumber',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'sendersReferenceNumber'
            }),
            maxLength: 16,
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AdviceOfRefusal:fieldLabel', {
                      context: 'sendersReferenceNumber'
                    })
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.TextInput,
            name: 'presentingBankReferenceNumber',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'presentingBankReferenceNumber'
            }),
            maxLength: 16,
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AdviceOfRefusal:fieldLabel', {
                      context: 'presentingBankReferenceNumber'
                    })
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
      </MessageTemplateBox>
      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.DateInput,
            name: 'dateOfUtilisation',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'dateOfUtilisation'
            }),
            placeholder: 'YYYY-MM-DD',
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AdviceOfRefusal:fieldLabel', {
                      context: 'dateOfUtilisation'
                    })
                  })
                : undefined,
            readOnly: readOnly
          }}
          width="100%"
        />
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'amountOfUtilisation',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'amountOfUtilisation'
            }),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AdviceOfRefusal:fieldLabel', {
                      context: 'amountOfUtilisation'
                    })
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
          type: FormFieldType.TextInput,
          name: 'chargesClaimed',
          label: t('AdviceOfRefusal:fieldLabel', {
            context: 'chargesClaimed'
          }),
          maxLength: 210,
          readOnly: readOnly
        }}
      />
      <MessageTemplateBox readOnly={readOnly}>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'totalAmountClaimed',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'totalAmountClaimed'
            }),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('AdviceOfRefusal:fieldLabel', {
                      context: 'totalAmountClaimed'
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
            name: 'claimDebitDate',
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'claimDebitDate'
            }),
            placeholder: 'YYYY-MM-DD',
            readOnly: readOnly
          }}
          width="100%"
        />
      </MessageTemplateBox>
      <Field
        input={{
          type: FormFieldType.TextInput,
          name: 'accountWithBank',
          label: t('AdviceOfRefusal:fieldLabel', {
            context: 'accountWithBank'
          }),
          maxLength: 175,
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'discrepancies',
          label: t('AdviceOfRefusal:fieldLabel', {
            context: 'discrepancies'
          }),
          validate: message =>
            isEmpty(message)
              ? t('messageFormRequired', {
                  type: t('AdviceOfRefusal:fieldLabel', {
                    context: 'discrepancies'
                  })
                })
              : undefined,
          maxLength: 3500,
          readOnly: readOnly
        }}
      />
      {readOnly ? (
        <Field
          input={{
            label: t('AdviceOfRefusal:fieldLabel', {
              context: 'disposalOfDocumentsCode'
            }),
            type: FormFieldType.TextInput,
            name: 'disposalOfDocumentsCodeAndInformation',
            readOnly: true
          }}
          width="100%"
        />
      ) : (
        <Box direction="row">
          <Field
            input={{
              label: t('AdviceOfRefusal:fieldLabel', {
                context: 'disposalOfDocumentsCode'
              }),
              name: 'disposalOfDocumentsCode',
              options: getOptions(DisposalOfDocuments),
              type: FormFieldType.Select,
              clear: false,
              validate: type =>
                isEmpty(type)
                  ? t('messageFormRequired', {
                      type: t('AdviceOfRefusal:fieldLabel', {
                        context: 'disposalOfDocumentsCode'
                      })
                    })
                  : undefined,
              readOnly: readOnly,
              inline: true
            }}
            focusIndicator={false}
          />
          <Field
            input={{
              label: t('AdviceOfRefusal:fieldLabel', {
                context: 'additionalInformation'
              }),
              type: FormFieldType.TextInput,
              name: 'additionalInformation',
              maxLength: 105,
              readOnly: readOnly
            }}
            width="100%"
          />
        </Box>
      )}
    </Box>
  );
};

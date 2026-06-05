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
  ChargesAddedCodeOptions,
  ChargesDeductedCodeOptions
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/redux';
import { ViewStructuredMessageTemplateExtraProps } from '../../hooks';

export const NoticeOfDiscrepancyTemplate = ({
  readOnly,
  charges,
  updateFormValue
}: ViewStructuredMessageTemplateExtraProps) => {
  const t = useAppI18nContext();

  return (
    <Box flex direction="column">
      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'noticeOfDiscrepancy',
          label: t('NoticeOfDiscrepancy:label', {
            context: 'noticeOfDiscrepancy'
          }),
          validate: totalAmount =>
            isEmpty(totalAmount)
              ? t('messageFormRequired', {
                  type: t('NoticeOfDiscrepancy:label', {
                    context: 'noticeOfDiscrepancy'
                  })
                })
              : undefined,
          maxLength: 3500,
          readOnly: readOnly
        }}
      />
      <FormPanelContent>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'principalAmount',
            label: t('NoticeOfDiscrepancy:label', {
              context: 'principalAmount'
            }),
            validate: message =>
              isEmpty(message)
                ? t('messageFormRequired', {
                    type: t('NoticeOfDiscrepancy:label', {
                      context: 'principalAmount'
                    })
                  })
                : undefined,
            readOnly: readOnly,
            maxLength: 18
          }}
        />
        <></>
      </FormPanelContent>
      <FormPanelContent>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'additionalAmount',
            label: t('NoticeOfDiscrepancy:label', {
              context: 'additionalAmount'
            }),
            readOnly: readOnly,
            maxLength: 18
          }}
        />
        <></>
      </FormPanelContent>
      <Text
        size="small"
        color="ironGrey"
        weight={600}
        margin={{
          bottom: 'xsmall'
        }}
      >
        {t('NoticeOfDiscrepancy:label', {
          context: 'charges'
        })}
      </Text>
      {readOnly && (
        <Field
          input={{
            type: FormFieldType.StaticText,
            name: 'chargesToAdd',
            label: t('NoticeOfDiscrepancy:label', {
              context: 'chargesToAdd'
            }),
            value: charges?.toAdd || null,
            margin: 'none'
          }}
          margin="none"
        />
      )}
      <Field
        input={{
          name: 'chargesToAdd',
          type: readOnly ? FormFieldType.StaticText : FormFieldType.CheckBox,
          label:
            !readOnly &&
            t('NoticeOfDiscrepancy:label', {
              context: 'chargesToAdd'
            }),
          onChange: (value: boolean) => {
            if (!value) {
              updateFormValue?.({
                chargesToAdd: value,
                chargesCodeAdd: [],
                chargesCodeAddAmount: '',
                detailsAdd: ''
              });
            }
          }
        }}
        defaultShowNested={charges?.toAdd}
        nestedContainerProps={{ margin: { left: 'large', top: 'small' } }}
      >
        <FormPanelContent>
          <Field
            input={{
              type: FormFieldType.CurrencyInput,
              name: 'chargesCodeAddAmount',
              label: t('NoticeOfDiscrepancy:label', {
                context: 'amount'
              }),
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
            options: ChargesAddedCodeOptions.map(code => ({
              label: t('NoticeOfDiscrepancy:chargesAddedCodeOptions', {
                context: code
              }),
              value: code
            })),
            label: t('NoticeOfDiscrepancy:label', {
              context: 'chargesCode'
            }),
            name: 'chargesCodeAdd',
            validate: chargesCode =>
              isEmpty(chargesCode)
                ? t('messageFormRequired', {
                    type: t('NoticeOfDiscrepancy:label', {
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
            name: 'detailsAdd',
            label: t('NoticeOfDiscrepancy:label', {
              context: 'details'
            }),
            maxLength: 210,
            readOnly: readOnly
          }}
        />
      </Field>
      {readOnly && (
        <Field
          input={{
            type: FormFieldType.StaticText,
            name: 'chargesToDeduct',
            label: t('NoticeOfDiscrepancy:label', {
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
            t('NoticeOfDiscrepancy:label', {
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
        nestedContainerProps={{ margin: { left: 'large', top: 'small' } }}
      >
        <FormPanelContent>
          <Field
            input={{
              type: FormFieldType.CurrencyInput,
              name: 'chargesCodeDeductAmount',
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
              label: t('NoticeOfDiscrepancy:chargesDeductedCodeOptions', {
                context: code
              }),
              value: code
            })),
            label: t('NoticeOfDiscrepancy:label', {
              context: 'chargesCode'
            }),
            name: 'chargesCodeDeduct',
            validate: chargesCode =>
              isEmpty(chargesCode)
                ? t('messageFormRequired', {
                    type: t('NoticeOfDiscrepancy:label', {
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
            label: t('NoticeOfDiscrepancy:label', {
              context: 'details'
            }),
            maxLength: 210,
            readOnly: readOnly
          }}
        />
      </Field>
      <FormPanelContent>
        <Field
          input={{
            type: FormFieldType.CurrencyInput,
            name: 'totalAmount',
            label: t('NoticeOfDiscrepancy:label', {
              context: 'totalAmount'
            }),
            validate: totalAmount =>
              isEmpty(totalAmount)
                ? t('messageFormRequired', {
                    type: t('NoticeOfDiscrepancy:label', {
                      context: 'totalAmount'
                    })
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
          type: FormFieldType.TextArea,
          name: 'accountWithBank',
          label: t('NoticeOfDiscrepancy:label', {
            context: 'accountWithBank'
          }),
          maxLength: 175,
          readOnly: readOnly
        }}
      />
      <Field
        input={{
          type: FormFieldType.TextArea,
          name: 'senderToReceiverInformation',
          label: t('NoticeOfDiscrepancy:label', {
            context: 'senderReceiver'
          }),
          maxLength: 210,
          readOnly: readOnly
        }}
      />
    </Box>
  );
};

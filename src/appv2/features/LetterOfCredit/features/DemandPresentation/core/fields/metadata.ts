import { FormFieldMetadata, FormFieldType } from 'src/appv2/components/Form';
import {
  AdditionalInstructionType,
  CoverLetterInstruction,
  Declaration as DeclarationValue,
  RemittanceCode,
  RemittanceBankOption,
  RemittanceAdditionalInformationOption,
  Values,
  ChargesCode,
  InputRestrictions
} from 'src/types';
import * as Field from './fields';
import {
  getBankField,
  getBankI18N,
  getDocumentField,
  getDocumentI18N
} from './utils';
import { BankCharges } from './types';
import {
  DateTimeFormat,
  formatDateTime,
  toIsoString
} from 'src/appv2/utils/moment';

export const PresentationDetails: {
  [key in Values<typeof Field.PresentationDetails>]: FormFieldMetadata;
} = {
  [Field.PresentationDetails.amountDrawn]: {
    label: true,
    name: Field.PresentationDetails.amountDrawn,
    required: true,
    type: FormFieldType.CurrencyInput,
    config: {
      maxLength: InputRestrictions.length18
    }
  },
  [Field.PresentationDetails.presentationDate]: {
    label: true,
    name: Field.PresentationDetails.presentationDate,
    placeholder: true,
    required: true,
    type: FormFieldType.DateInput
  },
  [Field.PresentationDetails.maturityDate]: {
    label: true,
    name: Field.PresentationDetails.maturityDate,
    placeholder: true,
    required: true,
    type: FormFieldType.DateInput
  },
  [Field.PresentationDetails.nominatedBank]: {
    label: true,
    name: Field.PresentationDetails.nominatedBank,
    options: [],
    required: true,
    skipOptionTranslate: true,
    type: FormFieldType.Select
  },
  [Field.PresentationDetails.nominatedBankAddress]: {
    label: true,
    name: Field.PresentationDetails.nominatedBankAddress,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length105
    }
  },
  [Field.PresentationDetails.nominatedBankRefNo]: {
    label: true,
    name: Field.PresentationDetails.nominatedBankRefNo,
    type: FormFieldType.TextInput,
    config: {
      maxLength: InputRestrictions.length16
    }
  },
  [Field.PresentationDetails.presentThrough]: {
    label: true,
    name: Field.PresentationDetails.presentThrough,
    options: [],
    showOptional: true,
    skipOptionTranslate: true,
    type: FormFieldType.Select
  },
  [Field.PresentationDetails.presentThroughAddress]: {
    label: true,
    name: Field.PresentationDetails.presentThroughAddress,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length105
    }
  },
  [Field.PresentationDetails.presentThroughRefNo]: {
    label: true,
    name: Field.PresentationDetails.presentThroughRefNo,
    type: FormFieldType.TextInput,
    config: {
      maxLength: InputRestrictions.length16
    }
  }
};

export const BeneficiaryCoverLetter: {
  [key in Values<typeof Field.BeneficiaryCoverLetter>]: FormFieldMetadata;
} = {
  [Field.BeneficiaryCoverLetter.instructions]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.instructions,
    options: Object.values(CoverLetterInstruction).map(option => ({
      label: `${Field.BeneficiaryCoverLetter.instructions}:${option}`,
      value: option
    })),
    required: true,
    type: FormFieldType.RadioButtonGroup
  },
  [Field.BeneficiaryCoverLetter.checkingRequired]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.checkingRequired,
    type: FormFieldType.CheckBox,
    config: AdditionalInstructionType.CHECKING_OF_DOCUMENTS
  },
  [Field.BeneficiaryCoverLetter.additionalInstructions]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.additionalInstructions,
    showOptional: true,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length5000
    }
  },
  [Field.BeneficiaryCoverLetter.debitAccount]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.debitAccount,
    showOptional: true,
    type: FormFieldType.TextInput
  },
  [Field.BeneficiaryCoverLetter.proceedAccount]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.proceedAccount,
    showOptional: true,
    type: FormFieldType.TextInput
  },
  [Field.BeneficiaryCoverLetter.exchangeContract]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.exchangeContract,
    showOptional: true,
    type: FormFieldType.TextInput
  },
  [Field.BeneficiaryCoverLetter.otherProceeds]: {
    label: true,
    name: Field.BeneficiaryCoverLetter.otherProceeds,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length300
    }
  }
};

const chargesToAddCodes = [
  ChargesCode.ACCPTCOM,
  ChargesCode.ADVCOM,
  ChargesCode.AMNDCOM,
  ChargesCode.CONFCOM,
  ChargesCode.CORCOM,
  ChargesCode.DEFCOM,
  ChargesCode.DSCRPCOM,
  ChargesCode.HANDLCOM,
  ChargesCode.INTEREST,
  ChargesCode.MISC,
  ChargesCode.NEGCOM,
  ChargesCode.NOTFCOM,
  ChargesCode.PAYCOM,
  ChargesCode.POST,
  ChargesCode.PREADCOM,
  ChargesCode.SEE72Z,
  ChargesCode.SEE77,
  ChargesCode.STAMP,
  ChargesCode.TELECHAR
].map(code => ({
  label: code,
  value: code
}));

const chargesToDeductCodes = [
  ChargesCode.AGENT,
  ChargesCode.COMM,
  ChargesCode.CORCOM,
  ChargesCode.DISC,
  ChargesCode.INSUR,
  ChargesCode.POST,
  ChargesCode.STAMP,
  ChargesCode.TELECHAR,
  ChargesCode.WAREHOUS
].map(code => ({
  label: code,
  value: code
}));

export const buildBankCoverLetter = (
  bank: string
): Record<string, FormFieldMetadata> => {
  const baseFields: FormFieldMetadata[] = [
    {
      label: true,
      name: Field.BankCoverLetter.principalAmount,
      placeholder: '0.00',
      skipPlaceholderTranslate: true,
      type: FormFieldType.CurrencyInput,
      required: true,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.principalAmountDate,
      type: FormFieldType.DateInput
    },
    {
      label: true,
      name: Field.BankCoverLetter.additionalAmount,
      placeholder: '0.00',
      showOptional: true,
      skipPlaceholderTranslate: true,
      type: FormFieldType.CurrencyInput,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.charges,
      showOptional: true,
      type: FormFieldType.CheckBoxGroup,
      options: [BankCharges.Add, BankCharges.Deduct]
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeAddedAmount,
      placeholder: '0.00',
      required: true,
      skipPlaceholderTranslate: true,
      type: FormFieldType.CurrencyInput,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeAddedCode,
      options: chargesToAddCodes,
      required: true,
      skipOptionTranslate: true,
      type: FormFieldType.CheckBoxGroup
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeAddedDetails,
      showOptional: true,
      type: FormFieldType.TextArea,
      config: {
        maxLength: InputRestrictions.length300
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeDeductedAmount,
      placeholder: '0.00',
      required: true,
      skipPlaceholderTranslate: true,
      type: FormFieldType.CurrencyInput,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeDeductedCode,
      options: chargesToDeductCodes,
      required: true,
      skipOptionTranslate: true,
      type: FormFieldType.CheckBoxGroup
    },
    {
      label: true,
      name: Field.BankCoverLetter.chargesToBeDeductedDetails,
      showOptional: true,
      type: FormFieldType.TextArea,
      config: {
        maxLength: InputRestrictions.length300
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.totalAmount,
      placeholder: '0.00',
      required: true,
      skipPlaceholderTranslate: true,
      type: FormFieldType.CurrencyInput,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.totalAmountDate,
      type: FormFieldType.DateInput
    },
    {
      label: true,
      name: Field.BankCoverLetter.remittanceBank,
      options: [
        RemittanceBankOption.REIMBURSING_BANK,
        RemittanceBankOption.ACCOUNT_WITH_BANK
      ],
      skipOptionTranslate: true,
      type: FormFieldType.RadioButtonGroup,
      defaultValue: RemittanceBankOption.ACCOUNT_WITH_BANK
    },
    {
      label: true,
      name: Field.BankCoverLetter.remittanceInformation,
      options: [
        RemittanceAdditionalInformationOption.SENDER_TO_RECEIVER_INFORMATION,
        RemittanceAdditionalInformationOption.NARRATIVE
      ],
      skipOptionTranslate: true,
      type: FormFieldType.RadioButtonGroup,
      defaultValue: RemittanceAdditionalInformationOption.NARRATIVE
    },
    {
      label: true,
      name: Field.BankCoverLetter.remittanceCode,
      options: [RemittanceCode.RCB],
      skipOptionTranslate: true,
      type: FormFieldType.CheckBoxGroup
    },
    {
      label: true,
      name: Field.BankCoverLetter.remittanceDetails,
      showOptional: true,
      type: FormFieldType.TextArea,
      config: {
        maxLength: InputRestrictions.length300
      }
    },
    {
      label: true,
      name: Field.BankCoverLetter.additionalDetails,
      showOptional: true,
      type: FormFieldType.TextArea,
      config: {
        maxLength: InputRestrictions.length300
      }
    }
  ];
  return baseFields.reduce(
    (
      seed,
      {
        name: nameProp,
        label: labelProp,
        placeholder: placeholderProp,
        ...field
      }
    ) => {
      const name = getBankField(
        bank,
        nameProp as Values<typeof Field.BankCoverLetter>
      );
      const [label, placeholderI18n] = getBankI18N(
        nameProp as Values<typeof Field.BankCoverLetter>
      );
      return {
        ...seed,
        [name]: {
          name,
          label: labelProp && label,
          placeholder:
            placeholderProp && typeof placeholderProp === 'boolean'
              ? placeholderI18n
              : placeholderProp,
          ...field
        }
      };
    },
    {}
  );
};

export const buildDocument = (
  document: string
): Record<string, FormFieldMetadata> => {
  const base: FormFieldMetadata[] = [
    {
      label: true,
      name: Field.Document.notAvailable,
      type: FormFieldType.CheckBox
    },
    {
      label: true,
      name: Field.Document.transferMode,
      options: [],
      required: true,
      skipOptionTranslate: true,
      type: FormFieldType.Select
    },
    {
      name: Field.Document.transferModeName,
      placeholder: true,
      required: true,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.transferModeReferences,
      showOptional: true,
      type: FormFieldType.TextArea,
      config: {
        maxLength: InputRestrictions.length128
      }
    },
    {
      label: true,
      name: Field.Document.upload,
      required: true,
      type: FormFieldType.FileInput
    },
    {
      label: true,
      name: Field.Document.dateOfShipment,
      required: true,
      type: FormFieldType.DateInput,
      config: {
        calendarProps: {
          reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
        }
      }
    },
    {
      label: true,
      name: Field.Document.transportDocumentId,
      required: true,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.transportDocumentPortOfDischarge,
      showOptional: true,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.transportDocumentPortOfLoading,
      showOptional: true,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.invoiceAmount,
      type: FormFieldType.CurrencyInput,
      config: {
        maxLength: InputRestrictions.length18
      }
    },
    {
      label: true,
      name: Field.Document.invoiceDate,
      type: FormFieldType.DateInput,
      config: {
        calendarProps: {
          reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
        }
      }
    },
    {
      label: true,
      name: Field.Document.invoiceNumber,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.invoiceGoods,
      type: FormFieldType.TextInput
    },
    {
      label: true,
      name: Field.Document.invoiceWeight,
      type: FormFieldType.TextInput
    }
  ];
  return base.reduce(
    (
      seed,
      {
        name: fieldName,
        label: fieldLabel,
        placeholder: fieldPlaceholder,
        ...field
      }
    ) => {
      const name = getDocumentField(document, fieldName);
      const [label, placeholder] = getDocumentI18N(fieldName);
      return {
        ...seed,
        [name]: {
          name,
          label: fieldLabel && label,
          placeholder: fieldPlaceholder && placeholder,
          ...field
        }
      };
    },
    {}
  );
};

export const Declaration: {
  [key in Values<typeof Field.Declaration>]: FormFieldMetadata;
} = {
  [Field.Declaration.noticeOfCompleteness]: {
    label: true,
    name: Field.Declaration.noticeOfCompleteness,
    options: [DeclarationValue.COMPLETE, DeclarationValue.BY_MAIL],
    required: true,
    type: FormFieldType.RadioButtonGroup
  }
};

export const Others: {
  [key in Values<typeof Field.Others>]: FormFieldMetadata;
} = {
  [Field.Others.paymentDueDate]: {
    label: true,
    name: Field.Others.paymentDueDate,
    type: FormFieldType.DateInput,
    config: {
      calendarProps: {
        bounds: [toIsoString(), toIsoString(null, '+3', 'y')],
        reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
      }
    }
  },
  [Field.Declaration.noticeOfCompleteness]: {
    label: true,
    name: Field.Others.draftComment,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length5000
    }
  },
  [Field.Others.returnReason]: {
    label: true,
    name: Field.Others.returnReason,
    required: true,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length5000
    }
  }
};

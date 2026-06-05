import { FormFieldMetadata, FormFieldType } from 'src/appv2/components/Form';
import {
  DateTimeFormat,
  formatDateTime,
  toIsoString
} from 'src/appv2/utils/moment';
import { InputRestrictions, ShipmentTime, UserPartyType } from 'src/types';
import * as Field from './static';

export const Banks: Record<string, FormFieldMetadata> = {
  [Field.Banks.waiver]: {
    label: true,
    name: Field.Banks.waiver,
    type: FormFieldType.CheckBox
  },
  [Field.Banks.issuedLCRef]: {
    label: true,
    name: Field.Banks.issuedLCRef,
    type: FormFieldType.TextInput,
    readOnly: true
  },
  [Field.Banks.issuedLCAttachments]: {
    label: true,
    name: Field.Banks.issuedLCAttachments,
    type: FormFieldType.FileInput,
    readOnly: true
  },
  [Field.Banks.issuedAttachmentDetails]: {
    label: true,
    name: Field.Banks.issuedAttachmentDetails,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length5000,
      style: { fontFamily: 'monospace' }
    },
    readOnly: true
  },
  [Field.Banks.amendmentIssuedAttachments]: {
    label: true,
    name: Field.Banks.amendmentIssuedAttachments,
    type: FormFieldType.FileInput,
    readOnly: true
  },
  [Field.Banks.amendmentIssuedAttachmentDetails]: {
    label: true,
    name: Field.Banks.amendmentIssuedAttachmentDetails,
    type: FormFieldType.TextArea,
    config: {
      maxLength: InputRestrictions.length5000,
      style: { fontFamily: 'monospace' }
    },
    readOnly: true
  },
  [Field.Banks.confirmedLCRef]: {
    label: true,
    name: Field.Banks.confirmedLCRef,
    type: FormFieldType.TextInput,
    readOnly: true
  },
  [Field.Banks.availableWithLCRef]: {
    label: true,
    name: Field.Banks.availableWithLCRef,
    type: FormFieldType.TextInput,
    readOnly: true
  },
  [Field.Banks.advisedLCRef]: {
    label: true,
    name: Field.Banks.advisedLCRef,
    type: FormFieldType.TextInput,
    readOnly: true
  },
  [Field.Banks.confirmation]: {
    label: true,
    name: Field.Banks.confirmation,
    type: FormFieldType.RadioButtonGroup,
    config: {
      direction: 'row'
    }
  },
  [Field.Banks.nominatedBankCriteria]: {
    label: true,
    name: Field.Banks.nominatedBankCriteria,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length105,
      maxLine: InputRestrictions.line3,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.typeCredits]: {
    label: true,
    name: Field.Banks.typeCredits,
    type: FormFieldType.CheckBoxGroup
  },
  [Field.Banks.negotiation]: {
    name: Field.Banks.negotiation,
    type: FormFieldType.RadioButtonGroup,
    required: true,
    options: [Field.Negotiation.paymentDetails, Field.Negotiation.draftsAt]
  },
  [Field.Banks.deferredPaymentDetails]: {
    label: true,
    name: Field.Banks.deferredPaymentDetails,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.acceptanceDraftsAt]: {
    label: true,
    name: Field.Banks.acceptanceDraftsAt,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.negotiationPaymentDetails]: {
    name: Field.Banks.negotiationPaymentDetails,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.negotiationDraftsAt]: {
    name: Field.Banks.negotiationDraftsAt,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.typeCreditsCondition]: {
    label: true,
    name: Field.Banks.typeCreditsCondition,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.mixedPaymentDetails]: {
    label: true,
    name: Field.Banks.mixedPaymentDetails,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.Banks.mixedPaymentDraftsAt]: {
    label: true,
    name: Field.Banks.mixedPaymentDraftsAt,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  }
};

export const KeyTerms: Record<string, FormFieldMetadata> = {
  [Field.KeyTerms.applicationDate]: {
    label: true,
    name: Field.KeyTerms.applicationDate,
    type: FormFieldType.StaticText,
    tracked: false
  },
  [Field.KeyTerms.applicationTimestamp]: {
    label: true,
    name: Field.KeyTerms.applicationTimestamp,
    type: FormFieldType.StaticText,
    tracked: false
  },
  [Field.KeyTerms.formOfDc]: {
    label: true,
    name: Field.KeyTerms.formOfDc,
    type: FormFieldType.TextInput,
    readOnly: true
  },
  [Field.KeyTerms.applicableRules]: {
    label: true,
    name: Field.KeyTerms.applicableRules,
    type: FormFieldType.Select,
    required: true,
    options: []
  },
  [Field.KeyTerms.otherApplicableRules]: {
    label: true,
    name: Field.KeyTerms.otherApplicableRules,
    type: FormFieldType.TextInput,
    required: true,
    config: {
      maxLength: InputRestrictions.length35,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.KeyTerms.amount]: {
    label: true,
    name: Field.KeyTerms.amount,
    type: FormFieldType.CurrencyInput,
    config: {
      maxLength: InputRestrictions.length18
    }
  },
  [Field.KeyTerms.amountCode]: {
    label: true,
    tracked: false,
    name: Field.KeyTerms.amountCode,
    type: FormFieldType.HiddenInput
  },
  [Field.KeyTerms.toleranceMin]: {
    name: Field.KeyTerms.toleranceMin,
    type: FormFieldType.PercentageInput,
    inline: true
  },
  [Field.KeyTerms.toleranceMax]: {
    name: Field.KeyTerms.toleranceMax,
    type: FormFieldType.PercentageInput,
    inline: true
  },
  [Field.KeyTerms.additionalAmountsCovered]: {
    label: true,
    name: Field.KeyTerms.additionalAmountsCovered,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length140,
      maxLine: InputRestrictions.line4,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.KeyTerms.expiryDate]: {
    label: true,
    name: Field.KeyTerms.expiryDate,
    type: FormFieldType.DateInput,
    config: {
      calendarProps: {
        bounds: [toIsoString(), toIsoString(null, '+3', 'y')],
        reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
      }
    }
  },
  [Field.KeyTerms.issueDateAndTime]: {
    label: true,
    name: Field.KeyTerms.issueDateAndTime,
    type: FormFieldType.DateTimeInput,
    readOnly: true
  },
  [Field.KeyTerms.issuedTimeZone]: {
    label: true,
    name: Field.KeyTerms.issuedTimeZone,
    type: FormFieldType.StaticText,
    readOnly: true
  },
  [Field.KeyTerms.amendmentIssueDateAndTime]: {
    label: true,
    name: Field.KeyTerms.amendmentIssueDateAndTime,
    type: FormFieldType.DateTimeInput,
    readOnly: true,
    required: true
  },
  [Field.KeyTerms.amendmentIssuedTimeZone]: {
    label: true,
    name: Field.KeyTerms.amendmentIssuedTimeZone,
    type: FormFieldType.StaticText,
    readOnly: true,
    required: true
  },
  [Field.KeyTerms.placePresentation]: {
    label: true,
    name: Field.KeyTerms.placePresentation,
    type: FormFieldType.TextInput,
    config: {
      maxLength: InputRestrictions.length29,
      allowFieldLengthRestrictionToggle: true
    }
  }
};

export const ShipmentDetails: Record<string, FormFieldMetadata> = {
  [Field.ShipmentDetails.partialShipment]: {
    label: true,
    name: Field.ShipmentDetails.partialShipment,
    type: FormFieldType.Select,
    options: [],
    showOptional: true
  },
  [Field.ShipmentDetails.transShipment]: {
    label: true,
    name: Field.ShipmentDetails.transShipment,
    type: FormFieldType.Select,
    options: [],
    showOptional: true
  },
  [Field.ShipmentDetails.shipment]: {
    label: true,
    name: Field.ShipmentDetails.shipment,
    type: FormFieldType.RadioButtonGroup,
    options: [
      ShipmentTime.LATEST_DATE_OF_SHIPMENT,
      ShipmentTime.SHIPMENT_PERIOD
    ],
    config: {
      direction: 'row'
    }
  },
  [Field.ShipmentDetails.lastShipmentDate]: {
    label: true,
    name: Field.ShipmentDetails.lastShipmentDate,
    type: FormFieldType.DateInput,
    required: true,
    config: {
      calendarProps: {
        reference: formatDateTime(undefined, DateTimeFormat.ShortDate)
      }
    }
  },
  [Field.ShipmentDetails.shipmentPeriod]: {
    label: true,
    name: Field.ShipmentDetails.shipmentPeriod,
    type: FormFieldType.TextArea,
    required: true,
    config: {
      maxLength: InputRestrictions.length390,
      maxLine: InputRestrictions.line6,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.ShipmentDetails.periodPresentation]: {
    name: Field.ShipmentDetails.periodPresentation,
    type: FormFieldType.NumberInput,
    config: {
      min: 0,
      max: 999
    },
    inline: true
  },
  [Field.ShipmentDetails.typeOfPresentation]: {
    name: Field.ShipmentDetails.typeOfPresentation,
    type: FormFieldType.TextInput,
    config: {
      maxLength: InputRestrictions.length15,
      allowFieldLengthRestrictionToggle: true
    },
    inline: true
  },
  [Field.ShipmentDetails.goods]: {
    label: true,
    name: Field.ShipmentDetails.goods,
    type: FormFieldType.TextArea,
    help: true,
    config: {
      maxLength: InputRestrictions.length52000,
      maxLine: InputRestrictions.line800,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.ShipmentDetails.placeOfTakingInCharge]: {
    label: true,
    name: Field.ShipmentDetails.placeOfTakingInCharge,
    type: FormFieldType.TextInput,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length65,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.ShipmentDetails.portLoading]: {
    label: true,
    name: Field.ShipmentDetails.portLoading,
    type: FormFieldType.TextInput,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length65,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.ShipmentDetails.portDischarge]: {
    label: true,
    name: Field.ShipmentDetails.portDischarge,
    type: FormFieldType.TextInput,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length65,
      allowFieldLengthRestrictionToggle: true
    }
  },
  [Field.ShipmentDetails.placeOfFinalDestination]: {
    label: true,
    name: Field.ShipmentDetails.placeOfFinalDestination,
    type: FormFieldType.TextInput,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length65,
      allowFieldLengthRestrictionToggle: true
    }
  }
};

export const DocumentDetails: Record<string, FormFieldMetadata> = {
  [Field.DocumentDetails.documentsRequiredInvoice]: {
    label: true,
    name: Field.DocumentDetails.documentsRequiredInvoice,
    type: FormFieldType.CheckBox
  },
  [Field.DocumentDetails.documentsRequiredInvoiceDesc]: {
    name: Field.DocumentDetails.documentsRequiredInvoiceDesc,
    type: FormFieldType.TextArea,
    placeholder: true,
    config: {
      maxLength: InputRestrictions.length2600,
      maxLine: InputRestrictions.line40,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.DocumentDetails.documentsRequiredCertificate]: {
    label: true,
    name: Field.DocumentDetails.documentsRequiredCertificate,
    type: FormFieldType.CheckBox
  },
  [Field.DocumentDetails.documentsRequiredCertificateDesc]: {
    name: Field.DocumentDetails.documentsRequiredCertificateDesc,
    type: FormFieldType.TextArea,
    placeholder: true,
    config: {
      maxLength: InputRestrictions.length2600,
      maxLine: InputRestrictions.line40,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.DocumentDetails.documentsRequiredPackingList]: {
    label: true,
    name: Field.DocumentDetails.documentsRequiredPackingList,
    type: FormFieldType.CheckBox
  },
  [Field.DocumentDetails.documentsRequiredPackingListDesc]: {
    name: Field.DocumentDetails.documentsRequiredPackingListDesc,
    type: FormFieldType.TextArea,
    placeholder: true,
    config: {
      maxLength: InputRestrictions.length2600,
      maxLine: InputRestrictions.line40,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.DocumentDetails.documentsRequiredTransport]: {
    label: true,
    name: Field.DocumentDetails.documentsRequiredTransport,
    type: FormFieldType.CheckBox
  },
  [Field.DocumentDetails.documentsRequiredTransportDesc]: {
    name: Field.DocumentDetails.documentsRequiredTransportDesc,
    type: FormFieldType.TextArea,
    placeholder: true,
    config: {
      maxLength: InputRestrictions.length2600,
      maxLine: InputRestrictions.line40,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.DocumentDetails.documentsRequiredTransportSub]: {
    name: Field.DocumentDetails.documentsRequiredTransportSub,
    type: FormFieldType.Select,
    required: true,
    options: []
  },
  [Field.DocumentDetails.documentsRequiredTransportSubOther]: {
    name: Field.DocumentDetails.documentsRequiredTransportSubOther,
    type: FormFieldType.TextInput,
    required: true,
    config: {
      maxLength: InputRestrictions.length65
    }
  },
  [Field.DocumentDetails.detailsCharges]: {
    label: true,
    name: Field.DocumentDetails.detailsCharges,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length210,
      allowFieldLengthRestrictionToggle: true,
      maxLine: InputRestrictions.line6
    }
  },
  [Field.DocumentDetails.additionalConditions]: {
    label: true,
    name: Field.DocumentDetails.additionalConditions,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length26000,
      maxLine: InputRestrictions.line400,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.DocumentDetails.issuerClause]: {
    label: true,
    name: Field.DocumentDetails.issuerClause,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length26000,
      maxLine: InputRestrictions.line400,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    },
    readOnly: true
  },
  [Field.DocumentDetails.instructionsToPayingBank]: {
    label: true,
    name: Field.DocumentDetails.instructionsToPayingBank,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length780,
      maxLine: InputRestrictions.line12,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    },
    readOnly: true
  }
};

export const SupportDocuments: Record<string, FormFieldMetadata> = {
  [Field.SupportDocuments.attachments]: {
    label: true,
    name: Field.SupportDocuments.attachments,
    type: FormFieldType.FileInput,
    help: true
  }
};

export const IssuerDetails: Record<string, FormFieldMetadata> = {
  [Field.IssuerDetails.issuedLCRef]: {
    label: true,
    name: Field.IssuerDetails.issuedLCRef,
    type: FormFieldType.TextInput,
    required: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length16
    }
  },
  [Field.IssuerDetails.numberOfAmendment]: {
    label: true,
    required: true,
    name: Field.IssuerDetails.numberOfAmendment,
    type: FormFieldType.NumberInput,
    tracked: false,
    config: {
      min: 1,
      max: 999
    }
  },
  [Field.IssuerDetails.issuerClause]: {
    label: true,
    name: Field.IssuerDetails.issuerClause,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length26000,
      maxLine: InputRestrictions.line400,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.IssuerDetails.instructionsToPayingBank]: {
    label: true,
    name: Field.IssuerDetails.instructionsToPayingBank,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length780,
      maxLine: InputRestrictions.line12,
      allowFieldLengthRestrictionToggle: true,
      style: { fontFamily: 'monospace' }
    }
  }
};

export const MarkAsIssueBankDetails: Record<string, FormFieldMetadata> = {
  [Field.MarkAsIssueBankDetails.issuedLCRef]: {
    label: true,
    name: Field.MarkAsIssueBankDetails.issuedLCRef,
    type: FormFieldType.TextInput,
    required: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length16
    }
  },
  [Field.MarkAsIssueBankDetails.issuerClause]: {
    label: true,
    name: Field.MarkAsIssueBankDetails.issuerClause,
    type: FormFieldType.TextArea,
    showOptional: true,
    config: {
      maxLength: InputRestrictions.length5000,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.MarkAsIssueBankDetails.issuanceTzWithOffset]: {
    label: true,
    name: Field.MarkAsIssueBankDetails.issuanceTzWithOffset,
    type: FormFieldType.StaticText,
    skipOptionTranslate: true,
    readOnly: false
  },
  [Field.MarkAsIssueBankDetails.timezoneOfIssuance]: {
    label: true,
    required: true,
    name: Field.MarkAsIssueBankDetails.timezoneOfIssuance,
    type: FormFieldType.Select,
    skipOptionTranslate: true,
    options: []
  },
  [Field.MarkAsIssueBankDetails.dateAndTimeOfIssuance]: {
    label: true,
    required: true,
    name: Field.MarkAsIssueBankDetails.dateAndTimeOfIssuance,
    type: FormFieldType.DateTimeInput,
    config: {
      calendarProps: {
        bounds: [toIsoString(null, '-3', 'y'), toIsoString(null, '+3', 'y')]
      }
    }
  },
  [Field.MarkAsIssueBankDetails.files]: {
    label: true,
    name: Field.MarkAsIssueBankDetails.files,
    type: FormFieldType.FileInput,
    showOptional: true
  }
};

export const MarkAsIssueAmendmentDetails: Record<string, FormFieldMetadata> = {
  [Field.MarkAsIssueAmendmentDetails.numberOfAmendment]: {
    label: true,
    required: true,
    name: Field.MarkAsIssueAmendmentDetails.numberOfAmendment,
    type: FormFieldType.NumberInput,
    tracked: false,
    config: {
      min: 1,
      max: 999
    }
  },
  [Field.MarkAsIssueAmendmentDetails.attachmentDetails]: {
    label: true,
    name: Field.MarkAsIssueAmendmentDetails.attachmentDetails,
    type: FormFieldType.TextArea,
    showOptional: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length5000,
      style: { fontFamily: 'monospace' }
    }
  },
  [Field.MarkAsIssueAmendmentDetails.timezoneId]: {
    label: true,
    required: true,
    name: Field.MarkAsIssueAmendmentDetails.timezoneId,
    type: FormFieldType.Select,
    skipOptionTranslate: true,
    tracked: false,
    options: []
  },
  [Field.MarkAsIssueAmendmentDetails.issuanceTzWithOffset]: {
    name: Field.MarkAsIssueAmendmentDetails.issuanceTzWithOffset,
    type: FormFieldType.StaticText,
    label: true,
    readOnly: false,
    tracked: false
  },
  [Field.MarkAsIssueAmendmentDetails.issuanceDatetime]: {
    label: true,
    required: true,
    name: Field.MarkAsIssueAmendmentDetails.issuanceDatetime,
    type: FormFieldType.DateTimeInput,
    tracked: false,
    config: {
      calendarProps: {
        bounds: [toIsoString(null, '-3', 'y'), toIsoString(null, '+3', 'y')]
      }
    }
  },
  [Field.MarkAsIssueAmendmentDetails.attachments]: {
    label: true,
    name: Field.MarkAsIssueAmendmentDetails.attachments,
    type: FormFieldType.FileInput,
    tracked: false,
    showOptional: true
  }
};

export const ConfirmerDetails: Record<string, FormFieldMetadata> = {
  [Field.ConfirmerDetails.confirmedLCRef]: {
    label: true,
    name: Field.ConfirmerDetails.confirmedLCRef,
    type: FormFieldType.TextInput,
    required: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length16
    }
  }
};

export const NominaterDetails: Record<string, FormFieldMetadata> = {
  [Field.NominaterDetails.availableWithLCRef]: {
    label: true,
    name: Field.NominaterDetails.availableWithLCRef,
    type: FormFieldType.TextInput,
    required: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length16
    }
  }
};

export const AdviserDetails: Record<string, FormFieldMetadata> = {
  [Field.AdviserDetails.advisedLCRef]: {
    label: true,
    name: Field.AdviserDetails.advisedLCRef,
    type: FormFieldType.TextInput,
    required: true,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length16
    }
  }
};

export const ReasonReturn: Record<string, FormFieldMetadata> = {
  [Field.ReasonReturn.returnReason]: {
    label: true,
    required: true,
    name: Field.ReasonReturn.returnReason,
    type: FormFieldType.TextArea,
    tracked: false,
    config: {
      maxLength: InputRestrictions.length5000,
      allowFieldLengthRestrictionToggle: true
    }
  }
};

export const partyDetailsFields = (
  keys: UserPartyType[]
): Record<
  string,
  {
    [Field.PartyDetails.x500]: FormFieldMetadata;
    [Field.PartyDetails.externalDisplayName]: FormFieldMetadata;
    [Field.PartyDetails.legalName]: FormFieldMetadata;
    [Field.PartyDetails.lei]: FormFieldMetadata;
    [Field.PartyDetails.swiftbei]: FormFieldMetadata;
    [Field.PartyDetails.address]: FormFieldMetadata;
  }
> =>
  keys.reduce(
    (fields, key) => ({
      ...fields,
      [key]: {
        [Field.PartyDetails.x500]: {
          label: true,
          name: `${key}.${Field.PartyDetails.x500}`,
          type: FormFieldType.Select,
          options: [],
          skipOptionTranslate: true,
          sortOptionsConfig: true
        },
        [Field.PartyDetails.externalDisplayName]: {
          label: true,
          readOnly: true,
          name: `${key}.${Field.PartyDetails.externalDisplayName}`,
          type: FormFieldType.StaticText
        },
        [Field.PartyDetails.legalName]: {
          label: true,
          readOnly: true,
          name: `${key}.${Field.PartyDetails.legalName}`,
          type: FormFieldType.TextInput,
          config: {
            maxLength: InputRestrictions.length105
          }
        },
        [Field.PartyDetails.lei]: {
          label: true,
          readOnly: true,
          name: `${key}.${Field.PartyDetails.lei}`,
          type: FormFieldType.TextInput,
          showOptional: true,
          config: {
            maxLength: InputRestrictions.length20
          }
        },
        [Field.PartyDetails.swiftbei]: {
          label: true,
          readOnly: true,
          name: `${key}.${Field.PartyDetails.swiftbei}`,
          type: FormFieldType.TextInput,
          showOptional: true,
          config: {
            maxLength: InputRestrictions.length11
          }
        },
        [Field.PartyDetails.address]: {
          label: true,
          name: `${key}.${Field.PartyDetails.address}`,
          type: FormFieldType.TextArea,
          config: {
            maxLength: InputRestrictions.length105,
            maxLine: InputRestrictions.line3,
            allowFieldLengthRestrictionToggle: true
          }
        }
      }
    }),
    {}
  );

export const otherDocumentsFields = (
  keys: (string | number)[]
): Record<
  string | number,
  {
    [Field.DocumentRequired.documentType]: FormFieldMetadata;
    [Field.DocumentRequired.description]: FormFieldMetadata;
  }
> =>
  keys.reduce(
    (fields, key) => ({
      ...fields,
      [key]: {
        [Field.DocumentRequired.documentType]: {
          name: `${Field.DocumentRequired.documentType}.${key}`,
          type: FormFieldType.TextInput,
          required: true,
          config: {
            maxLength: InputRestrictions.length65,
            allowFieldLengthRestrictionToggle: true
          }
        },
        [Field.DocumentRequired.description]: {
          name: `${Field.DocumentRequired.description}.${key}`,
          type: FormFieldType.TextArea,
          config: {
            maxLength: InputRestrictions.length2600,
            maxLine: InputRestrictions.line40,
            allowFieldLengthRestrictionToggle: true,
            style: { fontFamily: 'monospace' }
          }
        }
      }
    }),
    {}
  );

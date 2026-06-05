import { CompareOperator } from 'compare-versions';
import { Values, Version } from 'src/types';

export const Feature = {
  MixPayments: 'MixPayments',
  InvoiceAttachmentName: 'InvoiceAttachmentName',
  OtherApplicableRule: 'OtherApplicableRule',
  TransferForm: 'TransferForm',
  /** @deprecated below `8.0` */
  LOCSupport: 'LOCSupport',
  InvoiceV2: 'InvoiceV2', // To support mode of tranfer, optional invoice & Drawing Amount
  TransportDocSubTypes: 'TransportDocSubTypes',
  DPTransferModeTradeLens: 'DPTransferModeTradeLens',
  DPTransferModeTradeGo: 'DPTransferModeTradeGo',
  ImportExportSplit: 'ImportExportSplit',
  MultiIdentity: 'MultiIdentity',
  DCApply: 'DCApply',
  NumberOfAmendment: 'NumberOfAmendment',
  AmendInstructionToPayingBank: 'AmendInstructionToPayingBank',
  AdditionalTransportDocumentFields: 'AdditionalTransportDocumentFields',
  AdditionalInvoiceDocumentFields: 'AdditionalInvoiceDocumentFields',
  MulitpleInvoices: 'MulitpleInvoices',
  SwiftValidation: 'SwiftValidation',
  ApplicationTimestamp: 'ApplicationTimestamp',
  DPStatusActiveAfterLcCancelled: 'DPStatusActiveAfterLcCancelled',
  MixedPayment: 'MixedPayment',
  UcpCancellation: 'UcpCancellation',
  fieldPropsChangesV9: 'fieldChangesVersion9'
} as const;

export type FeatureType = Values<typeof Feature>;

// Space as identifier pattern.
export const FeatureCompatibilities: { [key in FeatureType]: string } = {
  [Feature.MulitpleInvoices]: '< 8.1.0',
  [Feature.AdditionalInvoiceDocumentFields]: '< 8.1.0',
  [Feature.AdditionalTransportDocumentFields]: '< 8.1.0',
  [Feature.MixPayments]: '< 6.0.0',
  [Feature.InvoiceAttachmentName]: '< 6.0.0',
  [Feature.OtherApplicableRule]: '>= 6.1.0',
  [Feature.TransferForm]: '>= 6.1.0',
  [Feature.LOCSupport]: '>= 6.0.0',
  [Feature.InvoiceV2]: '>= 7.0.0',
  [Feature.TransportDocSubTypes]: '>= 7.0.0',
  [Feature.DPTransferModeTradeLens]: '>= 7.0.0',
  [Feature.DPTransferModeTradeGo]: '>= 9.0.0',
  [Feature.ImportExportSplit]: '>= 7.0.0',
  [Feature.MultiIdentity]: '>= 8.0.0',
  [Feature.AmendInstructionToPayingBank]: '>= 8.0.0',
  [Feature.SwiftValidation]: '>= 8.1.0',
  [Feature.ApplicationTimestamp]: '>= 9.0.0',
  [Feature.DCApply]: '>= 9.0.0',
  [Feature.NumberOfAmendment]: '>= 9.0.0',
  [Feature.DPStatusActiveAfterLcCancelled]: '>= 9.0.0',
  [Feature.MixedPayment]: '>= 9.0.0',
  [Feature.UcpCancellation]: '>= 9.0.0',
  [Feature.fieldPropsChangesV9]: '>= 9.0.0'
};

export type FeatureInformation = {
  operator: CompareOperator;
  version: Version;
};

export const featureInformation = (
  feature: FeatureType
): FeatureInformation => {
  const [operator, version] = FeatureCompatibilities[feature].split(' ');
  return { operator: operator as CompareOperator, version };
};

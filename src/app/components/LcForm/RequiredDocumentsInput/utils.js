import { DOCUMENT_TYPE } from '../../../constant/DocumentType';

export const buildDocumentsRequiredMap = list => {
  const result = new Map();
  if (Array.isArray(list)) {
    list.forEach(it => result.set(it.documentType, it));
  }
  return result;
};

export const visibleRequiredDocumentList = [
  DOCUMENT_TYPE.INVOICE,
  DOCUMENT_TYPE.TRANSPORT_DOCUMENT,
  DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN,
  DOCUMENT_TYPE.PACKING_LIST
];

export const descriptionPlaceholderToI18nKeyMap = {
  [DOCUMENT_TYPE.INVOICE]:
    'components.LcForm.RequiredDocumentsInput.placeholder.invoice',
  [DOCUMENT_TYPE.TRANSPORT_DOCUMENT]:
    'components.LcForm.RequiredDocumentsInput.placeholder.transportDocument',
  [DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN]:
    'components.LcForm.RequiredDocumentsInput.placeholder.certificateOfOrigin',
  [DOCUMENT_TYPE.PACKING_LIST]:
    'components.LcForm.RequiredDocumentsInput.placeholder.packingList'
};

export const documentTypeToI18nKeyMap = {
  [DOCUMENT_TYPE.INVOICE]: 'common.label.invoice',
  [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO]:
    'common.label.boleroTransportDocument',
  [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS]:
    'common.label.essDocsTransportDocument',
  [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER]: 'common.label.transportDoc',
  [DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN]: 'common.label.certificateOfOrigin',
  [DOCUMENT_TYPE.PACKING_LIST]: 'common.label.packingList',
  [DOCUMENT_TYPE.NOTICE_OF_DISCREPANCY]: 'common.label.noticeOfDiscrepancy',

  // synthetic, not from backend
  [DOCUMENT_TYPE.TRANSPORT_DOCUMENT]: 'common.label.transportDoc'
};

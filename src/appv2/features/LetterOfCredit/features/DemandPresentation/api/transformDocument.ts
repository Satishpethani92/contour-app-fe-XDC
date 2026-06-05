import { DocumentType } from 'src/types';
import { DemandPresentationDocumentUI } from '../redux/common';

export const numerizeInvoice = (
  lcDoc: DemandPresentationDocumentUI,
  index?: number
): DemandPresentationDocumentUI =>
  lcDoc.documentType === DocumentType.INVOICE
    ? {
        ...lcDoc,
        subtype: `${index ?? 0}`
      }
    : lcDoc;

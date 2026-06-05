import {
  DemandPresentationDocumentReturnArgsKey,
  DemandPresentationOutsideTransferUpdate,
  Document,
  DocumentsOfAttachment,
  DocumentTransferUpdate,
  DocumentTypeType,
  InvoiceProp,
  MailingType,
  TransferMode,
  Values
} from 'src/types';
import {
  DemandPresentationFormData,
  Document as DocumentFields,
  reduceDocumentName,
  replaceDocument
} from '../../core';
import { DemandPresentationDocumentUI } from '../../redux';

/** @description [ isNotAvailable, isOutsideContour ] */
export const getFormDocumentInfo = (
  document: Document,
  form: DemandPresentationFormData
): [boolean, boolean] => {
  const docName = reduceDocumentName(document);
  const notAvailableField =
    form[replaceDocument(DocumentFields.notAvailable, docName)];
  const transferModeField =
    form[replaceDocument(DocumentFields.transferMode, docName)];
  // if undefined/null assume available as likely user has not clicked the checkbox
  const isNotAvailable = notAvailableField === true;
  const isOutsideContour =
    transferModeField &&
    transferModeField !== TransferMode.TRANSFER_MODE_CONTOUR;
  return [isNotAvailable, isOutsideContour];
};

/** @description [ isNotAvailable, isOutsideContour ] */
export const getDocumentInfo = (
  document: Partial<InvoiceProp | DocumentsOfAttachment>
): [boolean, boolean] => {
  return [
    ('mailingType' in document &&
      document.mailingType === MailingType.DOCUMENT_NOT_AVAILABLE) ||
      document.documentMailingType === MailingType.DOCUMENT_NOT_AVAILABLE,
    ('mailingType' in document &&
      document.mailingType === MailingType.TRANSFERRED_OUTSIDE_OF_CONTOUR) ||
      document.documentMailingType ===
        MailingType.TRANSFERRED_OUTSIDE_OF_CONTOUR
  ];
};

export const getDocumentOutsideTransferArgsKey = (
  type: DocumentTypeType
): Values<typeof DemandPresentationDocumentReturnArgsKey> | undefined =>
  DemandPresentationDocumentReturnArgsKey[
    type as keyof typeof DemandPresentationDocumentReturnArgsKey
  ];

export const formToDocumentsOutsideTransferUpdate = (
  form: DemandPresentationFormData,
  documents: DemandPresentationDocumentUI[],
  invoices?: DemandPresentationDocumentUI[]
) => {
  const draftArgs: Partial<DemandPresentationOutsideTransferUpdate> = {};
  const docHandler = (doc: DemandPresentationDocumentUI) => {
    const docPayload: DocumentTransferUpdate = {};
    const [isNotAvailable, isOutsideContour] = getFormDocumentInfo(doc, form);
    if (isNotAvailable || !isOutsideContour) return;

    const docName = reduceDocumentName(doc);
    docPayload.transferMode =
      form[replaceDocument(DocumentFields.transferMode, docName)];
    docPayload.transferReference =
      form[replaceDocument(DocumentFields.transferModeReferences, docName)];

    const argsKey = getDocumentOutsideTransferArgsKey(doc.documentType);
    if (argsKey) {
      if (argsKey === DemandPresentationDocumentReturnArgsKey.INVOICE) {
        if (invoices && invoices.length > 1) {
          draftArgs[argsKey] = invoices.map((invoice, i) => {
            const invoiceName = reduceDocumentName(invoice);
            return {
              index: i,
              transferMode:
                form[replaceDocument(DocumentFields.transferMode, invoiceName)],
              transferReference:
                form[
                  replaceDocument(
                    DocumentFields.transferModeReferences,
                    invoiceName
                  )
                ]
            };
          });
        } else {
          draftArgs[argsKey] = [docPayload];
        }
        return;
      }
      draftArgs[argsKey] = docPayload;
      return;
    }
    draftArgs.otherDocs = draftArgs.otherDocs || {};
    draftArgs.otherDocs[doc.documentType] = docPayload;
  };
  documents.forEach(docHandler);
  return draftArgs;
};

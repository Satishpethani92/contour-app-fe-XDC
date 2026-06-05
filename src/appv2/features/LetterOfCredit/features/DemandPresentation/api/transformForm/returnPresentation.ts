import { presentationReturnReason } from 'src/appv2/utils/api/presentationState';
import {
  DocumentType,
  DemandPresentationDraftReturnArgs,
  DemandPresentationDocumentReturnArgsKey,
  DataWrapper,
  DemandPresentationState
} from 'src/types';
import {
  DemandPresentationFormData,
  Document as DocumentFields,
  Others as OthersFields,
  reduceDocumentName,
  replaceDocument
} from '../../core';
import { DemandPresentationDocumentUI } from '../../redux';
import {
  formToDocumentsOutsideTransferUpdate,
  getDocumentOutsideTransferArgsKey
} from './common';

const formToReturnCommentDraft = (form: DemandPresentationFormData) => {
  const draftArgs: Pick<DemandPresentationDraftReturnArgs, 'comment'> = {
    comment: form[OthersFields.returnReason] || ''
  };
  return draftArgs;
};

const formToReturnDocumentsUpdateDraft = (
  form: DemandPresentationFormData,
  documents: DemandPresentationDocumentUI[],
  invoices?: DemandPresentationDocumentUI[]
): Pick<DemandPresentationDraftReturnArgs, 'outsideTransferUpdate'> => ({
  outsideTransferUpdate: formToDocumentsOutsideTransferUpdate(
    form,
    documents,
    invoices
  )
});

export const fieldsToReturnPresentationDraft = (
  form: DemandPresentationFormData,
  documents: DemandPresentationDocumentUI[],
  invoices?: DemandPresentationDocumentUI[]
): DemandPresentationDraftReturnArgs => ({
  ...formToReturnCommentDraft(form),
  ...formToReturnDocumentsUpdateDraft(form, documents, invoices)
});

const draftToReturnDocumentsForm = (
  draft?: DemandPresentationDraftReturnArgs,
  documents?: DemandPresentationDocumentUI[]
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {};
  const outsideTransferUpdate = draft?.outsideTransferUpdate;
  if (!outsideTransferUpdate || !documents) return data;
  documents.forEach(doc => {
    const { documentType } = doc;
    const docName = reduceDocumentName(doc);
    const argsKey = getDocumentOutsideTransferArgsKey(doc.documentType);
    if (argsKey) {
      switch (argsKey) {
        case DemandPresentationDocumentReturnArgsKey.INVOICE: {
          outsideTransferUpdate[argsKey]?.forEach((invoice, i) => {
            const invoiceDocName = reduceDocumentName({
              documentType: DocumentType.INVOICE,
              subtype: i.toString(),
              description: ''
            });
            data[replaceDocument(DocumentFields.transferMode, invoiceDocName)] =
              invoice.transferMode;
            data[
              replaceDocument(
                DocumentFields.transferModeReferences,
                invoiceDocName
              )
            ] = invoice.transferReference;
          });
          return;
        }
        default: {
          const docUpdate = outsideTransferUpdate[argsKey];
          if (docUpdate) {
            data[replaceDocument(DocumentFields.transferMode, docName)] =
              docUpdate.transferMode;
            data[
              replaceDocument(DocumentFields.transferModeReferences, docName)
            ] = docUpdate.transferReference;
          }
          return;
        }
      }
    }
    const docUpdate = outsideTransferUpdate?.otherDocs?.[documentType];
    if (docUpdate) {
      data[replaceDocument(DocumentFields.transferMode, docName)] =
        docUpdate.transferMode;
      data[replaceDocument(DocumentFields.transferModeReferences, docName)] =
        docUpdate.transferReference;
    }
  });
  return data;
};

const draftToReturnCommentForm = (
  draft?: DemandPresentationDraftReturnArgs
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {};
  if (draft) {
    data[OthersFields.returnReason] = draft.comment;
  }
  return data;
};

export const returnPresentationDraftToFields = (
  draft?: DemandPresentationDraftReturnArgs,
  documents?: DemandPresentationDocumentUI[]
): DemandPresentationFormData =>
  draft
    ? {
        ...draftToReturnDocumentsForm(draft, documents),
        ...draftToReturnCommentForm(draft)
      }
    : {};

export const ledgerToReturnPresentationReasonFields = (
  dp?: DataWrapper<DemandPresentationState>
): DemandPresentationFormData =>
  dp
    ? {
        [OthersFields.returnReason]: presentationReturnReason(dp)?.comment
      }
    : {};

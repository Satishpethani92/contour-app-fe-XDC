import { FileAttachmentFile } from 'src/appv2/components/Form/FieldFiles';
import {
  dataWrapperData,
  dataWrapperReference
} from 'src/appv2/utils/api/dataWrapper';
import {
  locStateProperties,
  locStateProperty
} from 'src/appv2/utils/api/locState';
import { beneficiaryCoverLetter } from 'src/appv2/utils/api/presentationState';
import {
  AdditionalInstructionType,
  CoverLetterInstruction,
  CoverLetterInstructionType,
  DataWrapper,
  DemandPresentationDraftArgs,
  DemandPresentationState,
  Document,
  DocumentsOfAttachment,
  ExportDCInstructionsProperties,
  InvoiceProp,
  LOCState,
  MailingType,
  TransferMode,
  DemandPresentationDocumentArgsKey,
  Values,
  DocumentTypeType,
  DocumentsState,
  BillOfLadingState,
  InvoiceState,
  Nullable,
  DocumentType,
  Attachment,
  AttachmentWithSubType
} from 'src/types';
import {
  BeneficiaryCoverLetter,
  DemandPresentationFormData,
  Document as DocumentFields,
  Declaration,
  getDocumentField,
  PresentationDetails,
  reduceDocumentName,
  replaceDocument
} from '../../core';
import { DemandPresentationDocumentUI } from '../../redux';
import { getDocumentInfo, getFormDocumentInfo } from './common';
import { responseToRequiredDocuments } from '../transformLoc';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';

export type DocumentTypeExcludingOther = Exclude<
  DocumentTypeType,
  typeof DocumentType.OTHER
>;

export type DemandPresentationAttachments<T = Attachment> = Partial<
  {
    [type in DocumentTypeExcludingOther]: T[];
  } & {
    [DocumentType.OTHER]: { [type: string]: T[] };
  }
>;

const getDocumentArgsKey = (
  type: DocumentTypeType
): Values<typeof DemandPresentationDocumentArgsKey> | undefined =>
  DemandPresentationDocumentArgsKey[
    type as keyof typeof DemandPresentationDocumentArgsKey
  ];

export const locToEmptyFields = (
  loc?: DataWrapper<LOCState>
): DemandPresentationFormData => {
  const data: DemandPresentationFormData = {};
  if (!loc) return data;
  const props = locStateProperties(loc);
  const docHandler = (document: Document) => {
    const docName = reduceDocumentName(document);
    data[getDocumentField(docName, DocumentFields.transferMode)] =
      TransferMode.TRANSFER_MODE_CONTOUR;
    if (document.documentType === DocumentType.INVOICE) {
      data[getDocumentField(docName, DocumentFields.invoiceGoods)] =
        locStateProperty(loc, 'goods');
    }
  };
  props?.documentsRequired.forEach(docHandler);
  props?.otherDocumentsRequired.forEach(docHandler);
  return data;
};

// Form to presentation draft
const formToPresentataionDetailsDraft = (form: DemandPresentationFormData) => {
  const data: Pick<
    DemandPresentationDraftArgs,
    | 'amountDrawn'
    | 'presentTo'
    | 'nominatedBankAddress'
    | 'presentThrough'
    | 'presentThroughAddress'
  > = {
    amountDrawn: form[PresentationDetails.amountDrawn],
    presentTo: form[PresentationDetails.nominatedBank]
  };
  const presentTo = form[PresentationDetails.nominatedBank];
  data.presentTo = presentTo;
  data.nominatedBankAddress = form[PresentationDetails.nominatedBankAddress];

  const presentThrough = form[PresentationDetails.presentThrough];
  if (presentThrough) {
    data.presentThrough = presentThrough;
    data.presentThroughAddress =
      form[PresentationDetails.presentThroughAddress];
  }
  return data;
};
const formToBeneficiaryCoverLetterDraft = (
  form: DemandPresentationFormData
) => {
  const instruction: CoverLetterInstructionType =
    form[BeneficiaryCoverLetter.instructions];
  const exportDCInstructions: ExportDCInstructionsProperties = {
    ourInstructions: {
      additionalInstructions: [],
      instruction: instruction
    },
    proceedsDisposalInstructions: {
      debitAccount: form[BeneficiaryCoverLetter.debitAccount],
      exchangeContract: form[BeneficiaryCoverLetter.exchangeContract],
      others: form[BeneficiaryCoverLetter.otherProceeds],
      proceedAccount: form[BeneficiaryCoverLetter.proceedAccount]
    }
  };
  if (instruction !== CoverLetterInstruction.NONE) {
    exportDCInstructions.ourInstructions.additionalInstructions.push({
      content: form[BeneficiaryCoverLetter.additionalInstructions],
      type: AdditionalInstructionType.ADDITIONAL_INSTRUCTIONS
    });
    if (instruction === CoverLetterInstruction.PAYMENT) {
      exportDCInstructions.ourInstructions.additionalInstructions.push({
        content: form[BeneficiaryCoverLetter.checkingRequired],
        type: AdditionalInstructionType.CHECKING_OF_DOCUMENTS
      });
    }
  }

  return {
    exportDCInstructions
  } as Pick<DemandPresentationDraftArgs, 'exportDCInstructions'>;
};
const formToDeclarationDraft = (form: DemandPresentationFormData) =>
  ({
    noticeOfCompleteness: form[Declaration.noticeOfCompleteness]
  } as Pick<DemandPresentationDraftArgs, 'noticeOfCompleteness'>);
const formToDocumentsDraft = (
  form: DemandPresentationFormData,
  loc: DataWrapper<LOCState>
) => {
  const documents = responseToRequiredDocuments(loc);
  const draftArgs: Partial<DemandPresentationDraftArgs> = {};
  const docHandler = (doc: DemandPresentationDocumentUI) => {
    const { documentType } = doc;
    const docName = reduceDocumentName(doc);
    const docPayload: DocumentsOfAttachment | InvoiceProp = {
      attachments: [],
      /** @description conflating invoice type with document attachment type for easier handling */
      mailingType: MailingType.DOCUMENT_NOT_AVAILABLE,
      documentMailingType: MailingType.DOCUMENT_NOT_AVAILABLE
    };
    const [isNotAvailable, isOutsideContour] = getFormDocumentInfo(doc, form);
    if (!isNotAvailable) {
      /** @description maintaining backward compatibility */
      if (documentType === DocumentType.INVOICE) {
        docPayload.weight = '';
        docPayload.goods = '';
        docPayload.invoiceNo = '';
        docPayload.invoiceDate = '';
      }
      const mailingType = isOutsideContour
        ? MailingType.TRANSFERRED_OUTSIDE_OF_CONTOUR
        : MailingType.DIGITAL_COPY_FOR_PRESENTATION;
      docPayload.documentMailingType = mailingType;
      docPayload.mailingType = mailingType;
      // No electronic documents will be attached if outside contour
      if (isOutsideContour) {
        docPayload.transferMode =
          form[replaceDocument(DocumentFields.transferMode, docName)];
        docPayload.transferReference =
          form[replaceDocument(DocumentFields.transferModeReferences, docName)];
      } else {
        let docAttachments = (
          form[replaceDocument(DocumentFields.upload, docName)] as
            | FileAttachmentFile[]
            | undefined
        )?.filter(file => !(file instanceof File)) as Attachment[] | undefined;
        if (doc.otherDocs && docAttachments) {
          docAttachments = docAttachments.map(
            attachment =>
              ({
                ...attachment,
                subtype: doc.documentType
              } as AttachmentWithSubType)
          );
        }
        docPayload.attachments = docAttachments ?? [];
      }
    }

    /** @description maintain compatibility with old versions */
    const argsKey = getDocumentArgsKey(doc.documentType);
    if (argsKey) {
      /** @description because invoices is somewhat different and use to allow multiples... */
      if (argsKey === DemandPresentationDocumentArgsKey.INVOICE) {
        docPayload.amount = undefined;
        docPayload.invoiceDate = undefined;
        docPayload.goods = '';
        docPayload.invoiceNo = '';
        docPayload.weight = '';
        if (!isNotAvailable) {
          docPayload.goods =
            form[replaceDocument(DocumentFields.invoiceGoods, docName)] ||
            docPayload.goods;
          docPayload.amount =
            form[replaceDocument(DocumentFields.invoiceAmount, docName)] ||
            docPayload.amount;
          docPayload.invoiceDate = form[
            replaceDocument(DocumentFields.invoiceDate, docName)
          ]
            ? formatDateTime(
                form[replaceDocument(DocumentFields.invoiceDate, docName)],
                DateTimeFormat.ShortDate
              )
            : docPayload.invoiceDate;
          docPayload.invoiceNo =
            form[replaceDocument(DocumentFields.invoiceNumber, docName)] ||
            docPayload.invoiceNo;
          docPayload.weight =
            form[replaceDocument(DocumentFields.invoiceWeight, docName)] ||
            docPayload.weight;
        }
        draftArgs[argsKey] = { props: [docPayload] };
        return;
      }
      /** @description because transportDoc is somewhat different... */
      if (
        argsKey === DemandPresentationDocumentArgsKey.TRANSPORT_DOCUMENT_OTHER
      ) {
        draftArgs[argsKey] = {
          attachments: docPayload.attachments,
          props: {
            billOfLadingID:
              form[
                replaceDocument(DocumentFields.transportDocumentId, docName)
              ] || null,
            dateOfShipment:
              form[replaceDocument(DocumentFields.dateOfShipment, docName)] ||
              null,
            portOfDischarge:
              form[
                replaceDocument(
                  DocumentFields.transportDocumentPortOfDischarge,
                  docName
                )
              ] || null,
            portOfLoading:
              form[
                replaceDocument(
                  DocumentFields.transportDocumentPortOfLoading,
                  docName
                )
              ] || null,
            mailingType: docPayload.documentMailingType,
            transferMode: docPayload.transferMode,
            transferReference: docPayload.transferReference
          }
        };
        return;
      }
      draftArgs[argsKey] = docPayload;
      return;
    }
    /** @description all other documents */
    draftArgs.otherDocs = draftArgs.otherDocs || {};
    draftArgs.otherDocs[doc.documentType] = docPayload as InvoiceProp &
      DocumentsOfAttachment<AttachmentWithSubType>;
  };

  documents.forEach(docHandler);
  return draftArgs;
};
export const fieldsToPresentationDraft = (
  loc: DataWrapper<LOCState>,
  documents: Document[],
  form: DemandPresentationFormData
): Partial<DemandPresentationDraftArgs> => ({
  ...formToPresentataionDetailsDraft(form),
  ...formToBeneficiaryCoverLetterDraft(form),
  ...formToDocumentsDraft(form, loc),
  ...formToDeclarationDraft(form),
  comment: '',
  timezoneId: new Date().toString().match(/([-+][0-9]+)\s/)?.[1] ?? ''
});
export const locToPresentationDraftAdditionalFields = (
  loc: DataWrapper<LOCState>
): Partial<DemandPresentationDraftArgs> => ({
  appLinId: dataWrapperData(loc)?.appLinId.id ?? '',
  locRef: dataWrapperReference(loc),
  presentationDate: Date.now()
});

// Presentation draft to form
const draftToPresentationDetailsForm = (draft: DemandPresentationDraftArgs) => {
  const data: DemandPresentationFormData = {
    [PresentationDetails.amountDrawn]: draft.amountDrawn,
    [PresentationDetails.nominatedBank]: draft.presentTo,
    [PresentationDetails.nominatedBankAddress]: draft.nominatedBankAddress,
    [PresentationDetails.presentThrough]: draft.presentThrough ?? '',
    [PresentationDetails.presentThroughAddress]: draft.presentThroughAddress
  };

  if (draft.presentationDate) {
    data[PresentationDetails.presentationDate] = draft.presentationDate;
  }
  return data;
};
const draftToBeneficiaryCoverLetterForm = ({
  exportDCInstructions
}: DemandPresentationDraftArgs) => {
  const instructions = exportDCInstructions ?? {
    ourInstructions: {
      additionalInstructions: [],
      instruction: CoverLetterInstruction.NONE
    },
    proceedsDisposalInstructions: {
      debitAccount: null,
      exchangeContract: null,
      others: null,
      proceedAccount: null
    }
  };
  const data: DemandPresentationFormData = {
    [BeneficiaryCoverLetter.instructions]:
      instructions.ourInstructions.instruction,
    [BeneficiaryCoverLetter.debitAccount]:
      instructions.proceedsDisposalInstructions.debitAccount,
    [BeneficiaryCoverLetter.exchangeContract]:
      instructions.proceedsDisposalInstructions.exchangeContract,
    [BeneficiaryCoverLetter.otherProceeds]:
      instructions.proceedsDisposalInstructions.others,
    [BeneficiaryCoverLetter.proceedAccount]:
      instructions.proceedsDisposalInstructions.proceedAccount
  };
  instructions.ourInstructions.additionalInstructions.forEach(
    ({ content, type }) => {
      if (type === AdditionalInstructionType.ADDITIONAL_INSTRUCTIONS) {
        data[BeneficiaryCoverLetter.additionalInstructions] = content;
      }
      if (type === AdditionalInstructionType.CHECKING_OF_DOCUMENTS) {
        data[BeneficiaryCoverLetter.checkingRequired] = content;
      }
    }
  );
  return data;
};
const draftToDocumentForm = (
  draftArgs: DemandPresentationDraftArgs,
  documents?: DemandPresentationDocumentUI[]
) => {
  if (!documents) return {};
  const data: Partial<DemandPresentationFormData> = {};
  const populateFormFromDocument = (
    doc: DemandPresentationDocumentUI,
    docInfo: Partial<DocumentsOfAttachment | InvoiceProp>
  ) => {
    if (!docInfo) return;
    const docName = reduceDocumentName(doc);
    const [isNotAvailable, isOutsideContour] = getDocumentInfo(docInfo);
    data[replaceDocument(DocumentFields.notAvailable, docName)] =
      isNotAvailable;
    if (isNotAvailable) return;
    if (isOutsideContour) {
      data[replaceDocument(DocumentFields.transferMode, docName)] =
        docInfo.transferMode || '';
      data[replaceDocument(DocumentFields.transferModeReferences, docName)] =
        docInfo.transferReference || '';
    } else {
      data[replaceDocument(DocumentFields.transferMode, docName)] =
        TransferMode.TRANSFER_MODE_CONTOUR;
      data[replaceDocument(DocumentFields.upload, docName)] =
        docInfo.attachments;
    }
    if (doc.documentType === DocumentType.INVOICE) {
      data[replaceDocument(DocumentFields.invoiceAmount, docName)] = (
        docInfo as InvoiceProp
      ).amount;
      data[replaceDocument(DocumentFields.invoiceDate, docName)] = (
        docInfo as InvoiceProp
      ).invoiceDate;
      data[replaceDocument(DocumentFields.invoiceNumber, docName)] = (
        docInfo as InvoiceProp
      ).invoiceNo;
      data[replaceDocument(DocumentFields.invoiceWeight, docName)] = (
        docInfo as InvoiceProp
      ).weight;
    }
  };
  documents.forEach(document => {
    const argsKey =
      DemandPresentationDocumentArgsKey[
        document.documentType as keyof typeof DemandPresentationDocumentArgsKey
      ];
    /** @description backwards compatibility, invoice is seperate field... */
    /** @todo also multiple invoices... */
    if (argsKey === DemandPresentationDocumentArgsKey.INVOICE) {
      draftArgs[argsKey].props.forEach((invoice, i) => {
        populateFormFromDocument(
          {
            ...document,
            subtype: i.toString()
          },
          invoice
        );
      });
      return;
    }
    /** @description backwards compatibility, each has their own seperate fields */
    if (argsKey) {
      if (
        argsKey === DemandPresentationDocumentArgsKey.TRANSPORT_DOCUMENT_OTHER
      ) {
        const name = reduceDocumentName(document);
        data[replaceDocument(DocumentFields.dateOfShipment, name)] =
          draftArgs[argsKey].props?.dateOfShipment || '';
        data[replaceDocument(DocumentFields.transportDocumentId, name)] =
          draftArgs[argsKey].props?.billOfLadingID || '';
        data[
          replaceDocument(DocumentFields.transportDocumentPortOfLoading, name)
        ] = draftArgs[argsKey].props?.portOfLoading || '';
        data[
          replaceDocument(DocumentFields.transportDocumentPortOfDischarge, name)
        ] = draftArgs[argsKey].props?.portOfDischarge || '';
      }
      populateFormFromDocument(
        document,
        /** @description billOfLading's model is slight different... */
        argsKey === DemandPresentationDocumentArgsKey.TRANSPORT_DOCUMENT_OTHER
          ? {
              attachments: draftArgs[argsKey].attachments,
              mailingType: draftArgs[argsKey].props?.mailingType,
              documentMailingType: draftArgs[argsKey].props?.mailingType,
              transferMode: draftArgs[argsKey].props?.transferMode,
              transferReference: draftArgs[argsKey].props?.transferReference
            }
          : draftArgs[argsKey]
      );
      return;
    }
    /** @description fill out the rest of the documents */
    const otherDoc = draftArgs.otherDocs[document.documentType];
    otherDoc && populateFormFromDocument(document, otherDoc);
  });
  return data;
};
const draftToDeclarationForm = (draft: DemandPresentationDraftArgs) =>
  ({
    [Declaration.noticeOfCompleteness]: draft.noticeOfCompleteness
  } as DemandPresentationFormData);
export const presentationDraftToFields = (
  draft?: DemandPresentationDraftArgs,
  documents?: Document[]
) =>
  draft
    ? {
        ...draftToPresentationDetailsForm(draft),
        ...draftToBeneficiaryCoverLetterForm(draft),
        ...draftToDocumentForm(draft, documents),
        ...draftToDeclarationForm(draft)
      }
    : {};

// Presentation state to form
const ledgerToPresentataionDetailsForm = (
  state: DataWrapper<DemandPresentationState>
): DemandPresentationFormData => {
  const data = dataWrapperData(state);
  const formValue: DemandPresentationFormData = {};
  if (data) {
    formValue[PresentationDetails.amountDrawn] = data.amountDrawn;
    formValue[PresentationDetails.nominatedBank] =
      data.intendedRecipientOfBeneficiary;
    data.presentedThrough &&
      (formValue[PresentationDetails.presentThrough] = data.presentedThrough);
    data.presentationDate &&
      (formValue[PresentationDetails.presentationDate] = data.presentationDate);
  }
  return formValue;
};
const ledgerToBeneficiaryCoverLetterForm = (
  state: DataWrapper<DemandPresentationState>
): DemandPresentationFormData => {
  const coverLetter = beneficiaryCoverLetter(state);
  if (!coverLetter) return {};
  const {
    ourInstructions: { additionalInstructions, instruction },
    proceedsDisposalInstructions: {
      debitAccount,
      exchangeContract,
      others,
      proceedAccount
    }
  } = coverLetter;
  const formValue: DemandPresentationFormData = {
    [BeneficiaryCoverLetter.instructions]: instruction,
    [BeneficiaryCoverLetter.otherProceeds]: others,
    [BeneficiaryCoverLetter.debitAccount]: debitAccount,
    [BeneficiaryCoverLetter.exchangeContract]: exchangeContract,
    [BeneficiaryCoverLetter.proceedAccount]: proceedAccount
  };
  additionalInstructions?.forEach(({ type, content }) => {
    let key = '';
    if (type === AdditionalInstructionType.ADDITIONAL_INSTRUCTIONS)
      key = BeneficiaryCoverLetter.additionalInstructions;
    if (type === AdditionalInstructionType.CHECKING_OF_DOCUMENTS)
      key = BeneficiaryCoverLetter.checkingRequired;
    if (key) formValue[key] = content;
  });
  return formValue;
};
const ledgerToDeclarationForm = (
  state: DataWrapper<DemandPresentationState>
): DemandPresentationFormData => {
  const data = dataWrapperData(state);
  return data
    ? {
        [Declaration.noticeOfCompleteness]:
          data.noticesOfCompleteness.beneficiary
      }
    : {};
};
export const ledgerToFormData = (
  dpState: DataWrapper<DemandPresentationState>
): DemandPresentationFormData => {
  return {
    ...ledgerToPresentataionDetailsForm(dpState),
    ...ledgerToBeneficiaryCoverLetterForm(dpState),
    ...ledgerToDeclarationForm(dpState)
  };
};

/** @description docs require seperate api flow, makes more sense to let the thunk handle these */
export const ledgerToDocumentsForm = (
  docs: Document[],
  state: {
    bol?: Nullable<DataWrapper<BillOfLadingState>>;
    docs?: Nullable<DataWrapper<DocumentsState>>;
    invoice?: Nullable<DataWrapper<InvoiceState>>;
  }
) => {
  const data: DemandPresentationFormData = {};
  docs.forEach(doc => {
    const { documentType } = doc;
    const handleDoc = (
      document: Document,
      stateData: InvoiceProp | DocumentsOfAttachment
    ) => {
      const docName = reduceDocumentName(document);
      const [isNotAvailable, isOutsideContour] = getDocumentInfo(stateData);
      data[replaceDocument(DocumentFields.notAvailable, docName)] =
        isNotAvailable;
      if (!isNotAvailable) {
        data[replaceDocument(DocumentFields.transferMode, docName)] =
          isOutsideContour
            ? stateData.transferMode
            : TransferMode.TRANSFER_MODE_CONTOUR;
        if (isOutsideContour) {
          data[
            replaceDocument(DocumentFields.transferModeReferences, docName)
          ] = stateData.transferReference;
        } else {
          data[replaceDocument(DocumentFields.upload, docName)] =
            stateData.attachments;
        }
        if (doc.documentType === DocumentType.INVOICE) {
          data[replaceDocument(DocumentFields.invoiceAmount, docName)] = (
            stateData as InvoiceProp
          ).amount;
          data[replaceDocument(DocumentFields.invoiceDate, docName)] = (
            stateData as InvoiceProp
          ).invoiceDate;
          data[replaceDocument(DocumentFields.invoiceGoods, docName)] = (
            stateData as InvoiceProp
          ).goods;
          data[replaceDocument(DocumentFields.invoiceNumber, docName)] = (
            stateData as InvoiceProp
          ).invoiceNo;
          data[replaceDocument(DocumentFields.invoiceWeight, docName)] = (
            stateData as InvoiceProp
          ).weight;
        }
      }
    };
    const argsKey = getDocumentArgsKey(documentType);
    if (argsKey) {
      if (
        argsKey === DemandPresentationDocumentArgsKey.INVOICE &&
        state.invoice
      ) {
        dataWrapperData(state.invoice)?.props.forEach(
          (invoice, invoiceIndex) => {
            handleDoc({ ...doc, subtype: invoiceIndex.toString() }, invoice);
          }
        );
        return;
      }
      if (
        argsKey ===
          DemandPresentationDocumentArgsKey.TRANSPORT_DOCUMENT_OTHER &&
        state.bol
      ) {
        const billOfLadingState = dataWrapperData(state.bol);
        if (billOfLadingState) {
          const name = reduceDocumentName(doc);
          data[replaceDocument(DocumentFields.dateOfShipment, name)] =
            billOfLadingState.props.dateOfShipment;
          data[replaceDocument(DocumentFields.transportDocumentId, name)] =
            billOfLadingState.props.billOfLadingID;
          data[
            replaceDocument(
              DocumentFields.transportDocumentPortOfDischarge,
              name
            )
          ] = billOfLadingState.props.portOfDischarge;
          data[
            replaceDocument(DocumentFields.transportDocumentPortOfLoading, name)
          ] = billOfLadingState.props.portOfLoading;
          handleDoc(doc, {
            ...billOfLadingState.props,
            documentMailingType: billOfLadingState.props.mailingType,
            mailingType: billOfLadingState.props.mailingType,
            attachments: billOfLadingState.attachments
          });
        }
        return;
      }
      /** @description handle rest of pre-defined document (certificat of origin / packing list / etc.) */
      const docData = (state.docs && dataWrapperData(state.docs))?.[argsKey];
      docData && handleDoc(doc, docData as DocumentsOfAttachment);
      return;
    }
    /** @description handle rest of documents */
    const otherDocs = (state.docs && dataWrapperData(state.docs))?.otherDocs[
      documentType
    ];
    otherDocs && handleDoc(doc, otherDocs);
  });

  return data;
};

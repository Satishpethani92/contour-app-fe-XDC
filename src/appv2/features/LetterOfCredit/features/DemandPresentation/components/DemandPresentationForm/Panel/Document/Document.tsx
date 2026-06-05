import React from 'react';
import { AlertProps } from '@contour/ui-templates/components';
import {
  ComponentProps,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import {
  FieldFiles,
  FormContext,
  FormField,
  FormPanel,
  FormPanelContent,
  usePanelContext
} from 'src/appv2/components/Form';
import { FieldFilesProps } from 'src/appv2/components/Form/FieldFiles';
import { fieldsAdded } from 'src/appv2/components/Form/redux';
import { useAppI18nContext } from 'src/appv2/i18n';
import { validateFile } from 'src/appv2/services';
import { fileFormData } from 'src/appv2/utils/file';
import { useAppDispatch } from 'src/store';
import { Document as Doc, DocumentType, Nullable } from 'src/types';
import {
  Document as DocumentFieldName,
  Meta,
  reduceDocumentName,
  replaceDocument,
  getDocumentI18N
} from '../../../../core';
import { usePresentationAttachmentSize } from '../../../../hooks';
import DocumentConditions from './DocumentConditions';
import {
  useTransferModeOptions,
  useDocumentIsNotAvailable,
  useIsTransferredOutsideContour,
  useDisplayPermission,
  usePanelProps,
  useLowestVersion
} from './hooks';
import BackwardsCompatibleTransportDocumentsFields from './BackwardsCompatible/TransportDocumentFields';
import BackwardsCompatibleInvoiceFields from './BackwardsCompatible/InvoiceFields';
import { useSelector } from 'react-redux';
import {
  backwardsCompatInvoicesSelector,
  getDocumentsSelector
} from '../../../../redux';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { AttachmentLimit } from 'src/appv2/features/LetterOfCredit/constants';

type DPFormFormDocumentProps = {
  document: Doc;
  preview?: boolean;
};

const useDocumentName = (document: Doc) =>
  useMemo(() => reduceDocumentName(document), [document]);

const DocumentField = ({
  document,
  name: nameProp,
  ...props
}: ComponentProps<typeof FormField> & { document: string }) => {
  const name = useMemo(
    () => replaceDocument(nameProp, document),
    [document, nameProp]
  );

  if (!name) return null;
  return <FormField name={name} {...props} />;
};

const NotAvailableField = ({
  document,
  preview
}: {
  document: Doc;
  preview?: boolean;
}) => {
  const documentName = useDocumentName(document);
  const { readOnly: readOnlyForm } = useContext(FormContext);
  const { readOnly: readOnlyPanel } = usePanelContext();
  if (preview || readOnlyPanel || readOnlyForm) return null;
  return (
    <FormPanelContent>
      <DocumentField
        document={documentName}
        name={DocumentFieldName.notAvailable}
      />
    </FormPanelContent>
  );
};

const TransferModeFields = ({
  document
}: {
  document: Doc;
  preview?: boolean;
}) => {
  const isNotAvailable = useDocumentIsNotAvailable(document);
  const documentName = useDocumentName(document);
  const options = useTransferModeOptions(document);
  const fieldProps = useMemo(() => ({ options }), [options]);

  if (isNotAvailable) return null;
  return (
    <FormPanelContent>
      <DocumentField
        document={documentName}
        fieldProps={fieldProps}
        name={DocumentFieldName.transferMode}
      />
      {null}
    </FormPanelContent>
  );
};

const TransferDetailsFields = ({
  document,
  preview
}: {
  document: Doc;
  preview?: boolean;
}) => {
  const { readOnly: readOnlyForm } = useContext(FormContext);
  const { readOnly: readOnlyPanel } = usePanelContext();
  const isNotAvailable = useDocumentIsNotAvailable(document);
  const t = useAppI18nContext();
  const name = useDocumentName(document);
  const isTransferredOutsideContour = useIsTransferredOutsideContour(document);
  const [, placeholder] = getDocumentI18N(
    DocumentFieldName.transferModeReferences
  );
  const readOnly = readOnlyPanel ?? readOnlyForm;
  const fieldProps = useMemo(
    () => ({
      help: !readOnly && t(placeholder),
      readOnly: preview
    }),
    [placeholder, preview, readOnly, t]
  );

  if (isNotAvailable || !isTransferredOutsideContour) return null;
  return (
    <FormPanelContent>
      <DocumentField
        document={name}
        name={DocumentFieldName.transferModeReferences}
        fieldProps={fieldProps}
      />
      {null}
    </FormPanelContent>
  );
};

const FileUploadFields = ({ document }: { document: Doc }) => {
  const isNotAvailable = useDocumentIsNotAvailable(document);
  const t = useAppI18nContext();
  const name = useDocumentName(document);
  const fieldName = useMemo(
    () => replaceDocument(DocumentFieldName.upload, name),
    [name]
  );
  const isTransferredOutsideContour = useIsTransferredOutsideContour(document);
  const [fileAlert, setFileAlert] = useState<Nullable<AlertProps>>();
  const [attachmentErrors, setAttachmentErrors] = useState<{
    [fileName: string]: string;
  }>({});
  const attachments = usePresentationAttachmentSize();
  const fileUploadAlert = useMemo(() => {
    const hasExceededDPAttachmentLimit = attachments > AttachmentLimit.decimal;
    const exceededDPAttachmentLimitAlert: Nullable<AlertProps> =
      hasExceededDPAttachmentLimit
        ? {
            type: 'warning',
            message: t('alert', {
              context: 'attachmentsExceedLimit',
              limit: AttachmentLimit.text
            })
          }
        : null;
    return fileAlert || exceededDPAttachmentLimitAlert;
  }, [attachments, fileAlert, t]);
  const fieldFilesProp: Pick<FieldFilesProps, 'inputProps' | 'memory'> =
    useMemo(
      () => ({
        inputProps: {
          accept: '.pdf'
        },
        memory: {
          used: attachments,
          limit: AttachmentLimit.decimal
        },
        name: fieldName,
        required: true
      }),
      [attachments, fieldName]
    );

  if (isNotAvailable || isTransferredOutsideContour) return null;
  return (
    <FormPanelContent>
      <FieldFiles
        {...fieldFilesProp}
        alert={fileUploadAlert}
        errors={attachmentErrors}
        onChange={({ added, removed, duplicated, oversized }) => {
          Promise.all(
            added.map(file => {
              if (file instanceof File)
                return validateFile(fileFormData(file)).then(error => {
                  if (error)
                    return [file, t('error', { context: error.kind })] as [
                      File,
                      string
                    ];
                  return null;
                });
              return null;
            })
          ).then(results => {
            const alerts: AlertProps[] = [];
            duplicated.length &&
              alerts.push({
                type: 'warning',
                message: t('alert', { context: 'attachmentsDuplicated' })
              });
            oversized.length &&
              alerts.push({
                type: 'warning',
                message: t('alert', {
                  context: 'attachmentsExceedLimit',
                  limit: AttachmentLimit.text
                })
              });
            const priorityAlert = alerts.pop();
            setFileAlert(() => priorityAlert);
            setAttachmentErrors(currentErrors => {
              const nextErrors = results.reduce((errors, result) => {
                if (!result) return errors;
                const [file, error] = result;
                return { ...errors, [file.name]: error };
              }, currentErrors);
              removed.forEach(file => {
                delete nextErrors[file.name];
              });
              return nextErrors;
            });
          });
        }}
      />
    </FormPanelContent>
  );
};

export const Document = ({ document, preview }: DPFormFormDocumentProps) => {
  const displayPermission = useDisplayPermission();
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const { readOnly: readOnlyForm } = useContext(FormContext);
  const notAvailable = useDocumentIsNotAvailable(document);
  const panelProps = usePanelProps(document, preview);
  const hide =
    !displayPermission ||
    (notAvailable && (panelProps?.readOnly ?? readOnlyForm));

  const documentName: string = useMemo(
    () => reduceDocumentName(document),
    [document]
  );
  const fields = useMemo(
    () => Object.values(Meta.buildDocument(documentName)),

    [documentName]
  );
  useEffect(() => {
    fields.length && dispatch(fieldsAdded(fields));
  }, [dispatch, fields]);

  const title = useMemo(() => {
    const { documentType } = document;
    let context = null;
    if (documentType.startsWith('TRANSPORT_DOCUMENT')) {
      context = 'TRANSPORT_DOCUMENT';
    } else if (
      (
        [
          DocumentType.CERTIFICATE_OF_ORIGIN,
          DocumentType.INVOICE,
          DocumentType.PACKING_LIST
        ] as string[]
      ).includes(document.documentType)
    ) {
      context = documentType;
    }
    return context ? t('title', { context }) : documentType;
  }, [document, t]);

  if (hide) return null;
  return (
    <FormPanel {...panelProps} title={title}>
      <NotAvailableField document={document} />
      <BackwardsCompatibleInvoiceFields document={document} />
      <BackwardsCompatibleTransportDocumentsFields document={document} />
      <TransferModeFields document={document} />
      <FileUploadFields document={document} />
      <TransferDetailsFields document={document} />
      <DocumentConditions document={document} />
    </FormPanel>
  );
};

export default ({ preview }: { preview?: boolean }) => {
  const version = useLowestVersion();
  const documents = useSelector(getDocumentsSelector);
  const invoices = useSelector(backwardsCompatInvoicesSelector);
  const bwCompatDocuments = useMemo(() => {
    const list = [...documents];
    if (isVersionCompatible(Feature.MulitpleInvoices, version)) {
      const invoiceToReplace = list.findIndex(
        element => element.documentType === DocumentType.INVOICE
      );
      invoiceToReplace >= 0 &&
        invoices.length > 0 &&
        list.splice(invoiceToReplace, 1, ...invoices);
    }
    return list;
  }, [documents, invoices, version]);
  return (
    <>
      {bwCompatDocuments.map((document, i) => (
        <Document key={i} document={document} preview={preview} />
      ))}
    </>
  );
};

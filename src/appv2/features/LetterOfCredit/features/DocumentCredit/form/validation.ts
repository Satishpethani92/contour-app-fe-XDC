import { TFunction } from 'react-i18next';
import { validator } from 'src/appv2/components/Form';
import { isEmpty as isEmptyFn, isMatch } from 'src/appv2/utils/validation';
import { DocumentDetailRequired, DocumentDetails } from './static';
import { getOtherDocumentsValues } from './utils';

export const isEmpty = validator(isEmptyFn, 'validation_required');

export const isDocumentExists = (t: TFunction) => {
  const requiredDocumentsLabels: string[] = DocumentDetailRequired.map(item =>
    t('field', { context: item })
  );

  return validator(
    (value: string, otherValues: string[]) =>
      otherValues.filter(otherValue =>
        isMatch(value.trim().toLowerCase(), otherValue.trim().toLowerCase())
      ).length > 1,
    'validation_documentTypeExists',
    formValue => [
      ...Object.values(getOtherDocumentsValues(formValue)).map(
        document => document.documentType
      ),
      ...requiredDocumentsLabels
    ]
  );
};

export const isWaiverAllowed = validator(
  waiverValue => !!waiverValue,
  'validation_waiverIsNotAllowed'
);

export const isDocumentNotSelected = validator(
  (_, ...docs) => !docs.includes(true),
  'validation_documentNotSelected',
  DocumentDetails.documentsRequiredInvoice,
  DocumentDetails.documentsRequiredTransport,
  DocumentDetails.documentsRequiredCertificate,
  DocumentDetails.documentsRequiredPackingList
);

export const isMultipleAvailableBy = validator(
  (items: []) => items?.length > 1,
  'validation_availableBy'
);

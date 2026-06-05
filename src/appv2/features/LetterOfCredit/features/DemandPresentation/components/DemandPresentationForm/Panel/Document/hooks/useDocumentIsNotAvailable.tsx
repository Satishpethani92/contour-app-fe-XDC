import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Document as Doc } from 'src/types';
import {
  Document as DocumentFieldName,
  reduceDocumentName,
  replaceDocument
} from '../../../../../core';
import { getDPEntitySelector, getFormDataSelector } from '../../../../../redux';

const useDocumentIsNotAvailable = (document: Doc) => {
  const dp = useSelector(getDPEntitySelector);
  const data = useSelector(getFormDataSelector);
  return useMemo(() => {
    const documentName = reduceDocumentName(document);
    const fieldValue = data[
      replaceDocument(DocumentFieldName.notAvailable, documentName)
    ] as boolean | undefined;
    if (dp?.hasDocuments === false) return true;
    return fieldValue ?? false;
  }, [data, document, dp]);
};

export default useDocumentIsNotAvailable;

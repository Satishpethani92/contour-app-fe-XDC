import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Document as Doc, TransferMode } from 'src/types';
import {
  Document as DocumentFieldName,
  reduceDocumentName,
  replaceDocument
} from '../../../../../core';
import { getFormDataSelector } from '../../../../../redux';

const useIsTransferredOutsideContour = (document: Doc) => {
  const data = useSelector(getFormDataSelector);
  return useMemo(() => {
    const documentName = reduceDocumentName(document);
    const fieldValue =
      data[replaceDocument(DocumentFieldName.transferMode, documentName)];
    return fieldValue && fieldValue !== TransferMode.TRANSFER_MODE_CONTOUR;
  }, [data, document]);
};

export default useIsTransferredOutsideContour;

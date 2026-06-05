import React from 'react';
import { FormPanelContent } from 'src/appv2/components/Form';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { Document as Doc, DocumentType } from 'src/types';
import {
  Document as DocumentFieldName,
  reduceDocumentName
} from '../../../../../core';
import {
  useDocumentIsNotAvailable,
  useIsTransferredOutsideContour,
  useLowestVersion
} from '../hooks';
import DocumentField from '../DocumentField';

const BackwardsCompatibleTransportDocumentsFields = ({
  document
}: {
  document: Doc;
  preview?: boolean;
}) => {
  const isNotAvailable = useDocumentIsNotAvailable(document);
  const isOutsideContour = useIsTransferredOutsideContour(document);
  const documentName = reduceDocumentName(document);
  const lowestPresentationVersion = useLowestVersion();
  const shouldShowOptionalFields =
    !!lowestPresentationVersion &&
    isVersionCompatible(
      Feature.AdditionalTransportDocumentFields,
      lowestPresentationVersion
    );

  if (
    isNotAvailable ||
    isOutsideContour ||
    !shouldShowOptionalFields ||
    document.documentType !== DocumentType.TRANSPORT_DOCUMENT_OTHER
  )
    return null;
  return (
    <>
      <FormPanelContent>
        <DocumentField
          document={documentName}
          name={DocumentFieldName.transportDocumentId}
        />
        <DocumentField
          document={documentName}
          name={DocumentFieldName.dateOfShipment}
        />
      </FormPanelContent>
      <FormPanelContent>
        <DocumentField
          document={documentName}
          name={DocumentFieldName.transportDocumentPortOfLoading}
        />
        <DocumentField
          document={documentName}
          name={DocumentFieldName.transportDocumentPortOfDischarge}
        />
      </FormPanelContent>
    </>
  );
};

export default BackwardsCompatibleTransportDocumentsFields;

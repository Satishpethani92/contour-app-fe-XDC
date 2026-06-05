import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { GridColumn, GridRow } from '../../../../../components/Grid';
import { DOCUMENT_TYPE } from '../../../../../constant/DocumentType';

const RequiredDocumentsView = ({
  documentsRequired,
  otherDocumentsRequired
}) => {
  const { t } = useTranslation();
  const requiredDocumentsMap = new Map(
    documentsRequired.map(doc => [doc.documentType, doc])
  );

  return (
    <>
      <StyledGridRow>
        <HeaderGridColumn lg={4}>
          {t('common.label.documentsRequired')}
        </HeaderGridColumn>
        <HeaderGridColumn lg={8}>
          {t('common.label.suffix', {
            value: t('common.label.documentConditions'),
            suffix: t('common.label.optional')
          })}
        </HeaderGridColumn>
      </StyledGridRow>
      {visibleRequiredDocumentList
        .filter(key => requiredDocumentsMap.has(key))
        .map(key => (
          <DocumentRow key={key} document={requiredDocumentsMap.get(key)} />
        ))}
      {Array.isArray(otherDocumentsRequired) &&
        otherDocumentsRequired.map(doc => (
          <DocumentRow key={doc.documentType} document={doc} />
        ))}
    </>
  );
};

const visibleRequiredDocumentList = [
  DOCUMENT_TYPE.INVOICE,
  DOCUMENT_TYPE.TRANSPORT_DOCUMENT,
  DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN,
  DOCUMENT_TYPE.PACKING_LIST
];

const getDocumentType = (documentType, transportDocumentType, subtype) => {
  if (
    transportDocumentType ||
    visibleRequiredDocumentList.includes(documentType)
  ) {
    const docType = transportDocumentType || documentType;
    switch (docType) {
      case DOCUMENT_TYPE.INVOICE:
        return 'common.label.invoice';
      case DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO:
        return 'common.label.boleroTransportDocument';
      case DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS:
        return 'common.label.essDocsTransportDocument';
      case DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER:
        return 'common.label.transportDocSubtype';
      case DOCUMENT_TYPE.CERTIFICATE_OF_ORIGIN:
        return 'common.label.certificateOfOrigin';
      case DOCUMENT_TYPE.PACKING_LIST:
        return 'common.label.packingList';
    }
  } else {
    return documentType;
  }
};

const DocumentRow = ({
  document: { documentType, transportDocumentType, subtype, description } = {}
}) => {
  const { t } = useTranslation();
  const type = getDocumentType(documentType, transportDocumentType, subtype);

  return (
    <StyledGridRow>
      <GridColumn lg={4}>{t(type, { subtype })}</GridColumn>
      <GridColumn lg={8}>{description}</GridColumn>
    </StyledGridRow>
  );
};

const StyledGridRow = styled(GridRow)`
  border-bottom: solid 1px #e6e5e5;
  font-size: 14px;
  line-height: 1.43;
`;

const HeaderGridColumn = styled(GridColumn)`
  padding-bottom: 4px;
  font-size: 12px;
  line-height: 1.33;
  color: #858585;
`;

export default RequiredDocumentsView;

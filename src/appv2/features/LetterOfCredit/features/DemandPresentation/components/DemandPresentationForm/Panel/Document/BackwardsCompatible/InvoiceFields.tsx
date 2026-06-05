import React from 'react';
import { useMemo } from 'react';
import { FormPanelContent } from 'src/appv2/components/Form';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { Document as Doc, DocumentType } from 'src/types';
import {
  Document as DocumentFieldName,
  reduceDocumentName
} from '../../../../../core';
import { useDocumentIsNotAvailable, useLowestVersion } from '../hooks';
import DocumentField from '../DocumentField';
import { useLOCCurrency, useLOCGoods } from '../../../../../hooks';
import { useSelector } from 'react-redux';
import { getDPInfoSelector } from '../../../../../redux';

const BackwardsCompatibleInvoiceFields = ({
  document
}: {
  document: Doc;
  preview?: boolean;
}) => {
  const {
    myRoles: { beneficiary }
  } = useSelector(getDPInfoSelector);
  const isNotAvailable = useDocumentIsNotAvailable(document);
  const documentName = reduceDocumentName(document);
  const lowestPresentationVersion = useLowestVersion();
  const shouldShowOptionalFields =
    !!lowestPresentationVersion &&
    isVersionCompatible(
      Feature.AdditionalInvoiceDocumentFields,
      lowestPresentationVersion
    );
  const currency = useLOCCurrency();
  const commonFieldProps = useMemo(
    () =>
      beneficiary
        ? undefined
        : {
            readOnly: true
          },
    [beneficiary]
  );
  const amountFieldProps = useMemo(
    () => ({
      ...commonFieldProps,
      ...(currency
        ? {
            code: currency
          }
        : undefined)
    }),
    [commonFieldProps, currency]
  );
  const goods = useLOCGoods();
  const goodsFieldProps = useMemo(
    () => ({
      ...commonFieldProps,
      ...(goods
        ? {
            defaultValue: goods
          }
        : undefined)
    }),
    [commonFieldProps, goods]
  );

  if (
    isNotAvailable ||
    !shouldShowOptionalFields ||
    document.documentType !== DocumentType.INVOICE
  )
    return null;
  return (
    <>
      <FormPanelContent>
        <DocumentField
          document={documentName}
          name={DocumentFieldName.invoiceNumber}
          fieldProps={commonFieldProps}
        />
        <DocumentField
          document={documentName}
          name={DocumentFieldName.invoiceDate}
          fieldProps={commonFieldProps}
        />
      </FormPanelContent>
      <FormPanelContent>
        <DocumentField
          document={documentName}
          name={DocumentFieldName.invoiceGoods}
          fieldProps={goodsFieldProps}
        />
      </FormPanelContent>
      <FormPanelContent>
        <DocumentField
          document={documentName}
          name={DocumentFieldName.invoiceAmount}
          fieldProps={amountFieldProps}
        />
        <DocumentField
          document={documentName}
          name={DocumentFieldName.invoiceWeight}
          fieldProps={commonFieldProps}
        />
      </FormPanelContent>
    </>
  );
};

export default BackwardsCompatibleInvoiceFields;

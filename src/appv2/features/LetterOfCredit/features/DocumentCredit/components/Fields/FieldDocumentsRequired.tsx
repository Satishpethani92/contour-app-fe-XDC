import React from 'react';
import {
  ComponentProps,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { OneTable } from '@contour/ui-templates';
import { Box, Button, Text } from '@contour/ui-templates/components';
import { Delete, Add } from '@contour/ui-templates/icons';
import {
  FormField,
  FormFieldMetadata,
  FormPanelContent,
  Option
} from 'src/appv2/components/Form';
import { arrayDifferences, arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import { DocumentType, FlowAmendment } from 'src/types';
import {
  Meta,
  DocumentDetails,
  DocumentRequired,
  getOtherDocumentsValues
} from '../../form';
import {
  useFormFlow,
  useFormOptions,
  useFormReadOnly,
  useFormStatus,
  useFormValidation,
  useFormValue
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { useSelector } from 'react-redux';
import { formVersionSelector } from '../../redux';

type DocumentsTableData = {
  key?: string;
  doctype: string;
  condition: string;
  subtype?: string;
  subtypeOptions?: Option[];
  subtypeOther?: string;
  removed?: boolean;
};

type DocumentsKey = {
  key: string;
  removed: boolean;
};

const MAX_DOCUMENTS = 20;

const FieldDocumentsRequired = () => {
  const t = useAppI18nContext();
  const { contextReadOnly, fieldReadOnly } = useFormReadOnly();
  const {
    formValueDefault,
    formValue,
    formTracked,
    addFormField,
    removeFormField,
    setFormValue
  } = useFormValue();
  const { isEditMode } = useFormStatus();
  const { documentsValidation, otherDocumentsValidation, emptyValidation } =
    useFormValidation();
  const { flow } = useFormFlow();
  const transportDocumentOptions = useFormOptions(['transportDocumentOptions']);
  const otherDocumentsKeys = useRef<DocumentsKey[]>([]);
  const formVersion = useSelector(formVersionSelector);

  const documentOptionsWithTradeGo = useMemo(
    () =>
      transportDocumentOptions.options.map(item => {
        if (
          item.label === DocumentType.TRANSPORT_DOCUMENT_TRADELENS &&
          isVersionCompatible(Feature.DPTransferModeTradeGo, formVersion)
        ) {
          return {
            label: DocumentType.TRANSPORT_DOCUMENT_TRADEGO,
            value: DocumentType.TRANSPORT_DOCUMENT_TRADEGO
          };
        }
        return item;
      }),
    [transportDocumentOptions.options, formVersion]
  );

  const [documents, setDocuments] = useState<DocumentsTableData[]>([
    {
      doctype: DocumentDetails.documentsRequiredInvoice,
      condition: DocumentDetails.documentsRequiredInvoiceDesc
    },
    {
      doctype: DocumentDetails.documentsRequiredTransport,
      condition: DocumentDetails.documentsRequiredTransportDesc,
      subtype: DocumentDetails.documentsRequiredTransportSub,
      subtypeOptions: documentOptionsWithTradeGo,
      subtypeOther: DocumentDetails.documentsRequiredTransportSubOther
    },
    {
      doctype: DocumentDetails.documentsRequiredCertificate,
      condition: DocumentDetails.documentsRequiredCertificateDesc
    },
    {
      doctype: DocumentDetails.documentsRequiredPackingList,
      condition: DocumentDetails.documentsRequiredPackingListDesc
    }
  ]);

  useEffect(() => {
    setDocuments(documentsValue =>
      documentsValue.map(doc =>
        doc.doctype === DocumentDetails.documentsRequiredTransport
          ? { ...doc, subtypeOptions: documentOptionsWithTradeGo }
          : doc
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentOptionsWithTradeGo.length]);

  const addDocument = useCallback(
    (keys: string[], removed: boolean) => {
      const otherDocumentsFields = Meta.otherDocumentsFields(keys);
      addFormField(
        Object.values(otherDocumentsFields).reduce<FormFieldMetadata[]>(
          (accu, doc) => [...accu, ...Object.values(doc)],
          []
        ),
        undefined,
        !removed
      );

      setDocuments(documentsValue => {
        const uniqueDocuments = documentsValue.filter(
          doc => !(doc.key && keys.includes(doc.key))
        );
        return [
          ...uniqueDocuments,
          ...keys.map(key => {
            const doc = otherDocumentsFields[key];
            return {
              key,
              doctype: doc[DocumentRequired.documentType].name,
              condition: doc[DocumentRequired.description].name,
              removed
            };
          })
        ];
      });
      otherDocumentsKeys.current = arrayMergeAndUniqueBy(
        otherDocumentsKeys.current,
        keys.map(key => ({ key, removed })),
        'key'
      );
    },
    [addFormField]
  );

  const removeDocument = useCallback(
    (keys: string[]) => {
      const fields = documents.filter(doc => doc.key && keys.includes(doc.key));
      if (fields.length) {
        removeFormField(
          fields.reduce(
            (accu, { doctype, condition }) => [...accu, doctype, condition],
            [] as string[]
          )
        );
      }
      setDocuments(documentsValue =>
        documentsValue.filter(doc => !doc.key || !keys.includes(doc.key))
      );
      otherDocumentsKeys.current = otherDocumentsKeys.current.filter(
        ({ key }) => !keys.includes(key)
      );
    },
    [documents, removeFormField]
  );

  const handleChangeCheckBox = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      { condition }: DocumentsTableData
    ) => {
      const checked = e.target.checked;
      const isCheckBox = e.target.type === 'checkbox';
      if (!checked && isCheckBox) {
        setFormValue({ [condition]: null });
      }
    },
    [setFormValue]
  );

  const getKeys = useCallback(
    (isRemoved?: boolean) =>
      otherDocumentsKeys.current
        .filter(({ removed }) =>
          isRemoved === undefined ? true : isRemoved ? removed : !removed
        )
        .map(({ key }) => key),
    [otherDocumentsKeys]
  );

  useEffect(() => {
    const keys = Object.keys(getOtherDocumentsValues(formValue) || {});

    const [oldKeys, newKeys] = arrayDifferences(getKeys(false) ?? [], keys);
    oldKeys.length && removeDocument(oldKeys);
    newKeys.length && addDocument(newKeys, false);
  }, [addDocument, removeDocument, formValue, getKeys]);

  useEffect(() => {
    if (formTracked) {
      const currentKeys = getKeys();
      const defaultKeys = formValueDefault
        ? Object.keys(getOtherDocumentsValues(formValueDefault) || {})
        : [];
      const [removedKeys] = arrayDifferences(defaultKeys, currentKeys);
      removedKeys.length && addDocument(removedKeys, true);
    } else {
      const removedKeys = getKeys(true);
      removedKeys?.length && removeDocument(removedKeys);
    }
  }, [addDocument, formTracked, formValueDefault, getKeys, removeDocument]);

  const isAddDocumentsButtonDisabled = useMemo(() => {
    const currentNonRemovedDocuments = documents.filter(
      ({ removed }) => !removed
    );
    return currentNonRemovedDocuments.length >= MAX_DOCUMENTS;
  }, [documents]);
  return (
    <FormPanelContent>
      <OneTable
        margin={{ bottom: 'large' }}
        data={documents}
        columns={[
          {
            label: t('tableHeader', { context: 'documentsRequired' }),
            cellProps: {
              border: 'horizontal',
              pad: { vertical: 'small' },
              size: '25%'
            },
            format: item => {
              const {
                key,
                doctype,
                subtype,
                subtypeOptions,
                subtypeOther,
                removed
              } = item;
              const defaultShowNested =
                !!formValue[doctype] ||
                (formTracked && !!formValueDefault?.[doctype]);
              const subTypeFieldProps: ComponentProps<
                typeof FormField
              >['fieldProps'] = {
                ...(!formValue[doctype]
                  ? { required: false }
                  : { required: undefined, validation: emptyValidation }),
                options: subtypeOptions,
                onChange: (value: string) => {
                  const isSelectedValueNotOtherDoc =
                    value !== DocumentType.OTHER;
                  if (isSelectedValueNotOtherDoc) {
                    setFormValue({
                      [DocumentDetails.documentsRequiredTransportSubOther]: ''
                    });
                  }
                }
              };
              const subTypeOtherFieldProps: ComponentProps<
                typeof FormField
              >['fieldProps'] =
                formValue[doctype] && formValue[subtype] === DocumentType.OTHER
                  ? { required: undefined, validation: emptyValidation }
                  : { required: false };
              const showOtherField =
                (formValue[subtype] === DocumentType.OTHER ||
                  (formTracked &&
                    !isEditMode &&
                    flow !== FlowAmendment.CREATE_AMENDMENT &&
                    formValueDefault?.[subtype] === DocumentType.OTHER)) &&
                subtypeOther;
              return (
                <Box direction="row" gap="xsmall" align="baseline">
                  {key && !removed && !contextReadOnly && (
                    <Button
                      plain
                      hoverIndicator
                      icon={<Delete />}
                      onClick={() => {
                        removeDocument([key]);
                      }}
                    />
                  )}
                  <FormField
                    margin="none"
                    name={doctype}
                    defaultShowNested={defaultShowNested}
                    nestedContainerProps={{
                      margin: { top: 'small', left: 'large' }
                    }}
                    onChange={e => handleChangeCheckBox(e, item)}
                    fieldProps={{
                      required: removed ? false : undefined,
                      hidden: removed ? true : undefined,
                      readOnly: removed ? true : undefined,
                      validation: key
                        ? !removed
                          ? otherDocumentsValidation
                          : undefined
                        : documentsValidation
                    }}
                  >
                    {subtype && (
                      <FormField
                        margin="none"
                        name={subtype}
                        fieldProps={subTypeFieldProps}
                      />
                    )}
                    {showOtherField && (
                      <FormField
                        margin={{ top: 'small' }}
                        name={subtypeOther}
                        fieldProps={subTypeOtherFieldProps}
                      />
                    )}
                  </FormField>
                </Box>
              );
            },
            footer: !contextReadOnly ? (
              <Button
                plain
                hoverIndicator
                disabled={isAddDocumentsButtonDisabled}
                onClick={() => {
                  addDocument([Date.now().toString()], false);
                }}
              >
                <Add />
                <Text weight="bold" color="brand" margin={{ left: 'xsmall' }}>
                  {t('button:addDocument')}
                </Text>
              </Button>
            ) : undefined
          },
          {
            label: t('tableHeader', { context: 'documentConditions' }),
            cellProps: {
              border: 'horizontal',
              pad: { vertical: 'small', start: 'small' }
            },
            format: ({ key, doctype, condition, removed }) => (
              <FormField
                margin="none"
                name={condition}
                fieldProps={{
                  readOnly:
                    !key || removed
                      ? fieldReadOnly(condition, !formValue[doctype])
                      : undefined,
                  hidden: removed ? true : undefined
                }}
              />
            )
          }
        ]}
      />
    </FormPanelContent>
  );
};

export default FieldDocumentsRequired;

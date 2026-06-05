import { get } from 'lodash';
import React from 'react';
import { useTranslation } from 'react-i18next';
import TextareaAutosize from 'react-textarea-autosize';
import { DOCUMENT_TYPE } from '../../../constant/DocumentType';

import {
  AddDocumentButton,
  HeaderGridColumn,
  HeaderTypeColumn,
  OtherDocumentRow,
  RemovedDocumentRow,
  RemoveDocumentButton,
  StyledCheckBox,
  StyledGridColumn,
  StyledGridRow,
  StyledRemovedIcon,
  Type
} from './components';
import DocumentRow from './DocumentRow';
import TransportTypeInput from './TransportTypeInput';
import {
  buildDocumentsRequiredMap,
  documentTypeToI18nKeyMap,
  visibleRequiredDocumentList
} from './utils';

const RequiredDocumentsInput = ({
  documentsRequired,
  onDocumentsRequiredChange,
  otherDocumentsRequired,
  onOtherDocumentsRequiredChange,
  disabled,
  amendments = {},
  renderFieldHintIcon,
  renderFieldHintContent,
  validationErrors,
  contractVersion
}) => {
  const { t } = useTranslation();

  const documentsRequiredMap = buildDocumentsRequiredMap(documentsRequired);
  const handleDocumentRequiredToggle = type => e => {
    if (e.target.checked) {
      if (type === DOCUMENT_TYPE.TRANSPORT_DOCUMENT) {
        documentsRequiredMap.set(type, {
          documentType: type,
          transportDocumentType: null,
          subtype: null,
          description: null
        });
      } else {
        documentsRequiredMap.set(type, {
          documentType: type,
          description: null
        });
      }
    } else {
      documentsRequiredMap.delete(type);
    }

    onDocumentsRequiredChange([...documentsRequiredMap.values()]);
  };

  const handleDocumentRequiredChange = type => updatedDoc => {
    documentsRequiredMap.set(type, updatedDoc);
    onDocumentsRequiredChange([...documentsRequiredMap.values()]);
  };

  const removeOtherDocumentRequired = index => () => {
    onOtherDocumentsRequiredChange([
      ...otherDocumentsRequired.slice(0, index),
      ...otherDocumentsRequired.slice(index + 1)
    ]);
  };

  const createNewOtherDocuments = () => {
    onOtherDocumentsRequiredChange([
      ...otherDocumentsRequired,
      {
        documentType: null,
        description: null
      }
    ]);
  };

  const handleOtherDocumentRequiredChange = index => updatedDoc => {
    onOtherDocumentsRequiredChange(
      otherDocumentsRequired.map((it, idx) => {
        if (idx === index) {
          return updatedDoc;
        } else {
          return it;
        }
      })
    );
  };

  /**
   * documentsRequired or otherDocumentsRequired
   * @param category: documentsRequired or otherDocumentsRequired
   * @param type
   */
  const getAmendments = (category, type) => field =>
    amendments[`${category}.${type}.${field}`];

  const removedOtherDocuments = Object.keys(amendments)
    .filter(key => key.match(/otherDocumentsRequired\..+\.documentType/))
    .map(key => amendments[key])
    .filter(it => !!it.remove)
    .map(it => ({
      documentType: it.remove,
      description: get(amendments, [
        `otherDocumentsRequired.${it.remove}.description`,
        'remove'
      ])
    }));

  const duplicatedOtherDocuments =
    Array.isArray(otherDocumentsRequired) &&
    findDuplicates(otherDocumentsRequired.map(it => it.documentType));
  const hasOtherDocumentsError = (validationErrors || new Map()).has(
    'otherDocumentsRequired'
  );
  const hasTransportDocumentsError = (validationErrors || new Map()).has(
    'documentsRequired'
  );

  return (
    <>
      <StyledGridRow>
        <HeaderTypeColumn lg={4} data-label="documentsRequired">
          {t('common.label.documentsRequired')}
        </HeaderTypeColumn>
        <HeaderGridColumn lg={8}>
          {t('common.label.suffix', {
            value: t('common.label.documentConditions'),
            suffix: t('common.label.optional')
          })}
        </HeaderGridColumn>
      </StyledGridRow>
      {visibleRequiredDocumentList.map(type => (
        <DocumentRow
          key={type}
          document={documentsRequiredMap.get(type)}
          defaultType={type}
          onDocumentChange={handleDocumentRequiredChange(type)}
          selected={documentsRequiredMap.has(type)}
          disabled={disabled}
          typeComponent={(
            doc,
            disabled,
            hasChanged,
            onTypeChange,
            handleTransportDocumentTypeChange,
            onSubTypeChange
          ) => (
            <div className="is-flex-1">
              <Type>{t(documentTypeToI18nKeyMap[type])}</Type>
              {type === DOCUMENT_TYPE.TRANSPORT_DOCUMENT &&
                documentsRequiredMap.has(type) && (
                  <TransportTypeInput
                    document={doc}
                    disabled={disabled}
                    hasChanged={hasChanged}
                    onTransportDocumentTypeChange={
                      handleTransportDocumentTypeChange
                    }
                    onSubTypeChange={onSubTypeChange}
                    contractVersion={contractVersion}
                  />
                )}
            </div>
          )}
          actionComponent={
            <StyledCheckBox
              data-testid={`DocumentRow_${type}_checkbox`}
              type="checkbox"
              checked={documentsRequiredMap.has(type)}
              onChange={handleDocumentRequiredToggle(type)}
              disabled={disabled}
            />
          }
          getAmendments={getAmendments(
            'documentsRequired',
            get(documentsRequiredMap.get(type), 'documentType', type)
          )}
          renderFieldHintIcon={renderFieldHintIcon(
            `documentsRequired.${get(
              documentsRequiredMap.get(type),
              'documentType',
              type
            )}`
          )}
          renderFieldHintContent={renderFieldHintContent(
            `documentsRequired.${get(
              documentsRequiredMap.get(type),
              'documentType',
              type
            )}`
          )}
          hasError={
            type === DOCUMENT_TYPE.TRANSPORT_DOCUMENT &&
            hasTransportDocumentsError
          }
        />
      ))}
      {Array.isArray(otherDocumentsRequired) &&
        otherDocumentsRequired.map((doc, index) => (
          <OtherDocumentRow
            key={index}
            document={doc}
            defaultType={`otherDocumentsRequired_${index}`}
            onDocumentChange={handleOtherDocumentRequiredChange(index)}
            disabled={disabled}
            typeComponent={(doc, disabled, hasChanged, onTypeChange) => (
              <>
                <TextareaAutosize
                  data-testid={`DocumentRow_otherDocumentsRequired_${index}_input`}
                  className={`is-fullwidth lc-form-input no-print ${
                    hasChanged.documentType ? 'is-changed' : ''
                  }`}
                  value={doc.documentType || ''}
                  onChange={e => onTypeChange(e.target.value)}
                  disabled={disabled}
                  placeholder={t(
                    'components.LcForm.RequiredDocumentsInput.placeholder.otherDocumentType'
                  )}
                />
                <div className="is-print-visible is-print-lc-form-input">
                  {doc.documentType || ''}
                </div>
              </>
            )}
            actionComponent={
              <RemoveDocumentButton
                data-testid={`DocumentRow_otherDocumentsRequired_${index}_RemoveDocumentButton`}
                disabled={disabled}
                onRemove={removeOtherDocumentRequired(index)}
              />
            }
            getAmendments={getAmendments(
              'otherDocumentsRequired',
              get(doc, 'documentType', '')
            )}
            renderFieldHintIcon={renderFieldHintIcon(
              `otherDocumentsRequired.${get(doc, 'documentType', '')}`
            )}
            renderFieldHintContent={renderFieldHintContent(
              `otherDocumentsRequired.${get(doc, 'documentType', '')}`
            )}
            hasError={
              hasOtherDocumentsError &&
              (duplicatedOtherDocuments.includes(doc.documentType) ||
                !doc.documentType)
            }
          />
        ))}
      {removedOtherDocuments.map((doc, index) => (
        <RemovedDocumentRow
          key={index}
          document={doc}
          defaultType={`removedOtherDocuments_${index}`}
          disabled
          typeComponent={doc => <Type>{doc.documentType}</Type>}
          actionComponent={<StyledRemovedIcon src="/assets/svgs/minus.svg" />}
          getAmendments={getAmendments(
            'otherDocumentsRequired',
            get(doc, 'documentType', '')
          )}
          renderFieldHintIcon={renderFieldHintIcon(
            `otherDocumentsRequired.${get(doc, 'documentType', '')}`
          )}
          renderFieldHintContent={renderFieldHintContent(
            `otherDocumentsRequired.${get(doc, 'documentType', '')}`
          )}
        />
      ))}
      {!disabled && (
        <StyledGridRow>
          <StyledGridColumn lg={12}>
            <AddDocumentButton
              data-testid={'RequiredDocumentsInput_AddDocumentButton'}
              onClick={createNewOtherDocuments}
            >
              {t('common.button.addOtherDocument')}
            </AddDocumentButton>
          </StyledGridColumn>
        </StyledGridRow>
      )}
    </>
  );
};

const findDuplicates = arr => {
  const sortedArray = [...arr].sort();
  let result = [];
  for (let i = 0; i < sortedArray.length - 1; i++) {
    if (sortedArray[i + 1] === sortedArray[i]) {
      result.push(sortedArray[i]);
    }
  }
  return result;
};

export default RequiredDocumentsInput;

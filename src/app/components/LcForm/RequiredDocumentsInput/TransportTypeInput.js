import React from 'react';
import { useTranslation } from 'react-i18next';
import TextareaAutosize from 'react-textarea-autosize';
import {
  DOCUMENT_TYPE,
  transportTypeToI18nKeyMap
} from '../../../constant/DocumentType';
import Select from '../../Common/Select';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';

// Dev note: Prior to 7.0, ESSDOCS transport document was stored as seperate ENUM (TRANSPORT_DOCUMENT_ESSDOCS) in the backend
// 7.0 onwards, All Transport document types in the UI will be stored as subtypes in BE
// Eg: Subtype: TRANSPORT_DOCUMENT_BOLERO under Type TRANSPORT_DOCUMENT_OTHER

const TransportTypeInput = ({
  document,
  disabled,
  hasChanged,
  onTransportDocumentTypeChange,
  onSubTypeChange,
  contractVersion
}) => {
  const { t } = useTranslation();

  const options = [
    DOCUMENT_TYPE.TRANSPORT_DOCUMENT_BOLERO,
    DOCUMENT_TYPE.TRANSPORT_DOCUMENT_CARGOX,
    DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS,
    DOCUMENT_TYPE.TRANSPORT_DOCUMENT_TRADELENS,
    DOCUMENT_TYPE.TRANSPORT_DOCUMENT_WAVEBL
  ];

  const isTransportDocumentSubTypeSupported = isVersionCompatible(
    Feature.TransportDocSubTypes,
    contractVersion
  );

  // To Provide only `other` option if the chosen parties are in lower version
  const optionsWithOtherType =
    !isTransportDocumentSubTypeSupported && !disabled
      ? [DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER]
      : [...options, DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER];

  const optionsI18nMap = optionsWithOtherType.map(type => ({
    value: type,
    label: t(transportTypeToI18nKeyMap[type])
  }));

  const onChangeDocumentType = documentType => {
    const subType =
      documentType === DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER
        ? null
        : documentType;
    onTransportDocumentTypeChange(
      DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER,
      subType
    );
  };
  const isOtherDocumentType =
    document.transportDocumentType === DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER &&
    !options.includes(document.subtype);

  return (
    <>
      <div data-testid="TransportTypeInput_transportDocumentType_Select">
        <Select
          className={`lc-form-input is-fullwidth has-margin-top-small ${
            hasChanged.transportDocumentType ? 'is-changed' : ''
          }`}
          options={optionsI18nMap}
          value={
            optionsWithOtherType.includes(document.subtype)
              ? document.subtype
              : document.transportDocumentType
          }
          onChange={onChangeDocumentType}
          isClearable={false}
          disabled={disabled}
        />
      </div>
      {isOtherDocumentType && (
        <TextareaAutosize
          data-testid="TransportTypeInput_subtype_input"
          className={`lc-form-input is-fullwidth has-margin-top-small ${
            hasChanged.subtype ? 'is-changed' : ''
          }`}
          value={document.subtype || ''}
          onChange={e => onSubTypeChange(e.target.value)}
          disabled={disabled}
        />
      )}
    </>
  );
};

export default TransportTypeInput;

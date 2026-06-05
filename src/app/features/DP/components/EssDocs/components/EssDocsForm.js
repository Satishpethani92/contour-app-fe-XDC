import React, { createContext } from 'react';
import styled from 'styled-components';

import GridFieldSet from '../../../../../components/Form/common/GridFieldSet';
import TextArea from '../../../../../components/Form/common/TextArea';
import { createComponentRegistryWith } from '../../../../../components/Form/componentRegistry';
import Form from '../../../../../components/Form/Form';
import { essDocsFormMetaData } from '../essDocsFormMetaData';

import ESetSelect from './ESetSelect';
import EssDocsDocumentList from './EssDocsDocumentList';
import EssDocsStatus from './EssDocsStatus';
import EssDocsSurrenderButton from './EssDocsSurrenderButton';
import EssDocsSurrenderInstructionsInput from './EssDocsSurrenderInstructionsInput';
import EssDocsTransferTypeInput from './EssDocsTransferTypeInput';
import EssDocsTransferTypeView from './EssDocsTransferTypeView';

export const EssDocsFormContext = createContext({
  eSetList: []
});

const EssDocsForm = props => {
  const {
    currentStatus,
    role,
    eSetList,
    forwardParties = [],
    formData,
    previousFormData = formData,
    onChange,
    disabled,
    highlightDiff = false,
    updateFormStatus,
    isPreview,
    errors
  } = props;

  return (
    <EssDocsFormContext.Provider
      value={{ eSetList, forwardParties, updateFormStatus }}
    >
      <StyledForm
        isPreview={isPreview}
        metaData={essDocsFormMetaData}
        currentStatus={currentStatus}
        role={role}
        formData={formData}
        previousFormData={previousFormData}
        onChange={onChange}
        fieldRegistry={fieldRegistry}
        disabled={disabled}
        highlightDiff={highlightDiff}
        errors={errors}
      />
    </EssDocsFormContext.Provider>
  );
};

const StyledTextArea = styled(TextArea)`
  width: 100%;
`;

const StyledForm = styled(Form)`
  margin: ${props => props.isPreview && '-12px -16px'};
`;

const fieldRegistry = createComponentRegistryWith({
  GridFieldSet,
  ESetSelect,
  EssDocsStatus,
  EssDocsSurrenderButton,
  EssDocsDocumentList,
  EssDocsTransferTypeInput,
  EssDocsTransferTypeView,
  TextArea: StyledTextArea,
  EssDocsSurrenderInstructionsInput
});

export default EssDocsForm;

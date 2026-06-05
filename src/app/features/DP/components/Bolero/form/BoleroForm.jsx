import React, { createContext } from 'react';

import BaseSelect from '../../../../../components/Form/common/BaseSelect';
import FileReview from '../../../../../components/Form/common/FileReview';
import Input from '../../../../../components/Form/common/Input';
import SimpleFieldSet from '../../../../../components/Form/common/SimpleFieldSet';
import TextArea from '../../../../../components/Form/common/TextArea';
import { createComponentRegistryWith } from '../../../../../components/Form/componentRegistry';
import Form from '../../../../../components/Form/Form';
import { boleroFormMetaData } from '../config/boleroFormMetaData';

import BoleroManagementLink from './BoleroManagementLink';
import BoleroNextTransferType from './BoleroNextTransferType';
import BoleroSelect from './BoleroSelect';
import BoleroTransferType from './BoleroTransferType';

export const BoleroFormContext = createContext({
  boleroList: []
});

const BoleroForm = props => {
  const {
    currentStatus,
    role,
    boleroList,
    parties = new Map(),
    formData,
    previousFormData = formData,
    onChange,
    disabled,
    highlightDiff = false,
    errors,
    saveDraft = () => {},
    discardDraft = () => {}
  } = props;

  return (
    <BoleroFormContext.Provider
      value={{ boleroList, parties, saveDraft, discardDraft }}
    >
      <Form
        metaData={boleroFormMetaData}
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
    </BoleroFormContext.Provider>
  );
};

const fieldRegistry = createComponentRegistryWith({
  SimpleFieldSet,
  Input,
  BaseSelect,
  TextArea,
  FileReview,
  BoleroSelect,
  BoleroTransferType,
  BoleroNextTransferType,
  BoleroManagementLink
});

export default BoleroForm;

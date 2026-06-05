import { get } from 'lodash';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { updateForm } from '../../../../components/Form/redux/formSlice';
import LcForm from '../../../../components/LcForm';
import FieldChangeHint from '../../../../components/LcForm/FieldChangeHint';
import { LcPipe } from '../../../../pipes';
import { jsonToDCAmendmentErrorMap } from '../../../../utils/dcAmendment/DcAmendmentValidation';
import {
  dcAmendmentAndOrDraftSelector,
  dcAmendmentFormStatusSelector,
  locDataOfDCAmendmentSelector
} from '../redux/selector';

const AmendmentForm = ({ header, headerParams, contractVersion }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const {
    current: currentFormData,
    formErrors: { errorMap = [] } = {},
    draftFlow
  } = useSelector(state => state.form);
  const formStatus = useSelector(dcAmendmentFormStatusSelector);
  const dcAmendment = useSelector(dcAmendmentAndOrDraftSelector);
  const locDataOfDCAmendment = useSelector(locDataOfDCAmendmentSelector);
  const validationErrors = useMemo(
    () => jsonToDCAmendmentErrorMap(errorMap),
    [errorMap]
  );

  const originalFormData = useMemo(() => {
    return dcAmendment
      ? LcPipe.toForm(get(dcAmendment, '_data.originalProps'))
      : {};
  }, [dcAmendment]);

  const onFormInputChange = formInput => dispatch(updateForm(formInput));
  const changeFiles = files =>
    dispatch(
      updateForm({
        ...currentFormData,
        attachments: files
      })
    );
  const onError = e => console.error(e);

  return (
    dcAmendment && (
      <LcForm
        form={formStatus}
        formHeader={t(header, headerParams)}
        content={currentFormData}
        origin={originalFormData}
        originalData={locDataOfDCAmendment}
        contractVersion={contractVersion}
        validationErrors={validationErrors}
        onFormInputChange={onFormInputChange}
        onError={onError}
        draftActionFlow={draftFlow}
        currentFiles={currentFormData.attachments}
        previousFiles={originalFormData.attachments}
        onFileChange={changeFiles}
        renderFieldHintContent={(fieldName, toggleFieldHint, diffObjList) => (
          <FieldChangeHint
            fieldName={fieldName}
            toggleFieldHint={toggleFieldHint}
            diffObjList={diffObjList}
          />
        )}
      />
    )
  );
};

export default AmendmentForm;

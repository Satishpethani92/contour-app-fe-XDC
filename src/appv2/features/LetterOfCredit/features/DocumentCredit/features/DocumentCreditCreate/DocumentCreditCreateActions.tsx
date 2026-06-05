import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { ActionViewPreview } from '../../components/Actions';
import { useFormFlow, useFormUser } from '../../hooks';
import { UseFormAction } from '../../hooks/useFormAction';
import {
  ActionSendToBeneficiary,
  ActionSubmitToIssuingBank,
  ActionSaveAsTemplate
} from './components/Actions';

type DocumentCreditActionsProps = {
  onSubmit: UseFormAction['formSubmit'];
};

const DocumentCreditCreateActions = ({
  onSubmit
}: DocumentCreditActionsProps) => {
  const { formFlowConfig } = useFormFlow();
  const { userHasCreateAction } = useFormUser();
  const [bnoIsUnreachable] = useBNOCacheAlert();

  if (bnoIsUnreachable) {
    return null;
  }

  return userHasCreateAction ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.ViewPreview && <ActionViewPreview />}
      {formFlowConfig.actions.SaveAsTemplate && <ActionSaveAsTemplate />}
      {formFlowConfig.actions.SendToBeneficiary && (
        <ActionSendToBeneficiary onSubmit={onSubmit} />
      )}
      {formFlowConfig.actions.SubmitToIssuingBank && (
        <ActionSubmitToIssuingBank onSubmit={onSubmit} />
      )}
    </Box>
  ) : null;
};

export default DocumentCreditCreateActions;

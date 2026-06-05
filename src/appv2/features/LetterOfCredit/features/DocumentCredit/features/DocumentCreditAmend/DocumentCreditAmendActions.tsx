import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import {
  ActionTrackChanges,
  ActionViewPreview
} from '../../components/Actions';
import { useFormFlow, useFormUser } from '../../hooks';
import { UseFormAction } from '../../hooks/useFormAction';
import {
  ActionSendToBeneficiary,
  ActionSubmitToIssuingBank,
  ActionResetChanges,
  ActionSendToApplicant
} from './components/Actions';
import { isCancelledSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';

type DocumentCreditAmendActionsProps = {
  onSubmit: UseFormAction['formSubmit'];
};

const DocumentCreditAmendActions = ({
  onSubmit
}: DocumentCreditAmendActionsProps) => {
  const { formFlowConfig } = useFormFlow();
  const { userHasCreateAction, userFormParty } = useFormUser();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const isCancelled = useSelector(isCancelledSelector);

  if (bnoIsUnreachable) {
    return null;
  }

  // TODO VTX-7863/VTX-7901 the proper way to hide action button is by modifying formFlow in transform.ts, or maybe rewrite the framework
  return userHasCreateAction ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.TrackChanges && <ActionTrackChanges />}
      {!isCancelled && formFlowConfig.actions.ViewPreview && (
        <ActionViewPreview />
      )}
      {!isCancelled && formFlowConfig.actions.ResetChanges && (
        <ActionResetChanges />
      )}
      {!isCancelled &&
        userFormParty.applicant &&
        formFlowConfig.actions.SendToBeneficiary && (
          <ActionSendToBeneficiary onSubmit={onSubmit} />
        )}
      {!isCancelled &&
        userFormParty.applicant &&
        formFlowConfig.actions.SubmitToIssuingBank && (
          <ActionSubmitToIssuingBank onSubmit={onSubmit} />
        )}
      {!isCancelled &&
        userFormParty.beneficiary &&
        formFlowConfig.actions.SendToApplicant && (
          <ActionSendToApplicant onSubmit={onSubmit} />
        )}
    </Box>
  ) : null;
};

export default DocumentCreditAmendActions;

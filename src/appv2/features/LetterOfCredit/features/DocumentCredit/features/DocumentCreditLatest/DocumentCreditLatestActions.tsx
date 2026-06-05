import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useFormFlow, useFormUser } from '../../hooks';
import {
  ActionInternalApprove,
  ActionInternalReject,
  ActionInternalDiscard
} from '../../components/Actions';
import {
  ActionCancellation,
  ActionCreateAmendment,
  ActionCreatePresentation,
  ActionRequestApprove,
  ActionRequestConfirmation,
  ActionRequestReject
} from './components/Actions';
import { isCancelledSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';

const DocumentCreditLatestActions = () => {
  const { formFlowConfig } = useFormFlow();
  const { userHasRespondAction, userHasCreateAction, userFormParty } =
    useFormUser();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const isCancelled = useSelector(isCancelledSelector);

  if (bnoIsUnreachable) {
    return null;
  }

  // TODO VTX-7863/VTX-7901 the proper way to hide action button is by modifying formFlow in transform.ts, or maybe rewrite the framework
  return !isCancelled && userHasRespondAction ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.InternalReject && <ActionInternalReject />}
      {formFlowConfig.actions.InternalApprove && <ActionInternalApprove />}
      {formFlowConfig.actions.InternalDiscard && <ActionInternalDiscard />}
      {formFlowConfig.actions.RequestReject && <ActionRequestReject />}
      {formFlowConfig.actions.RequestApprove && <ActionRequestApprove />}
    </Box>
  ) : !isCancelled && userHasCreateAction && userFormParty.beneficiary ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.RequestConfirmation && (
        <ActionRequestConfirmation />
      )}
      {formFlowConfig.actions.CreateAmendment && <ActionCreateAmendment />}
      {formFlowConfig.actions.CreatePresentation && (
        <ActionCreatePresentation />
      )}
    </Box>
  ) : !isCancelled && userHasCreateAction && userFormParty.applicant ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.CreateAmendment && <ActionCreateAmendment />}
    </Box>
  ) : userHasCreateAction && userFormParty.issuingBank ? (
    <Box direction="row" gap="small">
      {formFlowConfig.actions.Cancellation && <ActionCancellation />}
    </Box>
  ) : null;
};

export default DocumentCreditLatestActions;

import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useFormFlow, useFormUser } from '../../hooks';
import { UseFormAction } from '../../hooks/useFormAction';
import {
  ActionInternalApprove,
  ActionInternalReject,
  ActionInternalDiscard,
  ActionInternalEdit,
  ActionViewPreview,
  ActionTrackChanges
} from '../../components/Actions';
import {
  ActionAmendmentAdvise,
  ActionAmendmentAdviseConfirmation,
  ActionAmendmentDraftDiscard,
  ActionAmendmentDraftEdit,
  ActionAmendmentDraftEndorse,
  ActionAmendmentDraftReturn,
  ActionAmendmentIssue,
  ActionAmendmentReject,
  ActionAmendmentReturn,
  ActionConclusionAccept,
  ActionConclusionReject,
  ActionFlowActions,
  ActionSendToBeneficiary,
  ActionSubmitToIssuingBank
} from './components/Actions';
import { isCancelledSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';
import { isStateTerminatedSelector } from '../../redux';

type DocumentCreditAmendViewActionsProps = {
  onSubmit: UseFormAction['formSubmit'];
};

const DocumentCreditAmendViewActions = ({
  onSubmit
}: DocumentCreditAmendViewActionsProps) => {
  const { formFlowConfig } = useFormFlow();
  const { userHasRespondAction } = useFormUser();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const { userFormParty } = useFormUser();
  const trackChangeEligibleParties = formFlowConfig.trackChangeEligibleParties;
  const isCancelled = useSelector(isCancelledSelector);
  const isTerminated = useSelector(isStateTerminatedSelector);

  const showTrackChange =
    (trackChangeEligibleParties &&
      trackChangeEligibleParties.filter(role => userFormParty[role]).length >
        0 &&
      formFlowConfig.actions.TrackChanges) ??
    formFlowConfig.actions.TrackChanges;
  if (bnoIsUnreachable) {
    return null;
  }
  // TODO VTX-7863/VTX-7901 the proper way to hide action button is by modifying formFlow in transform.ts, or maybe rewrite the framework
  return (
    <Box direction="row" gap="small">
      {showTrackChange && <ActionTrackChanges />}
      {!isTerminated && !isCancelled && userHasRespondAction && (
        <Box direction="row" gap="small">
          {formFlowConfig.actions.ViewPreview && <ActionViewPreview />}
          {formFlowConfig.actions.InternalReject && <ActionInternalReject />}
          {formFlowConfig.actions.InternalApprove && <ActionInternalApprove />}
          {formFlowConfig.actions.InternalDiscard && <ActionInternalDiscard />}
          {formFlowConfig.actions.InternalEdit && (
            <ActionInternalEdit onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentDraftDiscard && (
            <ActionAmendmentDraftDiscard />
          )}
          {formFlowConfig.actions.AmendmentDraftReturn && (
            <ActionAmendmentDraftReturn onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentDraftEdit && (
            <ActionAmendmentDraftEdit onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentDraftEndorse && (
            <ActionAmendmentDraftEndorse />
          )}
          {formFlowConfig.actions.AmendmentReturn && (
            <ActionAmendmentReturn onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentReject && <ActionAmendmentReject />}
          {formFlowConfig.actions.FlowActions && <ActionFlowActions />}
          {formFlowConfig.actions.SendToBeneficiary && (
            <ActionSendToBeneficiary onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.SubmitToIssuingBank && (
            <ActionSubmitToIssuingBank onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentIssue && (
            <ActionAmendmentIssue onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentAdvise && (
            <ActionAmendmentAdvise onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.AmendmentAdviseConfirmation && (
            <ActionAmendmentAdviseConfirmation />
          )}
          {formFlowConfig.actions.ConclusionReject && (
            <ActionConclusionReject />
          )}
          {formFlowConfig.actions.ConclusionAccept && (
            <ActionConclusionAccept />
          )}
        </Box>
      )}
    </Box>
  );
};

export default DocumentCreditAmendViewActions;

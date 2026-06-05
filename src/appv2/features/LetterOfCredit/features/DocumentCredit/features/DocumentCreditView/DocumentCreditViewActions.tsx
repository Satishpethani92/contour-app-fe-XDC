import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useFormFlow, useFormUser } from '../../hooks';
import { UseFormAction } from '../../hooks/useFormAction';
import {
  ActionViewPreview,
  ActionInternalApprove,
  ActionInternalReject,
  ActionInternalDiscard,
  ActionInternalEdit,
  ActionTrackChanges
} from '../../components/Actions';
import {
  ActionApplicationDraftEndorse,
  ActionApplicationDraftReturn,
  ActionApplicationDraftEdit,
  ActionApplicationReturn,
  ActionApplicationIssue,
  ActionFlowActions,
  ActionApplicationDiscard,
  ActionReSendToBeneficiary,
  ActionReSubmitToIssuingBank,
  ActionApplicationReject,
  ActionApplicationAdvise
} from './components/Actions';
import { useSelector } from 'react-redux';
import { isApplyDCIssuedOffSelector } from '../../redux';
import { useLocActionable } from 'src/appv2/features/LetterOfCredit/hooks';
import { isCancelledSelector } from 'src/appv2/features/LetterOfCredit/redux';

type DocumentCreditActionsProps = {
  onSubmit: UseFormAction['formSubmit'];
};

const DocumentCreditViewActions = ({
  onSubmit
}: DocumentCreditActionsProps) => {
  const { formFlowConfig } = useFormFlow();
  const { userHasRespondAction } = useFormUser();
  const [bnoIsUnreachable] = useBNOCacheAlert();
  const { userFormParty } = useFormUser();
  const isApplyDCIssuedOff = useSelector(isApplyDCIssuedOffSelector);
  const trackChangeEligibleParties = formFlowConfig.trackChangeEligibleParties;
  const showTrackChange =
    (trackChangeEligibleParties &&
      trackChangeEligibleParties.filter(role => userFormParty[role]).length >
        0 &&
      formFlowConfig.actions.TrackChanges) ??
    formFlowConfig.actions.TrackChanges;
  const { locAppTerminated } = useLocActionable();

  // TODO VTX-7863/VTX-7901 the proper way to hide action button is by modifying formFlow in transform.ts, or maybe rewrite the framework
  const isCancelled = useSelector(isCancelledSelector);

  if (bnoIsUnreachable || isApplyDCIssuedOff) {
    return null;
  }

  return (
    <Box direction="row" gap="small">
      {showTrackChange && <ActionTrackChanges />}
      {!isCancelled && !locAppTerminated && userHasRespondAction && (
        <Box direction="row" gap="small">
          {formFlowConfig.actions.ViewPreview && <ActionViewPreview />}
          {formFlowConfig.actions.InternalReject && <ActionInternalReject />}
          {formFlowConfig.actions.InternalApprove && <ActionInternalApprove />}
          {formFlowConfig.actions.InternalDiscard && <ActionInternalDiscard />}
          {formFlowConfig.actions.InternalEdit && (
            <ActionInternalEdit onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ApplicationDraftReturn && (
            <ActionApplicationDraftReturn onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ApplicationDraftEdit && (
            <ActionApplicationDraftEdit onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ApplicationDraftEndorse && (
            <ActionApplicationDraftEndorse />
          )}
          {formFlowConfig.actions.ApplicationDiscard && (
            <ActionApplicationDiscard />
          )}
          {formFlowConfig.actions.ApplicationReject && (
            <ActionApplicationReject />
          )}
          {formFlowConfig.actions.ApplicationReturn && (
            <ActionApplicationReturn onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.FlowActions && <ActionFlowActions />}
          {formFlowConfig.actions.ApplicationIssue && (
            <ActionApplicationIssue onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ReSendToBeneficiary && (
            <ActionReSendToBeneficiary onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ReSubmitToIssuingBank && (
            <ActionReSubmitToIssuingBank onSubmit={onSubmit} />
          )}
          {formFlowConfig.actions.ApplicationAdvise && (
            <ActionApplicationAdvise onSubmit={onSubmit} />
          )}
        </Box>
      )}
    </Box>
  );
};

export default DocumentCreditViewActions;

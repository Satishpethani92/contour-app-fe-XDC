import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import {
  draft,
  draftActionFlow,
  draftNextAction
} from 'src/appv2/utils/api/draft';
import {
  BusinessAccess,
  FlowPresentation,
  PresentationStatus
} from 'src/types';
import { getDPEntitySelector, getDPInfoSelector } from '../../../redux';
import SetPaymentDueDate from '../Action/SetPaymentDueDate';
import ReleaseDocuments from '../Action/ReleaseDocuments';
import DiscardDraft from '../Action/DiscardDraft';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { presentationStateStatus } from 'src/appv2/utils/api/presentationState';
import { locEntitySelector } from 'src/appv2/features/LetterOfCredit/redux';

const MakerSetPaymentReleaseCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const dpStatus = presentationStateStatus(dp);
  const hasDraft = !!draft(dp);
  if (!maker || hasDraft) return null;
  return (
    <Box align="center" direction="row" gap="small">
      {dpStatus === PresentationStatus.IssuingBankAccepted && (
        <SetPaymentDueDate />
      )}
      <ReleaseDocuments />
    </Box>
  );
};

const MakerSetPaymentReturnedCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const dpStatus = presentationStateStatus(dp);
  const {
    actions: { updateDraft }
  } = useDraftActions(dp);
  const hasAction = !!updateDraft;
  const hasSetPaymentDueDateDraft =
    draftActionFlow(dp) === FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE;

  if (
    !maker ||
    !hasSetPaymentDueDateDraft ||
    !hasAction ||
    dpStatus !== PresentationStatus.IssuingBankAccepted
  )
    return null;
  return (
    <Box align="center" direction="row" gap="small">
      <DiscardDraft i18nContext="withdrawInternalApproval:SetPaymentDueDate" />
      <SetPaymentDueDate />
    </Box>
  );
};

const MakerReleaseOrSetPaymentAndReleaseReturnedCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const entity = useSelector(locEntitySelector);
  const dpDraftFlow = draftActionFlow(dp);
  const dpState = presentationStateStatus(dp);
  const {
    actions: { deleteDraft, updateDraft }
  } = useDraftActions(dp);
  const hasAction =
    draftNextAction(entity, dp) === BusinessAccess.CREATE &&
    (!!deleteDraft || !!updateDraft);
  const hasRelevantDraft =
    !!dpDraftFlow &&
    (
      [
        FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC,
        FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS
      ] as string[]
    ).includes(dpDraftFlow);
  const hasRelevantState =
    !!dpState &&
    (
      [
        PresentationStatus.IssuingBankAccepted,
        PresentationStatus.IssuingBankSetDueDate
      ] as string[]
    ).includes(dpState);
  const discardI18nContext = `withdrawInternalApproval:${
    dpDraftFlow ===
    FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC
      ? 'SetPaymentDueDateAndReleaseDocuments'
      : 'ReleaseDocuments'
  }`;

  if (!maker || !hasRelevantDraft || !hasAction || !hasRelevantState)
    return null;
  return (
    <Box align="center" direction="row" gap="small">
      <DiscardDraft i18nContext={discardI18nContext} />
      <ReleaseDocuments />
    </Box>
  );
};

export default () => {
  const { flowState } = useSelector(getDPInfoSelector) || {};

  if (!flowState.accepted) return null;
  return (
    <>
      <MakerSetPaymentReleaseCTA />
      <MakerSetPaymentReturnedCTA />
      <MakerReleaseOrSetPaymentAndReleaseReturnedCTA />
    </>
  );
};

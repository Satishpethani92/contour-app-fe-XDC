import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import {
  draft,
  draftActionFlow,
  draftNextAction
} from 'src/appv2/utils/api/draft';
import { BusinessAccess, FlowPresentation } from 'src/types';
import {
  DemandPresentationBankAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getPartyChainInfoSelector,
  userActionSelector
} from '../../../redux';
import AcceptPresentation from '../Action/AcceptPresentation';
import ReturnPresentation from '../Action/ReturnPresentation';
import ViewAPreview from '../Action/ViewAPreview';
import DiscardDraft from '../Action/DiscardDraft';
import { useMemo } from 'react';
import { useAppI18nContext } from '../../../i18n';
import { locEntitySelector } from 'src/appv2/features/LetterOfCredit/redux';

const MakerReturnPresentationCTA = ({
  onReturn
}: {
  onReturn?: () => void;
}) => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const userAction = useSelector(userActionSelector);

  if (
    !maker ||
    userAction?.action !== DemandPresentationBankAction.returnPresentation
  ) {
    return null;
  }
  return (
    <Box align="center" direction="row" gap="small">
      <ViewAPreview />
      <ReturnPresentation primary onClick={onReturn} />
    </Box>
  );
};

const MakerAcceptOrReturnCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const dpHasDraft = !!draft(dp);
  const userAction = useSelector(userActionSelector);

  if (!maker || dpHasDraft || userAction) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <ReturnPresentation />
      <AcceptPresentation />
    </Box>
  );
};

const MakerReturnedInternallyCTA = () => {
  const t = useAppI18nContext();
  const { returnParty } = useSelector(getPartyChainInfoSelector) || {};
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const entity = useSelector(locEntitySelector);
  const {
    actions: { updateDraft, deleteDraft }
  } = useDraftActions(dp);
  const hasAction =
    draftNextAction(entity, dp) === BusinessAccess.CREATE ||
    !!updateDraft ||
    !!deleteDraft;
  const dpDraftFlow = draftActionFlow(dp);
  const userAction = useSelector(userActionSelector);
  const i18nContext =
    dpDraftFlow === FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION
      ? 'withdrawInternalApproval:AcceptPresentation'
      : 'withdrawInternalApproval';
  const i18nTextParams = useMemo(
    () =>
      dpDraftFlow === FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION
        ? undefined
        : {
            action: t('modalAction', { context: 'returnPresentation' }),
            party: returnParty?.displayName
          },
    [dpDraftFlow, returnParty, t]
  );
  if (!maker || !hasAction || !dpDraftFlow || !!userAction) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <DiscardDraft i18nContext={i18nContext} textParams={i18nTextParams} />
      {dpDraftFlow === FlowPresentation.BANK_RETURN ? (
        <ReturnPresentation primary />
      ) : (
        <AcceptPresentation />
      )}
    </Box>
  );
};

export default ({ onReturn }: { onReturn?: () => void }) => {
  const { flowState } = useSelector(getDPInfoSelector) || {};

  if (!flowState.underReview) return null;
  return (
    <>
      <MakerAcceptOrReturnCTA />
      <MakerReturnedInternallyCTA />
      <MakerReturnPresentationCTA onReturn={onReturn} />
    </>
  );
};

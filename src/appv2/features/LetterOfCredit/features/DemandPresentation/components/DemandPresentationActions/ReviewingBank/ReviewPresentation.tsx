import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import {
  draft,
  draftActionArgs,
  draftActionFlow
} from 'src/appv2/utils/api/draft';
import { useAppDispatch } from 'src/store';
import {
  DemandPresentationDraftForwardArgs,
  FlowPresentation
} from 'src/types';
import { useAppI18nContext } from '../../../i18n';
import {
  DemandPresentationBankAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getPartyChainInfoSelector,
  setRecipient,
  setUserAction,
  userActionSelector
} from '../../../redux';
import ForwardPresentation from '../Action/ForwardPresentation';
import ReturnPresentation from '../Action/ReturnPresentation';
import ViewAPreview from '../Action/ViewAPreview';
import DiscardDraft from '../Action/DiscardDraft';
import UpdateDraft from '../Action/UpdateDraft';

type CTAProps = {
  onForward?: () => void;
  onReturn?: () => void;
};

const MakerReturnForwardCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const hasDraft = !!draft(dp);
  const userAction = useSelector(userActionSelector);

  if (!maker || hasDraft || userAction) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <ReturnPresentation />
      <ForwardPresentation />
    </Box>
  );
};

const MakerReturnForwardDraftCTA = ({ onForward, onReturn }: CTAProps) => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const userAction = useSelector(userActionSelector);

  if (!maker || !userAction) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <ViewAPreview />
      {userAction.action ===
        DemandPresentationBankAction.returnPresentation && (
        <ReturnPresentation onClick={onReturn} primary />
      )}
      {userAction.action ===
        DemandPresentationBankAction.forwardPresentation && (
        <ForwardPresentation onClick={onForward} />
      )}
    </Box>
  );
};

const useDiscardDraftTextParam = () => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const { nextParty, returnParty } =
    useSelector(getPartyChainInfoSelector) || {};
  const draftFlow = draftActionFlow(dp);
  const isReturnFlow = draftFlow === FlowPresentation.BANK_RETURN;
  return useMemo(
    () => ({
      party: isReturnFlow ? returnParty?.displayName : nextParty?.displayName,
      action: t('modalAction', {
        context: isReturnFlow ? 'returnPresentation' : 'forwardPresentation'
      })
    }),
    [isReturnFlow, nextParty, returnParty, t]
  );
};

const useUpdateDraftUIAction = () => {
  const [dispatch] = useAppDispatch();
  const dp = useSelector(getDPEntitySelector);
  return useCallback(() => {
    const dpDraftArgs = draftActionArgs(
      dp
    ) as any as DemandPresentationDraftForwardArgs;
    const dpDraftFlow = draftActionFlow(dp);
    dispatch(setRecipient(dpDraftArgs?.presentTo));
    dispatch(
      setUserAction({
        action:
          dpDraftFlow === FlowPresentation.BANK_RETURN
            ? DemandPresentationBankAction.returnPresentation
            : DemandPresentationBankAction.forwardPresentation
      })
    );
  }, [dispatch, dp]);
};

const useUpdateDraftI18nContext = () => {
  const dp = useSelector(getDPEntitySelector);
  return useMemo(
    () =>
      draftActionFlow(dp) === FlowPresentation.BANK_RETURN
        ? 'editReturnPresentation'
        : 'editForwardPresentation',
    [dp]
  );
};

const MakerDiscardUpdateCTA = () => {
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const { hasAction } = useDraftActions(dp);
  const userAction = useSelector(userActionSelector);
  const discardTextParams = useDiscardDraftTextParam();
  const handleUpdateDraft = useUpdateDraftUIAction();
  const updateDraftI18n = useUpdateDraftI18nContext();

  if (!maker || !hasAction || userAction) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <DiscardDraft
        i18nContext="withdrawInternalApproval"
        textParams={discardTextParams}
      />
      <UpdateDraft
        i18nContext={updateDraftI18n}
        onUpdateDraft={handleUpdateDraft}
      />
    </Box>
  );
};

export default (props: CTAProps) => {
  const { flowState } = useSelector(getDPInfoSelector) || {};

  if (!flowState.underReview) return null;
  return (
    <>
      <MakerReturnForwardCTA />
      <MakerReturnForwardDraftCTA {...props} />
      <MakerDiscardUpdateCTA />
    </>
  );
};

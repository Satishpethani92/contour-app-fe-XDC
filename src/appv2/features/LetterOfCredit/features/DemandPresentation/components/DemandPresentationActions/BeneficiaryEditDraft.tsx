import React from 'react';
import { Box, Button } from '@contour/ui-templates/components';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { useAppDispatch } from 'src/store';
import {
  DemandPresentationBeneficiaryAction,
  getDPEntitySelector,
  getDPInfoSelector,
  getFormDataSelector,
  setRecipient,
  setUserAction,
  userActionSelector
} from '../../redux';
import { useAppI18nContext } from '../../i18n';
import { useActionPromiseHandler } from '../../hooks';
import { PresentationDetails as PresentationDetailsField } from '../../core';
import DemandPresentationConfirmationModal from '../../components/DemandPresentationConfirmationModal';
import ViewAPreview from './Action/ViewAPreview';
import PresentToBank from './Action/PresentToBank';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { draft } from 'src/appv2/utils/api/draft';

const DiscardDraftAction = () => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const {
    actions: { deleteDraft }
  } = useDraftActions(dp);

  const context = 'discardDraft';
  const handlePromise = useActionPromiseHandler(context, t);
  const handleDiscardDraft = useCallback(() => {
    deleteDraft && handlePromise(deleteDraft());
  }, [deleteDraft, handlePromise]);

  return (
    <DemandPresentationConfirmationModal
      actionContext={context}
      confirmColor="errorRed"
      onClick={handleDiscardDraft}
    />
  );
};

const UpdateDraftAction = () => {
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const data = useSelector(getFormDataSelector);
  const updateDraftHandler = useCallback(() => {
    dispatch(
      setRecipient(
        data[PresentationDetailsField.presentThrough] ||
          data[PresentationDetailsField.nominatedBank]
      )
    );
    dispatch(
      setUserAction({
        action: DemandPresentationBeneficiaryAction.editPresentation
      })
    );
  }, [data, dispatch]);

  return (
    <Button
      primary
      label={t('action', { context: 'updateDraft' })}
      onClick={updateDraftHandler}
    />
  );
};

export default ({ onPresent }: { onPresent: () => void }) => {
  const dp = useSelector(getDPEntitySelector);
  const {
    flowState: { returnedToBeneficiary },
    myRoles
  } = useSelector(getDPInfoSelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const userAction = useSelector(userActionSelector);
  const {
    actions: { deleteDraft, updateDraft }
  } = useDraftActions(dp);
  const hasDraftActions = !!deleteDraft || !!updateDraft;
  const isBeneficiaryMaker = myRoles.beneficiary && maker;
  const isEditable = hasDraftActions || (!draft(dp) && returnedToBeneficiary);
  const isCurrentlyEditing =
    !!userAction &&
    userAction.action === DemandPresentationBeneficiaryAction.editPresentation;

  if (!isBeneficiaryMaker) return null;
  if (!isEditable) return null;
  return isCurrentlyEditing ? (
    <Box align="center" direction="row" gap="small">
      <ViewAPreview />
      <PresentToBank onClick={onPresent} />
    </Box>
  ) : (
    <Box align="center" direction="row" gap="small">
      {!returnedToBeneficiary && <DiscardDraftAction />}
      <UpdateDraftAction />
    </Box>
  );
};

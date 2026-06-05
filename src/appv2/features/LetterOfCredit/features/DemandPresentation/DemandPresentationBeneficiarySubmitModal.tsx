import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { useAppDispatch } from 'src/store';
import { useRecipientName, useReturnToOverview } from './hooks';
import { useAppI18nContext } from './i18n';
import {
  hideConfirmationModal,
  confirmationModalSelector,
  submitCreatePresentationDraft,
  getDPInfoSelector
} from './redux';
import DemandPresentationConfirmationModal from './components/DemandPresentationConfirmationModal';

const BeneficiarySubmitModal = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const recipient = useRecipientName();
  const textParams = useMemo(
    () => ({ recipient, action: t('modalAction', { context: 'presentThis' }) }),
    [recipient, t]
  );
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const showModal = useSelector(confirmationModalSelector);
  const { approver, checker } = useSelector(userBusinessActionSelector) || {};
  const isMCA = approver && checker;
  const context = isMCA ? 'presentToBank' : 'sendForInternalApproval';

  const [returnToOverview] = useReturnToOverview();
  const handleClose = useCallback(() => {
    dispatch(hideConfirmationModal());
  }, [dispatch]);
  const handleConfirm = useCallback(() => {
    handleClose();
    dispatch(
      submitCreatePresentationDraft({
        onSuccess() {
          toast.success({
            title: t('toastTitle', {
              context,
              recipient
            })
          });
          returnToOverview();
        },
        onError() {
          toast.error({
            title: t('toastTitle', {
              context: `${context}Failed`,
              recipient
            })
          });
        }
      })
    );
  }, [context, dispatch, handleClose, recipient, returnToOverview, t]);

  if (!showModal) return null;
  if (!myRoles.beneficiary) return null;
  return (
    <DemandPresentationConfirmationModal
      actionContext={context}
      defaultOpen
      disabled={pending}
      hideTrigger
      onClick={handleConfirm}
      onClose={handleClose}
      textParams={textParams}
    />
  );
};

export default BeneficiarySubmitModal;

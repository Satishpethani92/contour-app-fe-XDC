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
  forwardPresentationThunk,
  returnPresentationThunk,
  getDPInfoSelector,
  userActionSelector,
  DemandPresentationBankAction
} from './redux';
import DemandPresentationConfirmationModal from './components/DemandPresentationConfirmationModal';

const ReviewingBankSubmitModal = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const recipient = useRecipientName();
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const userAction = useSelector(userActionSelector);
  const textParams = useMemo(
    () => ({
      recipient,
      action: t('modalAction', {
        context:
          userAction?.action === DemandPresentationBankAction.returnPresentation
            ? 'returnPresentation'
            : 'forwardPresentation'
      })
    }),
    [recipient, t, userAction]
  );
  const showModal = useSelector(confirmationModalSelector);
  const { approver, checker } = useSelector(userBusinessActionSelector) || {};
  const isMCA = approver && checker;
  const context = isMCA
    ? userAction?.action === DemandPresentationBankAction.returnPresentation
      ? 'returnPresentation'
      : 'forwardPresentation'
    : 'sendForInternalApproval';

  const [returnToOverview] = useReturnToOverview();
  const handleClose = useCallback(() => {
    dispatch(hideConfirmationModal());
  }, [dispatch]);
  const handleConfirm = useCallback(() => {
    handleClose();
    switch (userAction?.action) {
      case DemandPresentationBankAction.returnPresentation: {
        dispatch(
          returnPresentationThunk({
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
        break;
      }
      case DemandPresentationBankAction.forwardPresentation: {
        dispatch(
          forwardPresentationThunk({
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
              /** @todo */
            }
          })
        );
        break;
      }
      default:
        break;
    }
  }, [
    context,
    dispatch,
    handleClose,
    recipient,
    returnToOverview,
    t,
    userAction
  ]);

  if (!showModal || !userAction) return null;
  if (
    !(
      myRoles.nominatedBank ||
      myRoles.presentingBank ||
      myRoles.confirmingBank ||
      myRoles.issuingBank
    )
  )
    return null;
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

export default ReviewingBankSubmitModal;

import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { presentationStateStatus } from 'src/appv2/utils/api/presentationState';
import { useAppDispatch } from 'src/store';
import { PresentationStatus } from 'src/types';
import { useReturnToOverview } from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import {
  getDPEntitySelector,
  getDPParticipantDetailsSelector,
  releaseDocumentsThunk,
  setDueDateAndReleaseDocumentsThunk
} from '../../../redux';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';
import { usePaymentDueDateField } from './SetPaymentDueDate';

const InternalApprovalActionByStatus: Record<string, string> = {
  [PresentationStatus.IssuingBankAccepted]:
    'sendForInternalApproval:SetPaymentDueDateAndReleaseDocuments',
  [PresentationStatus.IssuingBankSetDueDate]:
    'sendForInternalApproval:ReleaseDocuments'
};
const ApprovalActionByStatus: Record<string, string> = {
  [PresentationStatus.IssuingBankAccepted]:
    'setPaymentDueDateAndReleaseDocuments',
  [PresentationStatus.IssuingBankSetDueDate]: 'releaseDocuments'
};

const ReleaseDocuments = () => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const { checker, approver } = useSelector(userBusinessActionSelector) || {};
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  const dpStatus = presentationStateStatus(dp);
  const allowEditDueDate = useMemo(
    () =>
      !!dpStatus &&
      ([PresentationStatus.IssuingBankAccepted] as string[]).includes(dpStatus),
    [dpStatus]
  );
  const i18nContext = useMemo(() => {
    const defaultContext = 'sendForInternalApproval:ReleaseDocuments';
    if (dpStatus)
      return checker && approver
        ? ApprovalActionByStatus[dpStatus]
        : InternalApprovalActionByStatus[dpStatus];
    return defaultContext;
  }, [approver, checker, dpStatus]);
  const textParams = useMemo(
    () => ({
      recipient: applicant
    }),
    [applicant]
  );
  const [back] = useReturnToOverview();
  const [dueDateField, maturityDate, validateDueDate] =
    usePaymentDueDateField();
  const handleSetDueDate = useCallback(
    (preventClose?: () => void) => {
      let toastTitleContext = 'sendForInternalApproval';
      if (checker && approver) {
        toastTitleContext =
          dpStatus === PresentationStatus.IssuingBankAccepted
            ? 'setPaymentDueDateAndReleaseDocuments'
            : 'releaseDocuments';
      }
      const callbacks = {
        onSuccess() {
          toast.success({
            title: t('toastTitle', { context: toastTitleContext })
          });
          back();
        },
        onError() {
          toast.error({
            title: t('toastTitle', { context: `${toastTitleContext}Failed` })
          });
        }
      };
      switch (dpStatus) {
        case PresentationStatus.IssuingBankSetDueDate:
          dispatch(
            releaseDocumentsThunk({
              ...callbacks
            })
          );
          break;
        case PresentationStatus.IssuingBankAccepted:
          validateDueDate()
            ? dispatch(
                setDueDateAndReleaseDocumentsThunk({
                  ...callbacks,
                  maturityDate
                })
              )
            : preventClose?.();
          break;
        default:
          break;
      }
    },
    [
      approver,
      back,
      checker,
      dispatch,
      dpStatus,
      maturityDate,
      t,
      validateDueDate
    ]
  );

  return (
    <DemandPresentationConfirmationModal
      actionContext={i18nContext}
      titleContext="releaseDocuments"
      onClick={handleSetDueDate}
      primaryAction
      textParams={textParams}
      triggerProps={{
        label: t('action', {
          context: 'releaseDocuments'
        })
      }}
    >
      {allowEditDueDate && dueDateField}
    </DemandPresentationConfirmationModal>
  );
};

export default ReleaseDocuments;

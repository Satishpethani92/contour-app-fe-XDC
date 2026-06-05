import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import {
  acceptPresentationThunk,
  getDPParticipantDetailsSelector
} from '../../../redux';
import { useAppI18nContext } from '../../../i18n';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';
import { useReturnToOverview } from '../../../hooks';
import { userBusinessActionSelector } from 'src/appv2/modules/user';

export default () => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const { checker, approver } = useSelector(userBusinessActionSelector) || {};
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};
  const actionContext = useMemo(() => {
    if (checker && approver) return 'acceptPresentation';
    return 'sendForInternalApproval:AcceptPresentation';
  }, [approver, checker]);
  const textParams = useMemo(
    () => ({
      recipient: applicant
    }),
    [applicant]
  );
  const modalTriggerProps = useMemo(
    () => ({
      label: t('action', { context: 'acceptPresentation' })
    }),
    [t]
  );
  const [back] = useReturnToOverview();
  const handleClick = useCallback(() => {
    dispatch(
      acceptPresentationThunk({
        onSuccess() {
          toast.success({ title: t('toastTitle', { context: actionContext }) });
          back();
        },
        onError() {
          toast.error({
            title: t('toastTitle', { context: `${actionContext}Failed` })
          });
        }
      })
    );
  }, [actionContext, back, dispatch, t]);
  return (
    <DemandPresentationConfirmationModal
      actionContext={actionContext}
      onClick={handleClick}
      primaryAction
      textParams={textParams}
      triggerProps={modalTriggerProps}
      titleContext="acceptPresentation"
    />
  );
};

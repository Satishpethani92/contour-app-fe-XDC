import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { deletePresentationWip } from 'src/appv2/services';
import {
  useReturnToOverview,
  useWipPresentationAppLinId
} from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';

const DeleteWipPresentation = () => {
  const t = useAppI18nContext();
  const [back] = useReturnToOverview();
  const wipPresentationApplinId = useWipPresentationAppLinId();

  if (!wipPresentationApplinId) return null;

  return (
    <DemandPresentationConfirmationModal
      actionContext="deleteWipDraft"
      confirmColor="errorRed"
      onClick={() => {
        deletePresentationWip(wipPresentationApplinId)
          .then(() => {
            toast.success({
              title: t('toastTitle', { context: 'deleteWipDraft' })
            });
            back();
          })
          .catch(() => {
            toast.error({
              title: t('toastTitle', { context: `deleteWipDraftFailed` })
            });
          });
      }}
    />
  );
};

export default DeleteWipPresentation;

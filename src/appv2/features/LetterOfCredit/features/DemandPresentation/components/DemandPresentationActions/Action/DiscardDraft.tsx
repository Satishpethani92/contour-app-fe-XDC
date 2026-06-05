import React from 'react';
import { toast } from '@contour/ui-templates/components';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { useReturnToOverview } from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import { getDPEntitySelector } from '../../../redux';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';

const DiscardDraft = ({
  i18nContext,
  textParams
}: {
  i18nContext: string;
  textParams?: { [key: string]: string | undefined };
}) => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const [back] = useReturnToOverview();

  const {
    actions: { deleteDraft }
  } = useDraftActions(dp);

  const handleDiscardDraft = useCallback(() => {
    deleteDraft &&
      deleteDraft()
        .then(() => {
          toast.success({ title: t('toastTitle', { context: i18nContext }) });
          back();
        })
        .catch(() => {
          toast.error({
            title: t('toastTitle', { context: `${i18nContext}Failed` })
          });
        });
  }, [back, deleteDraft, i18nContext, t]);

  if (!deleteDraft) return null;
  return (
    <DemandPresentationConfirmationModal
      actionContext={i18nContext}
      onClick={handleDiscardDraft}
      textParams={textParams}
    />
  );
};

export default DiscardDraft;

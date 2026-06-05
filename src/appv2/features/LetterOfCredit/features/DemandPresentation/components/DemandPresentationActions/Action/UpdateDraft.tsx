import React from 'react';
import { Button } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { useAppI18nContext } from '../../../i18n';
import { getDPEntitySelector } from '../../../redux';

const UpdateDraft = ({
  i18nContext,
  onUpdateDraft
}: {
  i18nContext: string;
  onUpdateDraft?: () => void;
}) => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const {
    actions: { updateDraft }
  } = useDraftActions(dp);

  if (!updateDraft) return null;
  return (
    <Button
      primary
      label={t('action', { context: i18nContext })}
      onClick={onUpdateDraft}
    />
  );
};
export default UpdateDraft;

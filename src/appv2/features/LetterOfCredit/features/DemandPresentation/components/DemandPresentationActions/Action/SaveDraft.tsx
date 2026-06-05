import React from 'react';
import { Button, toast } from '@contour/ui-templates/components';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../../../i18n';
import {
  didChangeFormData,
  formDataHasChangedModeSelector,
  savePresentationAsDraftThunk
} from '../../../redux';

export default () => {
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const formDataHasChanged = useSelector(formDataHasChangedModeSelector);

  const handleSaveDraft = useCallback(() => {
    dispatch(
      savePresentationAsDraftThunk({
        onSuccess() {
          toast.success({
            title: t('toastTitle', { context: 'savePresentationAsDraft' })
          });
          dispatch(didChangeFormData(false));
        },
        onError() {
          toast.error({
            title: t('toastTitle', {
              context: 'savePresentationAsDraftFailed'
            }),
            content: t('toastContent', {
              context: 'savePresentationAsDraftFailed'
            })
          });
        }
      })
    );
  }, [dispatch, t]);

  return (
    <Button
      label={t('action', { context: 'saveDraft' })}
      onClick={handleSaveDraft}
      disabled={!formDataHasChanged}
    />
  );
};

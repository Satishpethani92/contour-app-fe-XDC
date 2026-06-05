import React from 'react';
import { Button, ButtonExtendedProps } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../../../i18n';
import {
  DemandPresentationBankAction,
  setReturnRecipient,
  setUserAction
} from '../../../redux';

export default (props: ButtonExtendedProps) => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  return (
    <Button
      label={t('action', { context: 'returnPresentation' })}
      onClick={() => {
        dispatch(setReturnRecipient());
        dispatch(
          setUserAction({
            action: DemandPresentationBankAction.returnPresentation
          })
        );
      }}
      {...props}
    />
  );
};

import React from 'react';
import { OneHeading, OneModal, OneModalElement } from '@contour/ui-templates';
import { Box, Button, Text } from '@contour/ui-templates/components';
import { ArrowBack, Close } from '@contour/ui-templates/icons';
import { useCallback, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { removeAllValidationError } from 'src/appv2/components/Form/redux';
import { useAppDispatch } from 'src/store';
import { useIsCreateDP, useReturnToOverview } from './hooks';
import { useAppI18nContext } from './i18n';
import {
  formDataHasChangedModeSelector,
  didChangeFormData,
  userActionSelector,
  setUserAction,
  resetFormData
} from './redux';

const BackToOverviewButton = () => {
  const t = useAppI18nContext();
  const [back] = useReturnToOverview();
  return (
    <Button
      icon={<ArrowBack color="brand" />}
      label={
        <Text color="brand" weight="bold">
          {t('nav', { context: 'overview' })}
        </Text>
      }
      onClick={back}
      plain
    />
  );
};

const CloseButton = () => {
  const modalRef = useRef<OneModalElement>();
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const [back] = useReturnToOverview();
  const userAction = useSelector(userActionSelector);
  const formDataHasChanged = useSelector(formDataHasChangedModeSelector);
  const handleClick = useCallback(() => {
    if (userAction) {
      dispatch(setUserAction(null));
      dispatch(didChangeFormData(false));
      dispatch(resetFormData());
      dispatch(removeAllValidationError());
      !formDataHasChanged && back();
    } else back();
  }, [back, dispatch, formDataHasChanged, userAction]);
  const closeButton = useMemo(
    () => (
      <Button
        icon={<Close color="brand" />}
        label={
          <Text color="brand" weight="bold">
            {t('nav', { context: 'close' })}
          </Text>
        }
        onClick={handleClick}
        plain
      />
    ),
    [handleClick, t]
  );
  const context = formDataHasChanged ? 'leavePage' : 'noChanges';
  const modalActions = useMemo(() => {
    return (
      <Box direction="row" gap="small">
        <Button
          label={t('cancel', {
            context
          })}
          onClick={() => {
            modalRef.current?.close();
          }}
          primary
        />
        <Button
          label={t('confirm', {
            context
          })}
          onClick={handleClick}
        />
      </Box>
    );
  }, [context, handleClick, t]);

  return (
    <OneModal ref={modalRef} cancel={false} containerProps={{ width: '560px' }}>
      {{
        action: modalActions,
        header: (
          <OneHeading level={3}>
            {t('modalTitle', {
              context
            })}
          </OneHeading>
        ),
        body: (
          <Text>
            {t('modalText', {
              context
            })}
          </Text>
        ),
        trigger: closeButton
      }}
    </OneModal>
  );
};

const DemandPresentationNav = () => {
  const userAction = useSelector(userActionSelector);
  const isCreateDP = useIsCreateDP();
  if (isCreateDP) return <CloseButton />;
  if (userAction) return <CloseButton />;
  return <BackToOverviewButton />;
};

export default DemandPresentationNav;

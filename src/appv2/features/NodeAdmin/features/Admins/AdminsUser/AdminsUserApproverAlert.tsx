import React, { useCallback } from 'react';
import { AsyncThunkAction } from '@reduxjs/toolkit';
import { Box, toast, Text, Button } from '@contour/ui-templates/components';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../i18n';
import { AdminUserDraftUI } from '../redux';

type AdminsUserApproverAlertProps = {
  title: string;
  draft: AdminUserDraftUI;
  approve: () => AsyncThunkAction<unknown, unknown, object>;
  reject: () => AsyncThunkAction<unknown, unknown, object>;
  onApprove?: () => void;
  onReject?: () => void;
};

const AdminsUserApproverAlert = ({
  title,
  draft,
  approve,
  onApprove,
  reject,
  onReject
}: AdminsUserApproverAlertProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();

  const { changes } = draft;

  const submit = useCallback(
    (action: any, callback?: () => void) => {
      dispatch(action())
        .then(() => {
          callback?.();
        })
        .catch((e: Error) => {
          toast.error({ title: e.message });
        });
    },
    [dispatch]
  );

  return (
    <BasePanel approver title={title}>
      {changes && (
        <Box margin={{ bottom: 'large' }} gap="xsmall">
          {changes.map(({ action, value }) => (
            <Text key={value.id}>
              {t('alert:permissionChanged', {
                context: action,
                role: value.name
              })}
            </Text>
          ))}
        </Box>
      )}
      <Box direction="row" gap="small">
        <Button
          primary
          disabled={pending}
          label={t('common.label.approve')}
          onClick={() => {
            submit(approve, onApprove);
          }}
        />
        <Button
          disabled={pending}
          label={t('common.label.reject')}
          onClick={() => {
            submit(reject, onReject);
          }}
        />
      </Box>
    </BasePanel>
  );
};

export default AdminsUserApproverAlert;

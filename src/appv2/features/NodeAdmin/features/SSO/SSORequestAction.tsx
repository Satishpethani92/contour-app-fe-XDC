import React, { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Button, Box, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { approveSAMLRequest, rejectSAMLRequest } from 'src/appv2/services/sso';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import { userAccess } from 'src/appv2/features/NodeAdmin/utils/access';
import { useAppI18nContext } from './i18n';
import {
  requestingSelector,
  requestorSelector,
  sendSaml,
  approveRequest,
  rejectRequest
} from './redux';

const SSORequestAction = () => {
  const t = useAppI18nContext();
  const requesting = useSelector(requestingSelector);
  const requestor = useSelector(requestorSelector);
  const [dispatch, pending] = useAppDispatch();

  const request = useCallback(
    (service: () => Promise<any>, message: string) => {
      dispatch(sendSaml(service))
        .then(() => {
          toast.success({
            title: message
          });
        })
        .catch(e => {
          toast.error({ title: e.message });
        });
    },
    [dispatch]
  );

  const allowed = useMemo(
    () => userAccess(requesting, requestor).approver,
    [requesting, requestor]
  );

  return allowed ? (
    <BasePanel
      approver
      title={t('heading:requestToAction', { type: requesting })}
    >
      <Box direction="row" gap="small">
        <Button
          primary
          label={t('approve')}
          disabled={pending}
          onClick={() => {
            request(
              () => approveSAMLRequest().then(() => approveRequest()),
              t('toast:requestApproved', { type: requesting })
            );
          }}
        />
        <Button
          label={t('reject')}
          disabled={pending}
          onClick={() => {
            request(
              () => rejectSAMLRequest().then(() => rejectRequest()),
              t('toast:requestRejected', { type: requesting })
            );
          }}
        />
      </Box>
    </BasePanel>
  ) : null;
};

export default SSORequestAction;

import React, { useCallback } from 'react';
import { toast } from '@contour/ui-templates/components';
import { MfaAction, MfaActionType } from 'src/types';
import { approveMFA, rejectMFA } from 'src/appv2/services/mfa';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from './i18n';
import ApproverPanel from './ApproverPanel';
import { getRequestMessageI18n } from './utils/i18n';
import { approverActionSelector, proposedSelector } from './redux/selector';
import { sendMfa } from './redux';

const MFAApproverPanel = () => {
  const [dispatch, pending] = useAppDispatch();
  const proposed = useSelector(proposedSelector);
  const hasApproverPanel = useSelector(approverActionSelector);

  const mt = useAppI18nContext();

  const approveReject = useCallback(
    (service: () => Promise<any>, action: MfaActionType) => {
      dispatch(sendMfa(service))
        .then(() => {
          toast.success({
            title: getRequestMessageI18n(mt, action, proposed)
          });
        })
        .catch(e => {
          toast.error({ title: e.message });
        });
    },
    [dispatch, mt, proposed]
  );

  return hasApproverPanel ? (
    <ApproverPanel
      title={
        proposed === MfaAction.ENABLE
          ? mt('approver:enable')
          : mt('approver:disable')
      }
      disabled={pending}
      onApprove={() => {
        approveReject(() => approveMFA(), MfaAction.APPROVE);
      }}
      onReject={() => {
        approveReject(() => rejectMFA(), MfaAction.REJECT);
      }}
    />
  ) : null;
};

export default MFAApproverPanel;

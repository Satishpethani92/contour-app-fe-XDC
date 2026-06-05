import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  canUserExecuteApprovalDraft,
  canUserExecuteDraft
} from 'src/appv2/utils/api/utils';
import styled from 'styled-components';

import BaseHint, { Header } from '../../../../components/Common/BaseHint';
import { USER_SCOPE } from '../../../../../appv2/constant/User';
import UserUtils from '../../../../utils/UserUtils';
import { Approval_Process_status } from '../constants';

export const MODULE = {
  USER_ROLE: 'USER_ROLE',
  USER: 'USER',
  Approval_Process: 'Approval Process'
};

const CompanySettingsHint = ({
  module,
  userScopedId,
  currentScopedId,
  status,
  statusObject,
  draftDetails,
  actionObject
}) => {
  let canExecute = canUserExecuteDraft(
    currentScopedId,
    statusObject,
    draftDetails?.originalId
  );
  const canExecuteApprovalProcess =
    module === MODULE.Approval_Process
      ? canUserExecuteApprovalDraft(userScopedId, actionObject)
      : false;
  const isRejected = status && status.includes('REJECTED');
  const draft = getDraft(status, module);
  const { t } = useTranslation();

  return draft && canExecute ? (
    <HintWrapper>
      <BaseHint
        message={'features.UserManagement.components.Hint.header'}
        params={{
          action: t(
            isRejected ? 'common.label.rejected' : 'common.label.requested'
          ).toLowerCase(),
          draft: t(draft)
        }}
        showCloseButton={false}
      />
    </HintWrapper>
  ) : status === 'PENDING_ONBOARD' ? (
    <HintWrapper>
      <BaseHint message={draft} showCloseButton={false} />
    </HintWrapper>
  ) : canExecuteApprovalProcess &&
    (status === Approval_Process_status.PendingCreation ||
      status === Approval_Process_status.PendingDeletion) ? (
    <HintWrapper>
      <BaseHint message={draft} showCloseButton={false} />
    </HintWrapper>
  ) : module === MODULE.USER &&
    UserUtils.getUserScope({ scopedId: userScopedId }) === USER_SCOPE.SAML ? (
    <HintWrapper>
      <BaseHint
        message={'features.UserManagement.components.UserHint.text.samlUser'}
        showCloseButton={false}
      />
    </HintWrapper>
  ) : null;
};

export const HintWrapper = styled.div`
  ${Header} {
    border-left: 8px solid #ff6400;
    background-color: #ebf6ff;
    box-shadow: none;
  }
`;

const getDraft = (status, module) => {
  switch (status) {
    case 'EDITED:PENDING':
    case 'EDITED:REJECTED':
      return 'features.UserManagement.User.label.theChanges';
    case 'ADDED:PENDING':
    case 'ADDED:REJECTED':
      if (module === MODULE.USER_ROLE) {
        return 'features.UserManagement.User.label.theUserRoleCreation';
      } else if (module === MODULE.USER) {
        return 'features.UserManagement.User.label.theUserCreation';
      }
      break;
    case Approval_Process_status.PendingCreation:
      return 'features.UserManagement.User.label.theApprovalProcessCreation';
    case Approval_Process_status.PendingDeletion:
      return 'features.UserManagement.User.label.theApprovalProcessDeletion';
    case 'REMOVED:PENDING':
    case 'REMOVED:REJECTED':
      return 'features.UserManagement.User.label.theDeactivation';
    case 'IDENTITY_REMOVED:PENDING':
      return 'features.UserManagement.User.label.theIdentityAccessRemoval';
    case 'REACTIVATED:PENDING':
    case 'REACTIVATED:REJECTED':
      return 'features.UserManagement.User.label.theReactivation';
    case 'RESET:REJECTED':
    case 'RESET:PENDING':
      return 'features.UserManagement.User.label.theAccountReset';
    case 'PENDING_ONBOARD':
      return 'features.Settings.CompanySettings.Hint.text.resendInvitation';
    default:
      return '';
  }
};

export default CompanySettingsHint;

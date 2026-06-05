import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import Loader from '../../../../../../../components/Common/Loader';
import { GridColumn, GridRow } from '../../../../../../../components/Grid';
import { MFA_STATUS } from '../../../../../../../constant/auth';
import { USER_SCOPE } from '../../../../../../../../appv2/constant/User';
import {
  httpService,
  loadingService,
  userManagementService,
  userService
} from '../../../../../../../services';
import { mfaService } from '../../../../../../../services/mfa.service';
import UserUtils from '../../../../../../../utils/UserUtils';
import { format } from '../../../../../../../wrappers/datefns';
import { ListHeader, ListRow } from '../../../../../components/Elements';
import CompanySettingsButton from '../../../../components/CompanySettingsButton';
import { Flag, FlagWrapper } from '../../../../components/Elements';
import { resetMFAActions } from '../constants';

import ResetMFAAction from './ResetMFAAction';

const Header = styled.div`
  display: flex;
  justify-content: space-between;
`;

const mainMfaStatusToI18nKeyMap = request => {
  switch (request.status) {
    case MFA_STATUS.REQUESTED:
    case MFA_STATUS.REJECTED:
      return 'common.label.requested';
    case MFA_STATUS.PENDING:
      return 'common.label.pending';
  }
};

const subMfaStatusToI18nKeyMap = request => {
  if (hasActionOnRequest(request)) {
    return 'common.label.adminToReview';
  }
};

const hasActionOnRequest = request =>
  (request.status === MFA_STATUS.REQUESTED ||
    request.status === MFA_STATUS.PENDING) &&
  request.createdBy !== userService.getScopedId() &&
  request.updatedBy !== userService.getScopedId();

const MFAResetRequestList = ({ onError }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [mfaResetRequestList, setMFAResetRequestList] = useState([]);
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [allUserList, setAllUserList] = useState([]);
  const { t } = useTranslation();

  useEffect(() => {
    let isCancelled = false;

    const fetchMFAResetRequestList = async () => {
      let mfaResetRequestList = [];
      let allUserList = [];
      setIsLoading(true);

      try {
        allUserList = (await userManagementService.getAllUsers()).filter(
          user => UserUtils.getUserScope(user) !== USER_SCOPE.SAML
        );
        const response = await httpService.getMFAResetRequestList();
        mfaResetRequestList = response.map(request => {
          const requestId = request.id ?? request.requestId;
          const user = allUserList.find(user => user.id === requestId);
          return {
            ...request,
            /** @todo normalize to support version < 8.0, to be remove. */
            id: requestId,
            createdAt: request.createdAt ?? request.requestedDate,
            createdBy: request.createdBy ?? request.draft.status.createdBy,
            updatedBy: request.updatedBy ?? null,
            status: request.status ?? MFA_STATUS.PENDING,
            displayName: user.displayName,
            staffId: user.staffId
          };
        });
      } catch (e) {
        console.error(e);
      }

      if (!isCancelled) {
        setMFAResetRequestList(mfaResetRequestList);
        setAllUserList(allUserList);
        setIsLoading(false);
      }
    };

    fetchMFAResetRequestList();

    return () => {
      isCancelled = true;
    };
  }, [refreshCounter]);

  const launchAddMFAResetRequestModal = async () => {
    const endSession = await mfaService.launchAddMFAResetRequestModal(
      allUserList,
      mfaResetRequestList
    );
    if (endSession) {
      setRefreshCounter(counter => counter + 1);
    }
  };

  const handleAction = (actionType, requestIndex) => {
    setMFAResetRequestList(mfaEnabledUserList => {
      return mfaEnabledUserList.map((it, index) => {
        if (requestIndex === index) {
          return {
            ...it,
            pendingAction: actionType
          };
        } else {
          return it;
        }
      });
    });
  };

  const handleCancel = requestIndex => {
    setMFAResetRequestList(mfaEnabledUserList => {
      return mfaEnabledUserList.map((it, index) => {
        if (requestIndex === index) {
          const { pendingAction, ...rest } = it;
          return rest;
        } else {
          return it;
        }
      });
    });
  };

  const handleConfirm = async index => {
    loadingService.show();

    try {
      onError(null);

      const request = mfaResetRequestList[index];
      const userId = request.id;
      const fn = resetMFAActions[request.pendingAction];

      if (typeof fn === 'function') {
        await fn(userId);
        setRefreshCounter(counter => counter + 1);
      }
    } catch (e) {
      onError(e);
    }

    loadingService.hide();
  };

  const hasRequest =
    Array.isArray(mfaResetRequestList) && mfaResetRequestList.length > 0;

  return (
    <>
      <Header>
        {!hasRequest && (
          <div className="has-padding">
            {t('common.text.noTypeFound', { type: t('common.label.requests') })}
          </div>
        )}
        <CompanySettingsButton onClick={launchAddMFAResetRequestModal}>
          {t(
            'features.UserManagement.Security.components.MFAResetRequestList.button.addRequest'
          )}
        </CompanySettingsButton>
      </Header>
      <Loader isLoading={isLoading}>
        {hasRequest && (
          <>
            <ListHeader>
              <GridColumn lg={3} horizontalGutter={64}>
                {t('common.label.displayName')}
              </GridColumn>
              <GridColumn lg={2}>{t('common.label.staffId')}</GridColumn>
              <GridColumn lg={2}>
                {t(
                  'features.UserManagement.Security.components.MFAResetRequestList.label.requestSince'
                )}
              </GridColumn>
              <GridColumn lg={2}>{t('common.label.status')}</GridColumn>
              <GridColumn lg={3} />
            </ListHeader>

            {mfaResetRequestList.map((request, index) => (
              <ListRow key={index}>
                <FlagWrapper>
                  {hasActionOnRequest(request) && <Flag />}
                </FlagWrapper>
                <GridRow>
                  <GridColumn lg={3} horizontalGutter={64}>
                    {request.displayName}
                  </GridColumn>
                  <GridColumn lg={2}>{request.staffId || '-'}</GridColumn>
                  <GridColumn lg={2}>
                    {format(new Date(request.createdAt), 'dd/MM/yyyy, HH:mm')}
                  </GridColumn>
                  <GridColumn lg={2}>
                    {t(mainMfaStatusToI18nKeyMap(request))}
                    {t(subMfaStatusToI18nKeyMap(request)) && (
                      <p>{t(subMfaStatusToI18nKeyMap(request))}</p>
                    )}
                  </GridColumn>
                  <GridColumn lg={3} className="has-padding-none text-right">
                    <ResetMFAAction
                      requestIndex={index}
                      request={request}
                      onAction={handleAction}
                      onConfirm={handleConfirm}
                      onCancel={handleCancel}
                    />
                  </GridColumn>
                </GridRow>
              </ListRow>
            ))}
          </>
        )}
      </Loader>
    </>
  );
};

export default MFAResetRequestList;

import { last } from 'lodash';
import React, { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import { useUserMap } from 'src/app/hooks/useUserList';

import { nameParser } from '../../pipes';
import { format } from '../../wrappers/datefns';

import Loader from './Loader';
import { userRoleMapSelector } from 'src/appv2/modules/user';

const AuditLog = ({ historyList = [], statusHeader, isLoading = true }) => {
  const { t } = useTranslation();
  const [userMap] = useUserMap();
  const userRoleMap = useSelector(userRoleMapSelector);
  return (
    <Loader isLoading={isLoading}>
      <Header>
        <div className="vt-col is-3">
          {t('common.auditLog.label.initialParty')}
        </div>
        <div className="vt-col is-3">{t(statusHeader)}</div>
        <div className="vt-col is-3">
          {t('common.auditLog.label.actionLog')}
        </div>
        <div className="vt-col is-3">
          {t('common.auditLog.label.logDate', {
            timezone: format(new Date(), 'z')
          })}
        </div>
        <ActionCol />
      </Header>
      {historyList.length > 0 ? (
        historyList.map((history, index) => (
          <AuditLogEntry
            key={index}
            history={history}
            userMap={userMap}
            userRoleMap={userRoleMap}
          />
        ))
      ) : (
        <Entry>
          {t('common.text.noTypeFound', { type: t('common.label.records') })}
        </Entry>
      )}
    </Loader>
  );
};

const AuditLogEntry = ({
  history,
  userMap = new Map(),
  userRoleMap = new Map()
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const { isPendingAsyncWorkflow } = history;

  return (
    <>
      <Entry
        onClick={() => setIsExpanded(isExpanded => !isExpanded)}
        data-testid={'AuditLogEntry'}
      >
        <div className="vt-col is-3" data-testid={'AuditLogEntry_party'}>
          {nameParser.beautify(history.party)}
        </div>
        <div className="vt-col is-3" data-testid={'AuditLogEntry_status'}>
          {isPendingAsyncWorkflow
            ? t('common.text.status.pendingSend')
            : t(history.status) || '-'}
        </div>
        <div className="vt-col is-3" data-testid={'AuditLogEntry_actionLog'}>
          {history.actionLog && typeof history.actionLog === 'object'
            ? t(history.actionLog.name, history.actionLog.params) || '-'
            : t(history.actionLog) || '-'}
        </div>
        <div className="vt-col is-3" data-testid={'AuditLogEntry_date'}>
          {history.date ? format(history.date, 'yy/MM/dd, HH:mm') : '-'}
        </div>
        <ActionCol
          hasAction={
            Array.isArray(history.draftHistoryList) &&
            history.draftHistoryList.length > 0
          }
        >
          {Array.isArray(history.draftHistoryList) &&
            history.draftHistoryList.length > 0 &&
            (isExpanded ? (
              <SVG src="/assets/svgs/arrow-up-b.svg" />
            ) : (
              <SVG src="/assets/svgs/arrow-down-b.svg" />
            ))}
        </ActionCol>
      </Entry>
      {isExpanded &&
        Array.isArray(history.draftHistoryList) &&
        history.draftHistoryList.map((draft, index) => (
          <Fragment key={index}>
            <DraftEntry
              noBorder={
                Array.isArray(draft.comments) && last(draft.comments)?.comment
              }
            >
              <DraftCol className="vt-col is-6">
                <span>{userMap.get(draft.scopedId)?.displayName}</span>
                {userMap.get(draft.scopedId)?.activeRoleIds?.length > 0 && (
                  <span>
                    {' '}
                    (
                    {userMap
                      .get(draft.scopedId)
                      ?.activeRoleIds?.map(role => userRoleMap.get(role)?.name)
                      ?.join(', ')}
                    )
                  </span>
                )}
              </DraftCol>
              {draft.actionLog && typeof draft.actionLog === 'object' ? (
                <div className="vt-col is-3">
                  {t(draft.actionLog.name, draft.actionLog.params) || '-'}
                </div>
              ) : (
                <div className="vt-col is-3">{t(draft.actionLog) || '-'}</div>
              )}
              <DraftCol className="vt-col is-3">
                {draft.date ? format(draft.date, 'yy/MM/dd, HH:mm') : '-'}
              </DraftCol>
              <ActionCol />
            </DraftEntry>
            {Array.isArray(draft.comments) && last(draft.comments)?.comment && (
              <CommentEntry>
                <DraftCol>{last(draft.comments).comment}</DraftCol>
              </CommentEntry>
            )}
          </Fragment>
        ))}
    </>
  );
};

const Header = styled.div`
  display: flex;
  padding: 16px 32px 0 32px;
  font-size: 12px;
  line-height: 1.33;
  color: #858585;
`;

const Entry = styled.div`
  display: flex;
  padding: 8px 32px;
  border-bottom: ${props => !props.noBorder && 'solid #eee 2px'};
  font-size: 14px;
  line-height: 1.43;
`;

const DraftEntry = styled(Entry)`
  color: #5e5e5e;
  font-size: 12px;
  line-height: 1.67;
`;

const CommentEntry = styled(Entry)`
  padding-top: 0;
  font-size: 12px;
  line-height: 1.33;
  white-space: pre-wrap;
`;

const DraftCol = styled.div`
  padding-left: 16px;
`;

const ActionCol = styled.div`
  width: 32px;
  cursor: ${props => props.hasAction && 'pointer'};
`;

export default AuditLog;

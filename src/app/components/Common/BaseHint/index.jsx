import { get } from 'lodash';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import styled from 'styled-components';
import { getLastScopedIdFromValidatedBy } from 'src/appv2/utils/api/utils';

import { USER_SCOPE } from '../../../../appv2/constant/User';
import UserUtils from '../../../utils/UserUtils';
import { userRoleMapSelector } from 'src/appv2/modules/user';
import { useUserList } from 'src/app/hooks/useUserList';

const BaseHint = props => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);
  const {
    message,
    params,
    renderHeader,
    children,
    showCloseButton = true,
    withPreHeader = true
  } = props;
  const hide = () => setVisible(false);

  if (!visible || (!message && !renderHeader)) {
    return null;
  } else {
    return (
      <Container data-testid="hint">
        <Header hasComment={!!children}>
          {withPreHeader && <Title>{t('common.label.hint')}</Title>}
          <span>
            {message && t(message, params)}
            {renderHeader && renderHeader()}
          </span>
          {showCloseButton && (
            <CloseButton data-testid="close" onClick={hide} />
          )}
        </Header>
        {children && <Body>{children}</Body>}
      </Container>
    );
  }
};

export const Comment = props => {
  const { t } = useTranslation();
  let userDisplayedName;
  const [userList] = useUserList();
  const userRoleMap = useSelector(userRoleMapSelector);
  const { lastComment, action, draftValidatedBy } = props;
  if (lastComment?.userDisplayedName) {
    userDisplayedName = lastComment?.userDisplayedName;
  } else if (draftValidatedBy) {
    const userScopedID = getLastScopedIdFromValidatedBy(draftValidatedBy);
    userDisplayedName = userList.find(
      user => user.scopedId === userScopedID
    )?.displayName;
  }
  const userDisplayedNameToRoleNameMap = useMemo(
    () =>
      userList.reduce(
        (accu, curr) => ({
          [curr.displayName]: curr.activeRoleIds.map(
            role => userRoleMap.get(role)?.name
          ),
          ...accu
        }),
        {}
      ),
    [userList, userRoleMap]
  );
  const roles = userDisplayedNameToRoleNameMap[userDisplayedName]?.join(', ');
  const isSamlUser =
    UserUtils.getUserScope(
      userList.find(it => it.displayName === userDisplayedName)
    ) === USER_SCOPE.SAML;

  let extraInfo;
  if (isSamlUser) {
    extraInfo =
      action === 'common.label.declined'
        ? t('common.label.checkerApproverDeclined')
        : t(action);
  } else {
    extraInfo =
      roles && action
        ? `(${roles}) - ${t(action)}`
        : !roles && action === 'common.label.declined'
        ? t('common.label.checkerApproverDeclined')
        : '';
  }

  return userDisplayedName ? (
    <>
      <div>
        {userDisplayedName} {extraInfo}
      </div>
      {lastComment?.comment && (
        <StylyedComment>{lastComment?.comment}</StylyedComment>
      )}
    </>
  ) : null;
};

export const HintWithComment = props => {
  const { hintMessage, draftActionFlow, draftComments, draftValidatedBy } =
    props;
  if (!hintMessage) {
    return null;
  }

  const lastComment = get(draftComments, draftComments?.length - 1);
  // show comment only when name of last user can be determined
  const shouldShowComment =
    lastComment?.userDisplayedName ||
    (draftValidatedBy && getLastScopedIdFromValidatedBy(draftValidatedBy));

  return (
    <BaseHint message={hintMessage?.key}>
      {draftActionFlow && shouldShowComment ? (
        <Comment
          lastComment={lastComment}
          action={hintMessage?.action}
          draftValidatedBy={draftValidatedBy}
        />
      ) : null}
    </BaseHint>
  );
};

const Container = styled.div`
  border-radius: 7px;
  margin-bottom: 16px;
  box-shadow: 0 0 5px 0 #d5d5d5;
  background: #ffffff;
  font-size: 14px;
  line-height: 20px;
  @media print {
    box-shadow: none;
    margin: 0;
  }
`;

export const Header = styled.div`
  padding: 8px 16px;
  background-color: #ebf6ff;
  border-left: 8px solid #63c2f2;
  color: #4a4a4a;
  position: relative;
  box-shadow: inset 0 -2px 0 0 #cfe5fb;
  border-radius: ${props => (props.hasComment ? '8px 8px 0px 0px' : '8px')};
`;

const CloseButton = styled.button`
  position: absolute;
  top: 10px;
  right: 12px;
  border: none;
  padding: 0px;
  outline: none;
  &::after {
    content: '×';
    font-size: 24px;
    line-height: 16px;
    color: #afcae4;
    cursor: pointer;
  }
`;

const Title = styled.span`
  font-weight: bold;
`;

const Body = styled.div`
  padding: 8px 16px;
  background-color: #dcf5ff;
  border-left: 8px solid #63c2f2;
  line-height: 1.43;
  color: #666666;
  position: relative;
  border-radius: 0px 0px 8px 8px;
  padding-bottom: 16px;
`;

const StylyedComment = styled.div`
  font-size: 12px;
  line-height: 16px;
  margin-top: 9px;
`;

export default BaseHint;

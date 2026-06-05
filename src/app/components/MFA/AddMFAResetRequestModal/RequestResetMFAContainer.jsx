import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import styled from 'styled-components';

import {
  ListHeader,
  ListRow
} from '../../../features/Settings/components/Elements';
import SearchInput from '../../Common/SearchInput';
import { GridColumn, GridRow } from '../../Grid';

const Table = styled.div`
  max-height: 60vh;
  overflow-y: auto;
  padding: 0 15px;
`;

const RequestResetMFAContainer = ({
  users,
  onUserSelect,
  onClose,
  mfaResetRequestList
}) => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState(users);

  const filterUsers = e => {
    e.preventDefault();
    if (searchTerm) {
      setFilteredUsers(
        users.filter(el =>
          el.displayName.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredUsers(users);
    }
  };

  return (
    <Container>
      <Title>
        <CloseIconButton data-testid="close" onClick={onClose}>
          <SVG src="/assets/svgs/close.svg" className="icon ion-close" />
        </CloseIconButton>
        <h2 className="modal-title px-16 mb-20">
          {t(
            'components.MFA.AddMFAResetRequestModal.RequestResetMFAContainer.title'
          )}
        </h2>
      </Title>

      <StyledSearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        onSubmit={filterUsers}
      />

      <ListHeader>
        <GridColumn lg={3} horizontalGutter={64}>
          {t('common.label.displayName')}
        </GridColumn>
        <GridColumn lg={3}>{t('common.label.staffId')}</GridColumn>
        <GridColumn lg={3}>{t('common.label.userType')}</GridColumn>
        <GridColumn lg={3} />
      </ListHeader>
      <Table>
        {filteredUsers &&
          filteredUsers.length > 0 &&
          filteredUsers.map((user, index) => (
            <ListRow key={index}>
              <GridRow>
                <GridColumn lg={3} horizontalGutter={64}>
                  {user.displayName}
                </GridColumn>
                <GridColumn lg={3}>{user.staffId || '-'}</GridColumn>
                <GridColumn lg={3}>
                  {user.activeRoles &&
                    user.activeRoles.map(role => role.name).join(', ')}
                </GridColumn>
                {mfaResetRequestList.find(request => request.id === user.id) ? (
                  <RequestedColumn lg={3}>
                    <span>Requested</span>
                  </RequestedColumn>
                ) : (
                  <ResetMFAColumn lg={3}>
                    <button
                      data-testid="resetMFARequest"
                      className="vt-btn is-link has-border-none"
                      onClick={() => onUserSelect(user)}
                    >
                      {t('components.MFA.label.resetMFA')}
                    </button>
                  </ResetMFAColumn>
                )}
              </GridRow>
            </ListRow>
          ))}
      </Table>
    </Container>
  );
};

const RequestedColumn = styled(GridColumn)`
  padding-right: 0;
  text-align: right;
`;

const ResetMFAColumn = styled(GridColumn)`
  padding: 0;
  text-align: right;
`;

const Container = styled.div`
  width: 880px;
  color: #4a4a4a;
  padding: 24px 28px;
  background: white;
  border-radius: 12px;
`;

const Title = styled.div`
  position: relative;
`;

const StyledSearchInput = styled(SearchInput)`
  width: 400px;
  padding-left: 16px;
  border-radius: 8px;
  background-color: #f8f8f8;
  margin-bottom: 24px;
`;

const CloseIconButton = styled.button`
  position: absolute;
  right: 0;
`;

export default RequestResetMFAContainer;

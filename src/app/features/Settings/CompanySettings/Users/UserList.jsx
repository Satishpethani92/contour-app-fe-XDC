import { compose } from '@reduxjs/toolkit';
import Error from 'Components/Common/Error';
import Spinner from 'Components/Common/Spinner';
import { StatusConversion } from 'Convert';
import { Col } from 'Layouts';
import { get, set } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import { withRouter } from 'react-router-dom';
import {
  httpService,
  userManagementService,
  userService,
  Logger
} from 'Services';
import { canUserExecuteDraft } from 'src/appv2/utils/api/utils';

import { USER_SCOPE } from '../../../../../appv2/constant/User';
import UserUtils from '../../../../utils/UserUtils';
import {
  userScopeToI18nKey,
  getFocusingStatusFromLocationSearch
} from '../../../Settings/utils';
import {
  ListHeader,
  ListRow,
  StyledGridColumn,
  StyledGridRow
} from '../../components/Elements';
import {
  Wrapper,
  StatusWrapper,
  StyledEmptyListPlaceholder
} from '../components/Elements';
import FilterControl from '../components/FilterControl';
import { STATUS, USER_STATUS_TAB_OPTIONS } from '../constants';
import { userIsIdentityAdmin } from 'src/appv2/utils/api/user';
import { UserPrivilegeI18N } from 'src/types';
class UserList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      current: null,
      userList: [],
      filterKeyword: '',
      focusingStatus: getFocusingStatusFromLocationSearch(
        this.props.location.search
      ),
      isFiltering: false
    };
  }

  async componentDidMount() {
    this.setState({ loading: true });

    try {
      const current = await httpService.getUserInfo();
      const users = await userManagementService.getAllUsers();
      const userList = users.map(user => {
        set(
          user,
          'metadata.substatus',
          StatusConversion.getUserManagementStatus(user)
        );
        return user;
      });

      const prevObjIds = userList.map(user => user.status.prevObjId);

      for (let i = 0; i < userList.length; i++) {
        const currentObj = userList[i];
        if (
          prevObjIds.indexOf(currentObj.id) !== -1 &&
          currentObj.id !== currentObj.status.prevObjId
        ) {
          userList[i].isReferredByDraft = true;
        }
      }

      let nextFocusingStatus = this.state.focusingStatus;
      if (!this.state.focusingStatus) {
        const hasPendingUser = userList.some(user => {
          return StatusConversion.isInDraft(user.status);
        });

        nextFocusingStatus = hasPendingUser ? STATUS.pending : STATUS.active;
      }

      this.setState(
        {
          current,
          userList,
          loading: false,
          focusingStatus: nextFocusingStatus
        },
        () => {
          this.props.history.replace(
            `/ui/company/users?status=${this.state.focusingStatus}`
          );
        }
      );
    } catch (e) {
      Logger.error(e);
      this.setState({
        loading: false
      });
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.location.search !== this.props.location.search) {
      const focusingStatus = getFocusingStatusFromLocationSearch(
        this.props.location.search
      );
      this.setState({ focusingStatus });
    }
  }

  onSearchInputChange = value => {
    if (value === '') {
      this.setState({ filterKeyword: '', isFiltering: false });
    } else {
      this.setState({ filterKeyword: value });
    }
  };

  onSearchInputSubmit = e => {
    e.preventDefault();
    if (this.state.filterKeyword) {
      this.setState({ isFiltering: true });
    }
  };

  navigateToDetail = user => event => {
    if (UserUtils.getUserScope(user) === USER_SCOPE.SAML) {
      this.props.history.push(
        `/ui/company/users/user/${USER_SCOPE.SAML}/${user.username}`
      );
    } else {
      this.props.history.push(
        `/ui/company/users/user/${UserUtils.getUserScope(user)}/${user.id}`
      );
    }
  };

  navigateToCreateUserPage = () => {
    this.props.history.push('/ui/company/users/user/create');
  };

  getFilteredList = () => {
    const { isFiltering, filterKeyword, focusingStatus } = this.state;
    const filterKeywordRegExp = new RegExp(filterKeyword, 'i');
    let filteredUserList =
      isFiltering && Array.isArray(this.state.userList)
        ? this.state.userList.filter(user => {
            const { displayName, username, staffId } = user;
            return (
              (!!displayName && filterKeywordRegExp.test(displayName)) ||
              (!!username && filterKeywordRegExp.test(username)) ||
              (!!staffId && filterKeywordRegExp.test(staffId))
            );
          })
        : this.state.userList;
    return filteredUserList.filter(user => {
      const prevObject = this.state.userList.find(
        item => item.id === user.status.prevObjId
      );
      const referringUserObject = prevObject || user;
      if (focusingStatus === STATUS.active) {
        return (
          !referringUserObject.accountEnabled ||
          referringUserObject.status.active
        );
      }
      if (focusingStatus === STATUS.pending) {
        return StatusConversion.isInDraft(user.status);
      }

      return true;
    });
  };

  setFocusingStatus = status => event => {
    this.setState(
      {
        focusingStatus: status
      },
      () => {
        this.props.history.push(
          `/ui/company/users?status=${this.state.focusingStatus}`
        );
      }
    );
  };

  render() {
    if (this.state.loading) {
      return (
        <Col className="has-padding">
          <Spinner />
        </Col>
      );
    }

    const { t } = this.props;
    const { focusingStatus } = this.state;
    const filteredUserList = this.getFilteredList();

    return (
      <>
        {!this.state.loading && (
          <Wrapper>
            <FilterControl
              options={USER_STATUS_TAB_OPTIONS}
              selectedOptionValue={focusingStatus}
              onOptionClick={this.setFocusingStatus}
              searchInputPlaceholder={t('common.placeholder.searchWithType', {
                type: t('common.label.users')
              })}
              onSearchInputChange={this.onSearchInputChange}
              onSearchInputSubmit={this.onSearchInputSubmit}
              shouldShowCreateButton={
                !userManagementService.isLdapEnabled() &&
                userService.canEditUser()
              }
              createButtonIcon={'/assets/svgs/person-add-alt-24-px.svg'}
              createButtonLabel={t(
                'features.Settings.CompanySettings.User.UserList.label.inviteUser'
              )}
              onCreateButtonClick={this.navigateToCreateUserPage}
            />
            <ListHeader>
              <StyledGridColumn lg={3} horizontalGutter={64}>
                {t('common.label.name')}
              </StyledGridColumn>
              <StyledGridColumn lg={2}>
                {t('common.label.staffId')}
              </StyledGridColumn>
              <StyledGridColumn lg={2}>
                {t('common.label.privileges')}
              </StyledGridColumn>
              <StyledGridColumn lg={3}>
                {t('common.label.status')}
              </StyledGridColumn>
              <StyledGridColumn lg={2}>
                {t('common.label.userType')}
              </StyledGridColumn>
            </ListHeader>
            {Array.isArray(filteredUserList) && filteredUserList.length > 0 ? (
              filteredUserList
                .filter(user => !user.isReferredByDraft)
                .map((user, index) => {
                  const prevObject = this.state.userList.find(
                    item => item.id === user.status.prevObjId
                  );
                  const currentScopedId = get(this.state, 'current.scopedId');
                  const statusCode =
                    StatusConversion.getUserManagementStatusCode(user);
                  const canExecute = canUserExecuteDraft(
                    currentScopedId,
                    get(user, 'status'),
                    prevObject?.scopedId
                  );
                  const statusI18nKey =
                    StatusConversion.getUserManagementStatusAndDraftI18nKey(
                      statusCode,
                      canExecute
                    );
                  const userPrivilege = userIsIdentityAdmin(user)
                    ? UserPrivilegeI18N.IDENTITY_ADMIN
                    : UserPrivilegeI18N.USER;
                  return (
                    <ListRow key={index} onClick={this.navigateToDetail(user)}>
                      <StyledGridRow
                        shouldHighlight={canExecute}
                        shouldInGrey={!user.accountEnabled}
                      >
                        <StyledGridColumn lg={3} horizontalGutter={64}>
                          {user.displayName || '-'}
                        </StyledGridColumn>
                        <StyledGridColumn lg={2}>
                          {user.staffId || '-'}
                        </StyledGridColumn>
                        <StyledGridColumn lg={2}>
                          {t(userPrivilege)}
                        </StyledGridColumn>
                        <StyledGridColumn lg={3}>
                          <StatusWrapper
                            status={statusCode}
                            canExecute={canExecute}
                          >
                            {statusCode === 'ACTIVATED' && (
                              <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
                            )}
                            <span>
                              {t(statusI18nKey)}
                              {user.accountLocked &&
                                ` (${t(
                                  'features.Settings.CompanySettings.User.UserList.label.locked'
                                )})`}
                            </span>
                          </StatusWrapper>
                        </StyledGridColumn>
                        <StyledGridColumn lg={2}>
                          {t(userScopeToI18nKey[UserUtils.getUserScope(user)], {
                            productName: process.env.PRODUCT_NAME
                          })}
                        </StyledGridColumn>
                      </StyledGridRow>
                    </ListRow>
                  );
                })
            ) : (
              <StyledEmptyListPlaceholder />
            )}
          </Wrapper>
        )}
        {this.state.loading && !this.state.pageError && (
          <div className="cm-form-content-loading" data-testid="loading">
            <SVG
              src="/assets/svgs/load-c.svg"
              className="icon ion-load-c is-text-primary cm-form-content-loading-icon"
            ></SVG>
          </div>
        )}
        {this.state.pageError && (
          <Error
            type={this.state.pageError.error}
            message={this.state.pageError.message}
          />
        )}
      </>
    );
  }
}

export default compose(withRouter, withTranslation())(UserList);

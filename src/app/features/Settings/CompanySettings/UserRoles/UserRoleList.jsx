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
  Logger,
  userManagementService,
  userService
} from 'Services';
import { canUserExecuteDraft } from 'src/appv2/utils/api/utils';
import { $expose } from 'Tools';
import { PRODUCT_LIST } from 'src/appv2/constant/Product';

import UserManagementUtils from '../../../../utils/UserManagementUtils';
import {
  ListHeader,
  ListRow,
  StyledGridColumn,
  StyledGridRow
} from '../../components/Elements';
import { getFocusingStatusFromLocationSearch } from '../../utils';
import {
  StatusWrapper,
  StyledEmptyListPlaceholder,
  Wrapper
} from '../components/Elements';
import FilterControl from '../components/FilterControl';
import {
  STATUS,
  ROLE_STATUS_TAB_OPTIONS,
  USER_ROLE_CHANGE_STATUS
} from '../constants';

import UserRoleUtils from './utils';

class UserRoleList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      current: null,
      userRoleList: [],
      filterKeyword: '',
      isFiltering: false,
      focusingStatus: getFocusingStatusFromLocationSearch(
        this.props.location.search
      )
    };

    $expose('userRoleList', this);
  }

  async componentDidMount() {
    this.setState({ loading: true });

    try {
      const current = await httpService.getUserInfo();
      const users = await userManagementService.getAllUsers();
      const userRoles = users.getAllUserRoles();
      const userRoleMap = {};

      users.forEach(user => {
        user.roles.forEach(role => {
          const roleId = role.id;
          if (userRoleMap[roleId]) {
            userRoleMap[roleId] = userRoleMap[roleId] + 1;
          } else {
            userRoleMap[roleId] = 1;
          }
        });
      });

      const userRoleList = userRoles.map(role => {
        const result = role;
        if (userRoleMap[result.id]) {
          result.numberOfUsers = userRoleMap[result.id];
        } else {
          result.numberOfUsers = 0;
        }

        result.name = UserManagementUtils.formatAccountRoleName(role.name);

        set(
          result,
          'metadata.substatus',
          StatusConversion.mapStatusCodeToI18nKey(result.metadata.status)
        );
        return result;
      });

      const prevObjIds = userRoleList.map(role => role.status.prevObjId);

      for (let i = 0; i < userRoleList.length; i++) {
        const currentObj = userRoleList[i];
        if (
          prevObjIds.indexOf(currentObj.id) !== -1 &&
          currentObj.id !== currentObj.status.prevObjId
        ) {
          currentObj.isReferredByDraft = true;
          userRoleList[prevObjIds.indexOf(currentObj.id)].numberOfUsers =
            currentObj.numberOfUsers;
        }
      }

      let nextFocusingStatus = this.state.focusingStatus;
      if (!this.state.focusingStatus) {
        const hasPendingUserRole = userRoleList.some(role => {
          return StatusConversion.isInDraft(role.status);
        });

        nextFocusingStatus = hasPendingUserRole
          ? STATUS.pending
          : STATUS.active;
      }

      this.setState(
        {
          current,
          userRoleList,
          loading: false,
          focusingStatus: nextFocusingStatus
        },
        () => {
          this.props.history.replace(
            `/ui/company/user-roles?status=${this.state.focusingStatus}`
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

  navigateToDetail = user => {
    this.props.history.push(`/ui/company/user-roles/role/${user.id}`);
  };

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

  getFilteredList = () => {
    const { isFiltering, filterKeyword, focusingStatus, userRoleList } =
      this.state;
    const filterKeywordRegExp = new RegExp(filterKeyword, 'i');
    const filteredUserRoleList =
      isFiltering && Array.isArray(this.state.userRoleList)
        ? this.state.userRoleList.filter(userRole => {
            const { name } = userRole;
            return !!name && filterKeywordRegExp.test(name);
          })
        : this.state.userRoleList;
    return filteredUserRoleList.filter(role => {
      const prevObject = userRoleList.find(
        item => item.id === role.status.prevObjId
      );
      const referringRoleObject = prevObject || role;
      if (focusingStatus === STATUS.pending) {
        return StatusConversion.isInDraft(role.status);
      } else if (focusingStatus === STATUS.active) {
        return (
          referringRoleObject.metadata.status ===
            USER_ROLE_CHANGE_STATUS.ACTIVATED ||
          referringRoleObject.metadata.status ===
            USER_ROLE_CHANGE_STATUS.DEACTIVATED
        );
      }
    });
  };

  navigateToCreateUserPage = () => {
    this.props.history.push('/ui/company/user-roles/role/create');
  };

  setFocusingStatus = status => event => {
    this.setState(
      {
        focusingStatus: status
      },
      () => {
        this.props.history.push(
          `/ui/company/user-roles?status=${this.state.focusingStatus}`
        );
      }
    );
  };

  getRolePrivilege = role => {
    if (
      role.clientAuthzEditing ||
      role.isSuperAdmin ||
      role.roleEditing ||
      role.userEditing
    ) {
      return 'common.label.admin';
    } else {
      return 'common.label.user';
    }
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
    const filteredUserRoleList = this.getFilteredList();

    return (
      <>
        <Wrapper>
          <FilterControl
            options={ROLE_STATUS_TAB_OPTIONS}
            selectedOptionValue={focusingStatus}
            onOptionClick={this.setFocusingStatus}
            searchInputPlaceholder={t('common.placeholder.searchWithType', {
              type: t('common.label.userRoles').toLowerCase()
            })}
            onSearchInputChange={this.onSearchInputChange}
            onSearchInputSubmit={this.onSearchInputSubmit}
            shouldShowCreateButton={userService.canEditUserRole()}
            createButtonIcon="/assets/svgs/group-add-24-px.svg"
            createButtonLabel={
              'features.Settings.CompanySettings.UserRoles.UserRoleList.button.addRole'
            }
            onCreateButtonClick={this.navigateToCreateUserPage}
          />
          {Array.isArray(filteredUserRoleList) &&
          filteredUserRoleList.length === 0 ? (
            <StyledEmptyListPlaceholder />
          ) : (
            <>
              <ListHeader>
                <StyledGridColumn lg={2} horizontalGutter={64}>
                  {t('features.UserManagement.label.userRoleName')}
                </StyledGridColumn>
                <StyledGridColumn lg={4}>
                  {t(
                    'features.Settings.AccountSettings.CompanyProfile.label.productAccess'
                  )}
                </StyledGridColumn>
                <StyledGridColumn lg={1}>
                  {t('common.label.privileges')}
                </StyledGridColumn>
                <StyledGridColumn lg={2}>
                  {t(
                    'features.UserManagement.UserRole.UserRoleList.label.numberOfUsers'
                  )}
                </StyledGridColumn>
                <StyledGridColumn lg={3}>
                  {t('common.label.status')}
                </StyledGridColumn>
              </ListHeader>
              {filteredUserRoleList
                .filter(role => {
                  if (role.isReferredByDraft) {
                    return false;
                  }
                  if (role.isSuperAdmin) {
                    return userService.isSuperAdmin();
                  }
                  return true;
                })
                .map((role, index) => {
                  const status = get(role, 'metadata.status');
                  const canExecute = canUserExecuteDraft(
                    this.state.current.scopedId,
                    role.status
                  );
                  const statusI18nKey =
                    StatusConversion.getUserManagementStatusAndDraftI18nKey(
                      status,
                      canExecute
                    );
                  const isRoleDeactivated =
                    status === USER_ROLE_CHANGE_STATUS.DEACTIVATED;
                  const productAccessString = get(role, 'productAccess', [])
                    .filter(product => PRODUCT_LIST.includes(product))
                    .map(product =>
                      t(UserRoleUtils.mapProductKeyToI18nKey(product))
                    )
                    .join(', ');

                  return (
                    <ListRow
                      key={index}
                      onClick={() => this.navigateToDetail(role)}
                    >
                      <StyledGridRow
                        shouldHighlight={canExecute}
                        shouldInGrey={isRoleDeactivated}
                      >
                        <StyledGridColumn lg={2}>{role.name}</StyledGridColumn>
                        <StyledGridColumn lg={4}>
                          {productAccessString}
                        </StyledGridColumn>
                        <StyledGridColumn lg={1}>
                          {t(this.getRolePrivilege(role))}
                        </StyledGridColumn>
                        <StyledGridColumn lg={2}>
                          {get(role, 'numberOfUsers', 0)}
                        </StyledGridColumn>
                        <StyledGridColumn lg={3}>
                          <StatusWrapper
                            status={status}
                            canExecute={canExecute}
                          >
                            {status === USER_ROLE_CHANGE_STATUS.ACTIVATED && (
                              <SVG src="/assets/svgs/tick-on-solid-circle.svg" />
                            )}
                            <span>{t(statusI18nKey)}</span>
                          </StatusWrapper>
                        </StyledGridColumn>
                      </StyledGridRow>
                    </ListRow>
                  );
                })}
            </>
          )}
        </Wrapper>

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

export default compose(withRouter, withTranslation())(UserRoleList);

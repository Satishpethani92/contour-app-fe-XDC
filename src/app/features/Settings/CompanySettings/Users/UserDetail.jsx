import { compose } from '@reduxjs/toolkit';
import NotificationBasic from 'Components/Common/notification/NotificationBasic';
import Spinner from 'Components/Common/Spinner';
import { StatusConversion } from 'Convert';
import { onInputChange, onValueChange } from 'Decorators';
import { get } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import {
  browserService,
  httpService,
  Logger,
  userManagementService,
  userService
} from 'Services';
import { canUserExecuteDraft } from 'src/appv2/utils/api/utils';
import styled from 'styled-components';
import { $expose } from 'Tools';

import {
  fetchUserRoleList,
  isSuperAdminSelector
} from 'src/appv2/modules/user';
import {
  USER_PROPERTY_KEY,
  USER_SCOPE
} from '../../../../../appv2/constant/User';
import modalService from '../../../../services/modal.service';
import UserUtils from '../../../../utils/UserUtils';
import UserProfile from '../../components/UserProfile';
import UserProfileForm from '../../components/UserProfileForm';
import CompanySettingsButton from '../components/CompanySettingsButton';
import CompanySettingsConfirmationModal from '../components/CompanySettingsConfirmationModal';
import CompanySettingsHint, {
  HintWrapper,
  MODULE
} from '../components/CompanySettingsHint';
import DetailHeader from '../components/DetailHeader';
import { ButtonWrapper, NoticeWrapper, Wrapper } from '../components/Elements';
import { editUserRoles } from 'src/appv2/services';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import BaseHint from 'src/app/components/Common/BaseHint';
import { ValidationPattern, isValid } from 'src/appv2/utils/validation';

class UserDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,

      user: null,
      userRoles: [],
      allUserRoles: [],
      userProperties: {},
      allUsers: [],
      disabled: true,
      previousForm: null,
      missingItems: [],
      fieldValidate: [
        {
          text: 'email',
          value: 'features.UserManagement.User.UserDetail.label.userEmail',
          type: 'invalid'
        },
        {
          text: 'roles',
          value: 'features.UserManagement.User.UserDetail.label.userRole'
        },
        {
          text: 'displayName',
          value: 'common.label.displayName'
        }
      ],

      error: null
    };

    $expose('userDetail', this);
  }

  async componentDidMount() {
    const { match, currentIsSuperAdmin, currentIdentity } = this.props;
    const { scope, id } = match.params;
    this.setState({ loading: true });
    this.props.fetchUserRoleList();

    try {
      let availableUserRoleList = this.props.userRoleList;
      const users = await userManagementService.getAllUsers();

      const superAdminRole = this.props.userRoleList.find(
        role => role.isSuperAdmin
      );

      if (!currentIsSuperAdmin) {
        availableUserRoleList = availableUserRoleList.filter(
          el => !el.isSuperAdmin
        );
      }

      // For non-saml user, call endpoint to get the user
      // For saml user, because the endpoint only returns the initial saml user record instead of the latest one
      // Therefore we need to go through all the users and find the latest one
      let user =
        scope !== USER_SCOPE.SAML && id
          ? await userManagementService.getUserByScopedId(scope, id)
          : users.reduce((accu, curr) => {
              if (curr.username === id) {
                if (!accu) {
                  return curr;
                } else {
                  return curr.status.creationTime > accu.status.creationTime
                    ? curr
                    : accu;
                }
              }
              return accu;
            }, null);
      // SAML user properties is not up-to-date so we need to call another endpoint to get the latest property
      // response is an array of property sorted in ascending order, ie. [original, edited]
      // Update user properties only when navigates from userlist pending tab in order to show edited profile
      if (scope === USER_SCOPE.SAML) {
        const samlProperties = await httpService.getUpdateUserPropertiesRequres(
          USER_SCOPE.SAML,
          id
        );
        if (samlProperties.length) {
          user = userManagementService.updateUserProperties(
            user,
            samlProperties
          );
        }
      }
      let isNewUserSetupFlow = this.props.form === 'create';
      let userProperties = {
        actionEmailEnabled:
          (isNewUserSetupFlow || user?.actionEmailEnabled) ?? false,
        informationEmailEnabled: user?.informationEmailEnabled ?? false
      };
      let status = '';
      if (user) {
        const userScope = UserUtils.getUserScope(user);
        const prevUserObj =
          StatusConversion.isInDraft(user.status) &&
          userScope !== USER_SCOPE.SAML
            ? await httpService.getUserByScopeAndId(
                userScope,
                user.status.prevObjId
              )
            : null;

        status = StatusConversion.getUserManagementStatusCode(user);
        user.isSuperAdmin = user.roles.includes(superAdminRole?.id);
        user.draftInfo = {
          draftPending: !!user?.drafts?.[0],
          draftDetails: prevUserObj?.drafts?.[0].draft,
          originalId: prevUserObj?.scopedId,
          isDraftRequestedInCurrentIdentity:
            user?.drafts?.[0]?.requestIdentity === currentIdentity.party
        };
      }
      const userRoles = availableUserRoleList.filter(role =>
        get(user, 'roles', []).includes(role.id)
      );

      const disabled = 'view' === this.props.form;

      this.setState({
        user,
        originalUserName: user?.email ?? '',
        userRoles,
        allUserRoles: availableUserRoleList,
        userProperties,
        disabled,
        loading: false,
        status,
        allUsers: users
      });
    } catch (e) {
      Logger.error(e);
      this.setState({
        loading: false
      });
    }
  }

  isCreateFlow = () => !this.state.originalUserName;

  validateForm = payload => {
    if (UserUtils.getUserScope(this.state.user) === USER_SCOPE.SAML) {
      return [];
    }
    const userExists = this.state.allUsers.find(
      user => user.email === payload.email
    );

    const missingItems = [];
    for (const field of this.state.fieldValidate) {
      if (
        !payload[field.text] ||
        (payload[field.text] &&
          typeof payload[field.text] === 'string' &&
          !payload[field.text].trim())
      ) {
        if (field.text === 'displayName' && this.isCreateFlow()) {
          break;
        }
        missingItems.push(field);
      } else if (
        field.text === 'displayName' &&
        payload.displayName &&
        (payload.displayName.trim().length > 100 ||
          payload.displayName.trim().length < 2)
      ) {
        missingItems.push(field);
      } else if (
        field.text === 'email' &&
        !isValid(ValidationPattern.Email, payload[field.text].trim())
      ) {
        missingItems.push(field);
      } else if (field.text === 'email' && userExists && this.isCreateFlow()) {
        missingItems.push({ ...field, type: 'exists' });
      } else if (field.text === 'roles') {
        if (
          !payload.roles ||
          (Array.isArray(payload.roles) && payload.roles.length === 0)
        )
          missingItems.push(field);
      }
    }
    return missingItems;
  };

  createUser = async () => {
    const payload = this.prepareCreateUserPayload();

    const callback = async () => {
      await httpService.createUser(payload);
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={
            'features.UserManagement.User.UserDetail.createUserModal.header'
          }
          description={
            'features.UserManagement.User.UserDetail.createUserModal.description'
          }
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  updateUser = async () => {
    const isSAMLUser =
      UserUtils.getUserScope(this.state.user) === USER_SCOPE.SAML;
    const payload = isSAMLUser
      ? this.prepareUserPropertiesPayload()
      : this.prepareUpdateUserPayload();
    const userId = this.state.user.id;

    const callback = async () => {
      if (isSAMLUser) {
        await httpService.createUpdateUserPropertiesRequest(
          USER_SCOPE.SAML,
          this.state.user.username,
          payload
        );
      } else {
        await httpService.editUser(userId, payload);
      }
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={'features.Settings.updateModal.header'}
          description={'features.Settings.updateModal.description'}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  updateUserDraft = async () => {
    const { t } = this.props;
    const id = this.state.user.id;
    const isSAMLUser =
      UserUtils.getUserScope(this.state.user) === USER_SCOPE.SAML;
    const payload = isSAMLUser
      ? this.prepareUserPropertiesPayload()
      : this.prepareUpdateUserPayload();

    const callback = async () => {
      if (isSAMLUser) {
        await httpService.createUpdateUserPropertiesRequest(
          USER_SCOPE.SAML,
          this.state.user.username,
          payload
        );
      } else {
        await httpService.updateUserDraft(id, payload);
      }
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t('features.Settings.CompanySettings.draftModal.header', {
            action: t('common.label.update')
          })}
          description={t(
            'components.Common.Modal.ConfirmDraftModal.description',
            {
              action: t('common.label.update').toLowerCase()
            }
          )}
          onConfirmClick={callback}
          closeModal={closeModal}
        />
      );
    });
  };

  enableUser = async () => {
    const { t } = this.props;
    const userId = this.state.user.id;

    const callback = async () => {
      await httpService.enableUser(userId);
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={
            'features.UserManagement.User.UserDetail.enableUserModal.header'
          }
          description={t(
            'features.UserManagement.User.UserDetail.enableUserModal.description',
            {
              userName: this.state.user.displayName
            }
          )}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  getDraftActionText = () => {
    switch (this.state.status) {
      case 'EDITED:PENDING':
        return 'features.UserManagement.User.label.theChanges';
      case 'ADDED:PENDING':
        return 'features.UserManagement.User.label.theUserCreation';
      case 'IDENTITY_REMOVED:PENDING':
      case 'REMOVED:PENDING':
        return 'features.UserManagement.User.label.theIdentityAccessRemoval';
      case 'RESET:PENDING':
        return 'features.UserManagement.User.label.theAccountReset';
    }
  };

  disableUser = async () => {
    const { t, userRoleList } = this.props;
    const userId = this.state.user.id;
    const userRolesToBeRemoved = get(this.state, 'user.roles').filter(
      activeRole => {
        return userRoleList.find(role => role.id === activeRole);
      }
    );
    const removeIdentityAccessRolesPayload = {
      remove: userRolesToBeRemoved
    };
    const callback = async () => {
      await editUserRoles(userId, removeIdentityAccessRolesPayload);
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={
            'features.UserManagement.User.UserDetail.disableUserModal.header'
          }
          description={t(
            'features.UserManagement.User.UserDetail.disableUserModal.description',
            {
              userName: this.state.user.displayName
            }
          )}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  approverUserDraft = async () => {
    const { t } = this.props;
    const { status } = this.state;
    const isSAMLUser =
      UserUtils.getUserScope(this.state.user) === USER_SCOPE.SAML;
    const userId = this.state.user.id;
    const callback = async () => {
      if (status === 'RESET:PENDING') {
        await httpService.approveResetAccount(userId);
      } else if (isSAMLUser) {
        await httpService.approveUpdateUserPropertiesRequest(
          USER_SCOPE.SAML,
          this.state.user.username
        );
      } else {
        await httpService.approveUser(userId);
      }
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t('features.Settings.CompanySettings.draftModal.header', {
            action: t('common.label.verify')
          })}
          description={t(
            'features.Settings.CompanySettings.draftModal.description',
            {
              draft: t(this.getDraftActionText()),
              action: t('common.label.verify').toLowerCase()
            }
          )}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  rejectUserDraft = async () => {
    const { t } = this.props;
    const { user } = this.state;
    const isSAMLUser = UserUtils.getUserScope(user) === USER_SCOPE.SAML;
    const callback = async () => {
      if (isSAMLUser) {
        await httpService.rejectUpdateUserPropertiesRequest(
          USER_SCOPE.SAML,
          user.username
        );
      } else {
        await httpService.rejectUser(user.id);
      }
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t('features.Settings.CompanySettings.draftModal.header', {
            action: t('common.label.reject')
          })}
          description={t(
            'features.Settings.CompanySettings.draftModal.description',
            {
              draft: t(this.getDraftActionText()),
              action: t('common.label.reject').toLowerCase()
            }
          )}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  discardUserDraft = async () => {
    const isSAMLUser =
      UserUtils.getUserScope(this.state.user) === USER_SCOPE.SAML;
    const userId = this.state.user.id;
    const callback = async () => {
      if (isSAMLUser) {
        await httpService.cancelUpdateUserPropertiesRequest(
          USER_SCOPE.SAML,
          this.state.user.username
        );
      } else {
        await httpService.cancelRequest(userId);
      }
      this.props.history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={'features.UserManagement.User.UserDetail.discardModal.header'}
          description={
            'features.UserManagement.User.UserDetail.discardModal.description'
          }
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  checkForm = callback => () => {
    const payload = this.isCreateFlow()
      ? this.prepareCreateUserPayload()
      : this.prepareUpdateUserPayload();

    const missingItems = this.validateForm(payload);
    this.setState({
      missingItems: missingItems
    });
    if (missingItems.length > 0) {
      browserService.scrollToTop();
    } else {
      callback();
    }
  };

  resetOnboardingToken = async () => {
    const { history } = this.props;
    const callback = async () => {
      await httpService.resetOnboardingToken(this.state.user.id);
      history.push('/ui/company/users');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={
            'features.Settings.CompanySettings.User.UserDetail.resendInvitationModal.header'
          }
          description={
            'features.Settings.CompanySettings.User.UserDetail.resendInvitationModal.modal'
          }
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  prepareCreateUserPayload = () => ({
    email: get(this.state, 'user.email')?.trim(),
    roles: get(this.state, 'user.activeRoleIds')
  });

  prepareUpdateUserPayload = () => ({
    displayName: get(this.state, 'user.displayName'),
    email: get(this.state, 'user.email'),
    staffId: get(this.state, 'user.staffId'),
    contactNumber: get(this.state, 'user.contactNumber'),
    roles: get(this.state, 'user.activeRoleIds'),
    userProperties: this.prepareUserPropertiesPayload()
  });

  prepareUserPropertiesPayload = () => [
    {
      propertyKey: USER_PROPERTY_KEY.ACTION_EMAIL_ENABLED,
      propertyValue: this.state.userProperties.actionEmailEnabled
    },
    {
      propertyKey: USER_PROPERTY_KEY.INFORMATION_EMAIL_ENABLED,
      propertyValue: this.state.userProperties.informationEmailEnabled
    }
  ];

  switchToEdit = subPath => event => {
    const { user } = this.state;
    const userScope = UserUtils.getUserScope(user);
    const userIdentifier =
      userScope === USER_SCOPE.SAML ? user.username : user.id;
    this.props.history.push(
      `/ui/company/users/user/${userScope}/${userIdentifier}/${subPath}`
    );
  };

  onUserRolesSelectChange = roles => {
    const roleIds = roles.map(role => role.value);
    this.setState({
      user: {
        ...(this.state.user && this.state.user),
        activeRoleIds: roleIds
      }
    });
  };

  scrollToFieldLabel = label => () => {
    const errorNotifications = document.getElementsByClassName(
      'dp-notification is-danger'
    );
    let messageHeight = 0;
    if (errorNotifications && errorNotifications[0]) {
      messageHeight = errorNotifications[0].clientHeight;
    }
    browserService.scrollToElementByDataLabel(label, -messageHeight - 20);
  };

  getHeaderStatusLabel = () => {
    const { user, status } = this.state;
    const { current } = this.props;
    const isPending = status && status.includes('PENDING');
    const isActive = get(user, 'status.active', false);

    if (!status) {
      return '';
    } else if (isPending && isActive && userService.canEditUser()) {
      return 'features.Settings.CompanySettings.User.label.pendingOnboard';
    }

    const canExecute = canUserExecuteDraft(current.scopedId, user.status);

    return StatusConversion.getUserManagementStatusAndDraftI18nKey(
      status,
      canExecute
    );
  };

  renderActionButtons = () => {
    const { t, form, current, currentIsSuperAdmin } = this.props;
    const { status, user } = this.state;
    const { id, scope } = this.props.match.params;
    const isSAMLUser = UserUtils.getUserScope(user) === USER_SCOPE.SAML;

    if (userService.canEditUser() === false) {
      return null;
    }
    if (user?.isSuperAdmin && !currentIsSuperAdmin) {
      return null;
    }

    switch (form) {
      case 'create':
        return (
          <ButtonWrapper>
            <CompanySettingsButton
              data-testid="create"
              onClick={this.checkForm(this.createUser)}
            >
              {t('common.button.invite')}
            </CompanySettingsButton>
          </ButtonWrapper>
        );
      case 'view:edit-draft':
      case 'view:edit': {
        const onUpdateClick =
          form === 'view:edit-draft' ? this.updateUserDraft : this.updateUser;
        return (
          <ButtonWrapper>
            <CompanySettingsButton
              onClick={() => {
                this.props.history.push(
                  `/ui/company/users/user/${scope}/${id}`
                );
              }}
              secondary
            >
              {t('common.button.cancel')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="update"
              onClick={this.checkForm(onUpdateClick)}
            >
              {t('common.button.update')}
            </CompanySettingsButton>
          </ButtonWrapper>
        );
      }
      case 'view': {
        const currentScopeId = current.scopedId;
        const createdBy = get(this.state, 'user.status.createdBy');
        const userDraftOriginalId = get(
          this.state,
          'user.draftInfo.originalId',
          null
        );
        const isApprovalActionsAvailable =
          userDraftOriginalId !== currentScopeId &&
          createdBy !== currentScopeId;
        const accountEnabled = get(this.state, 'user.accountEnabled');
        const isUserPendingUpdateInAnyIdentity =
          get(this.state, 'user.draftInfo.draftPending') &&
          !get(
            this.state,
            'user.draftInfo.isDraftRequestedInCurrentIdentity',
            false
          );
        switch (status) {
          case 'PENDING_ONBOARD':
          case 'ACTIVATED': {
            return (
              accountEnabled && (
                <ButtonWrapper>
                  {status === 'PENDING_ONBOARD' &&
                    !isSAMLUser &&
                    !isUserPendingUpdateInAnyIdentity && (
                      <CompanySettingsButton
                        data-testid="resetOnboardingToken"
                        onClick={this.resetOnboardingToken}
                        secondary
                      >
                        {t(
                          'features.UserManagement.User.UserDetail.button.resendInvitation'
                        )}
                      </CompanySettingsButton>
                    )}
                  {!isSAMLUser && !isUserPendingUpdateInAnyIdentity && (
                    <CompanySettingsButton
                      data-testid="deactivate"
                      onClick={this.disableUser}
                      secondary
                    >
                      {t('common.button.removeIdentityAccess')}
                    </CompanySettingsButton>
                  )}
                  {!isUserPendingUpdateInAnyIdentity && (
                    <CompanySettingsButton
                      data-testid="edit"
                      onClick={this.switchToEdit('edit')}
                    >
                      {t('common.button.edit')}
                    </CompanySettingsButton>
                  )}
                </ButtonWrapper>
              )
            );
          }
          case 'ADDED:REJECTED':
          case 'EDITED:REJECTED': {
            if (currentScopeId === createdBy) {
              return (
                <ButtonWrapper>
                  <CompanySettingsButton
                    data-testid="remove"
                    onClick={this.discardUserDraft}
                    secondary
                  >
                    {t('common.button.discard')}
                  </CompanySettingsButton>
                  <CompanySettingsButton
                    data-testid="remove"
                    onClick={this.switchToEdit('edit-draft')}
                  >
                    {t('common.button.update')}
                  </CompanySettingsButton>
                </ButtonWrapper>
              );
            }
            return null;
          }

          case 'RESET:REJECTED':
          case 'REACTIVATED:REJECTED':
          case 'REMOVED:REJECTED': {
            if (currentScopeId === createdBy) {
              return (
                <ButtonWrapper>
                  <CompanySettingsButton
                    data-testid="remove"
                    onClick={this.discardUserDraft}
                    secondary
                  >
                    {t('common.button.discard')}
                  </CompanySettingsButton>
                </ButtonWrapper>
              );
            }
            return null;
          }
          case 'RESET:PENDING':
          case 'REMOVED:PENDING':
          case 'IDENTITY_REMOVED:PENDING':
          case 'REACTIVATED:PENDING':
          case 'EDITED:PENDING':
          case 'ADDED:PENDING': {
            if (isApprovalActionsAvailable) {
              return (
                <ButtonWrapper>
                  <CompanySettingsButton
                    data-testid="reject"
                    onClick={this.rejectUserDraft}
                    secondary
                  >
                    {t('common.button.reject')}
                  </CompanySettingsButton>
                  <CompanySettingsButton
                    data-testid="approve"
                    onClick={this.approverUserDraft}
                  >
                    {t('common.button.verify')}
                  </CompanySettingsButton>
                </ButtonWrapper>
              );
            }
          }
        }
      }
    }
  };

  render() {
    const { t } = this.props;
    const {
      user,
      originalUserName,
      loading,
      disabled,
      missingItems,
      userProperties,
      allUserRoles,
      status
    } = this.state;

    if (loading) {
      return (
        <div className="has-padding">
          <Spinner />
        </div>
      );
    }
    return (
      <Wrapper disabledVerticalPadding>
        <DetailHeader
          title={
            originalUserName ||
            'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.inviteUser'
          }
          status={status}
          statusLabel={this.getHeaderStatusLabel()}
          Avatar={
            originalUserName && (
              <UserAvatar>
                {originalUserName?.charAt(0).toUpperCase()}
              </UserAvatar>
            )
          }
        />
        <NoticeWrapper>
          {user?.draftInfo?.draftPending &&
            !user?.draftInfo?.isDraftRequestedInCurrentIdentity && (
              <HintWrapper>
                <BaseHint
                  message={t(
                    'features.UserManagement.User.label.pendingApprovalInAnotherIdentity'
                  )}
                  showCloseButton={false}
                />
              </HintWrapper>
            )}
          <CompanySettingsHint
            module={MODULE.USER}
            status={status}
            statusObject={user?.status}
            currentScopedId={this.props.current?.scopedId}
            userScopedId={user?.scopedId}
            draftDetails={user?.draftInfo}
          />
          {missingItems.length > 0 && (
            <NotificationBasic
              type="danger"
              className="no-print"
              header={t('common.error.completeAllRequiredFields')}
            >
              {this.state.missingItems.map(item => (
                <li key={item.text}>
                  <u
                    className="is-clickable"
                    onClick={this.scrollToFieldLabel(item.text)}
                  >
                    {t(item.value)}
                  </u>
                  {t(
                    item.type === 'exists'
                      ? 'features.UserManagement.label.itemExists'
                      : 'features.UserManagement.label.invalidItem'
                  )}
                </li>
              ))}
            </NotificationBasic>
          )}
        </NoticeWrapper>
        {disabled ? (
          <UserProfile
            user={user}
            showSettings={false}
            showLoginData={false}
            languageDisabled
          />
        ) : (
          <UserProfileForm
            user={user}
            missingItems={missingItems}
            onInputChange={value => onInputChange.bind(this, value)}
            onValueChange={value => onValueChange.bind(this, value)}
            onUserRolesSelectChange={this.onUserRolesSelectChange}
            allUserRoles={allUserRoles}
            userProperties={userProperties}
            createFlow={this.isCreateFlow()}
          />
        )}
        <div className="no-print">{this.renderActionButtons()}</div>
      </Wrapper>
    );
  }
}

const UserAvatar = styled.div`
  position: absolute;
  width: 156px;
  height: 156px;
  background-color: #b1d1fe;
  border-radius: 50%;
  top: 32px;
  right: 90px;
  font-size: 80px;
  line-height: 156px;
  text-align: center;
  color: #002355;
  font-weight: bold;
`;

const mapStateToProps = (state, props) => ({
  current: state.user.currentUser,
  userRoleList: state.user.userRoleList,
  currentIsSuperAdmin: isSuperAdminSelector(state),
  currentIdentity: currentIdentitySelector(state)
});

const mapDispatchToProps = {
  fetchUserRoleList
};

export default compose(
  withRouter,
  withTranslation(),
  connect(mapStateToProps, mapDispatchToProps)
)(UserDetail);

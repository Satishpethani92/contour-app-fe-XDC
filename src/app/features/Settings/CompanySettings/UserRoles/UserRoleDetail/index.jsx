import { compose } from '@reduxjs/toolkit';
import Notification from 'Components/Common/notification/Notification';
import NotificationBasic from 'Components/Common/notification/NotificationBasic';
import Spinner from 'Components/Common/Spinner';
import { StatusConversion } from 'Convert';
import { onCheckboxChange, onInputChange } from 'Decorators';
import { get } from 'lodash';
import { EnumPipe } from 'Pipes';
import React from 'react';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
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
import styled, { css } from 'styled-components';

import { fetchUserRoleList } from 'src/appv2/modules/user';
import { isDCEnabledSelector } from 'src/appv2/modules/identity';
import { PRODUCT } from '../../../../../../appv2/constant/Product';
import modalService from '../../../../../services/modal.service';
import UserManagementUtils from '../../../../../utils/UserManagementUtils';
import { Section, StyledInput } from '../../../components/Elements';
import CompanySettingsButton from '../../components/CompanySettingsButton';
import CompanySettingsConfirmationModal from '../../components/CompanySettingsConfirmationModal';
import CompanySettingsHint, {
  MODULE
} from '../../components/CompanySettingsHint';
import DetailHeader from '../../components/DetailHeader';
import { Title, Wrapper } from '../../components/Elements';
import FeatureToggle from 'src/appv2/featureToggle';

const TAB_STATUS = {
  Details: 'Details',
  Users: 'Users'
};

class UserRoleDetail extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,

      current: null,
      userRole: null,
      status: '',
      formTitle:
        this.props.form === 'create'
          ? 'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.createUserRole'
          : '',

      businessAccessOptions: ['READ', 'CREATE', 'CHECK', 'APPROVE'],
      productAccessOptions: [],

      form: this.props.form || 'view',
      previousForm: null,
      disabled: true,
      callback: null,
      missingItems: [],

      error: null,
      selectedTab: TAB_STATUS.Details
    };
  }

  async componentDidMount() {
    const id = this.props.match.params.id;

    try {
      const current = await httpService.getUserInfo();
      const userRole = id
        ? await userManagementService.getUserRoleById(id)
        : null;
      const disabled = this.state.form === 'view';

      this.setState({
        current,
        userRole,
        disabled,
        loading: false,
        status: userRole?.metadata?.status || '',
        formTitle: userRole?.name,
        productAccessOptions: [
          ...(this.props.isDCEnabled
            ? [PRODUCT.DC_IMPORT, PRODUCT.DC_EXPORT]
            : [])
        ]
      });
    } catch (e) {
      Logger.error(e);
      this.setState({
        error: e,
        loading: false
      });
    }
  }

  eraseError = () => {
    this.setState({ error: null });
  };

  prepareProductAccessPayload = () => {
    const productAccesses = get(this.state, 'userRole.productAccess', []);

    // make sure user has essDocs if DC_IMPORT or DC_EXPORT is granted.
    if (
      productAccesses.includes(PRODUCT.DC_IMPORT) ||
      productAccesses.includes(PRODUCT.DC_EXPORT)
    ) {
      if (!productAccesses.includes(PRODUCT.ESSDOCS)) {
        return [...productAccesses, PRODUCT.ESSDOCS];
      } else {
        return productAccesses;
      }
    } else {
      return productAccesses.filter(product => product !== PRODUCT.ESSDOCS);
    }
  };

  preparePayload = () => {
    return {
      ldapGroup: get(this.state, 'userRole.ldapGroup'),
      name: get(this.state, 'userRole.name'),
      entityAccess: userService.identity,
      productAccess: this.prepareProductAccessPayload(),
      businessAccess: get(this.state, 'userRole.businessAccess', []),
      reportingAccess: get(this.state, 'userRole.reportingAccess', [])
    };
  };

  validatePayload = payload => {
    let missingItems = [];
    const { t } = this.props;
    if (!payload.name) {
      missingItems.push({
        text: 'name',
        value: t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.roleDetails'
        )
      });
    }
    return missingItems;
  };

  createUserRole = async () => {
    const payload = this.preparePayload();

    try {
      await httpService.createUserRole(payload);
      this.props.history.push('/ui/company/user-roles');
    } catch (e) {
      Logger.error(e);
      this.setState({ error: e });
    }
  };

  deactivateUserRole = async () => {
    const { t } = this.props;
    const id = get(this.state, 'userRole.id');
    const callback = async () => {
      await httpService.disableUserRole(id);
      this.props.history.push('/ui/company/user-roles');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t(
            'features.Settings.CompanySettings.UserRole.UserRoleDetail.deactivationModal.header'
          )}
          description={
            'features.Settings.CompanySettings.UserRole.UserRoleDetail.deactivationModal.description'
          }
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  activateUserRole = async () => {
    const { t } = this.props;
    const id = get(this.state, 'userRole.id');
    const callback = async () => {
      await httpService.enableUserRole(id);
      this.props.history.push('/ui/company/user-roles');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t(
            'features.Settings.CompanySettings.UserRole.UserRoleDetail.activationModal.header'
          )}
          description={
            'features.Settings.CompanySettings.UserRole.UserRoleDetail.activationModal.description'
          }
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  updateUserRole = () => {
    const { t } = this.props;
    const id = get(this.state, 'userRole.id');
    const payload = this.preparePayload();

    const callback = async () => {
      await httpService.editUserRole(id, payload);
      this.props.history.push('/ui/company/user-roles');
    };

    modalService.launchModal(({ closeModal }) => {
      return (
        <CompanySettingsConfirmationModal
          header={t('features.Settings.updateModal.header')}
          description={'features.Settings.updateModal.description'}
          closeModal={closeModal}
          onConfirmClick={callback}
        />
      );
    });
  };

  approveUserRoleDraft = () => {
    const { t } = this.props;
    const id = get(this.state, 'userRole.id');
    const callback = async () => {
      await httpService.approveUserRole(id);
      this.props.fetchUserRoleList();
      this.props.history.push('/ui/company/user-roles');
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

  rejectUserRoleDraft = () => {
    const { t } = this.props;
    const id = get(this.state, 'userRole.id');
    const callback = async () => {
      await httpService.rejectUserRole(id);
      this.props.history.push('/ui/company/user-roles');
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

  getDraftActionText = () => {
    switch (this.state.status) {
      case 'EDITED:PENDING':
        return 'features.UserManagement.User.label.theChanges';
      case 'ADDED:PENDING':
        return 'features.UserManagement.User.label.theUserRoleCreation';
      case 'REMOVED:PENDING':
        return 'features.UserManagement.User.label.theDeactivation';
    }
  };

  setPreviewCallback = callback => event => {
    const payload = this.preparePayload();
    const missingItems = this.validatePayload(payload);
    this.setState({
      missingItems: missingItems
    });
    if (missingItems.length > 0) {
      browserService.scrollToTop();
    } else {
      this.setState({
        form: 'preview',
        previousForm: this.state.form,
        disabled: true,
        callback
      });
    }
  };

  scrollToFieldLabel(label) {
    const errorNotifications = document.getElementsByClassName(
      'dp-notification is-danger'
    );
    let messageHeight = 0;
    if (errorNotifications && errorNotifications[0]) {
      messageHeight = errorNotifications[0].clientHeight;
    }
    browserService.scrollToElementByDataLabel(label, -messageHeight - 20);
  }

  cancelPreview = () => {
    this.setState({
      form: this.state.previousForm,
      previousForm: null,
      disabled: this.state.previousForm === 'view',
      callback: null
    });
  };

  switchToEdit = subPath => event => {
    const userRoleId = this.state.userRole.id;
    if (userRoleId) {
      this.props.history.push(
        `/ui/company/user-roles/role/${userRoleId}/${subPath}`
      );
    }
  };

  onTabClick = selectedTab => event => {
    this.setState({ selectedTab });
  };

  getHeaderStatusLabel = () => {
    const { status, current, userRole } = this.state;

    if (!status) {
      return '';
    }

    const canExecute = canUserExecuteDraft(current.scopedId, userRole.status);

    return StatusConversion.getUserManagementStatusAndDraftI18nKey(
      status,
      canExecute
    );
  };

  renderActionButtons = () => {
    const { t } = this.props;
    const { form, callback, status, userRole } = this.state;
    const id = this.props.match.params.id;

    const isIdentityAdmin = userRole && userRole.isIdentityAdmin;

    if (userService.canEditUserRole() === false) {
      return null;
    }

    switch (form) {
      case 'preview':
        return (
          <div className="dp-action-row dp-buttons">
            <CompanySettingsButton
              data-testid="cancelPreview"
              onClick={this.cancelPreview}
              secondary
            >
              {t('common.button.cancel')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="submitUserRole"
              onClick={callback}
            >
              {t('common.button.confirm')}
            </CompanySettingsButton>
          </div>
        );
      case 'create':
        return (
          <div className="dp-action-row dp-buttons">
            <CompanySettingsButton
              data-testid="preview"
              onClick={this.setPreviewCallback(this.createUserRole)}
            >
              {t('common.button.preview')}
            </CompanySettingsButton>
          </div>
        );
      case 'view:edit':
      case 'view:edit-draft': {
        const onUpdateClick = this.updateUserRole;
        return (
          <div className="dp-action-row dp-buttons">
            <CompanySettingsButton
              data-testid="cancel"
              onClick={() => {
                this.props.history.push(`/ui/company/user-roles/role/${id}`);
              }}
              secondary
            >
              {t('common.button.cancel')}
            </CompanySettingsButton>
            <CompanySettingsButton
              data-testid="update"
              onClick={this.setPreviewCallback(onUpdateClick)}
            >
              {t('common.button.update')}
            </CompanySettingsButton>
          </div>
        );
      }
      case 'view': {
        const scopedId = get(this.state, 'current.scopedId');
        const createdBy = get(this.state, 'userRole.status.createdBy');
        switch (status) {
          case 'ACTIVATED': {
            return (
              <div className="dp-action-row dp-buttons">
                {!isIdentityAdmin && (
                  <CompanySettingsButton
                    data-testid="deactivate"
                    onClick={this.deactivateUserRole}
                    secondary
                  >
                    {t('common.button.deactivate')}
                  </CompanySettingsButton>
                )}
                <CompanySettingsButton
                  data-testid="edit"
                  onClick={this.switchToEdit('edit')}
                >
                  {t('common.button.edit')}
                </CompanySettingsButton>
              </div>
            );
          }
          case 'ADDED:REJECTED':
          case 'EDITED:REJECTED':
          case 'REACTIVATED:REJECTED':
          case 'REMOVED:REJECTED':
          case 'REACTIVATED:PENDING':
          case 'REMOVED:PENDING':
          case 'EDITED:PENDING':
          case 'ADDED:PENDING': {
            if (scopedId !== createdBy) {
              return (
                <div className="dp-action-row dp-buttons">
                  <CompanySettingsButton
                    data-testid="reject"
                    onClick={this.rejectUserRoleDraft}
                    secondary
                  >
                    {t('common.button.reject')}
                  </CompanySettingsButton>
                  <CompanySettingsButton
                    data-testid="approve"
                    onClick={this.approveUserRoleDraft}
                  >
                    {t('common.button.verify')}
                  </CompanySettingsButton>
                </div>
              );
            }
            return null;
          }
          case 'DEACTIVATED': {
            return (
              <div className="dp-action-row dp-buttons">
                <CompanySettingsButton
                  data-testid="activate"
                  onClick={this.activateUserRole}
                >
                  {t('common.button.activate')}
                </CompanySettingsButton>
              </div>
            );
          }
        }
      }
    }
  };

  render() {
    if (this.state.loading) {
      return (
        <div className="has-padding">
          <Spinner />
        </div>
      );
    }

    const { t, form } = this.props;
    const { selectedTab, userRole, formTitle, status } = this.state;
    const inputPlaceholder = this.state.disabled ? '-' : '';

    const isUserRoleNameMissing = !!this.state.missingItems.find(
      el => el.text === 'name'
    );

    const isIdentityAdmin = userRole && userRole.isIdentityAdmin;

    return (
      <Wrapper disabledVerticalPadding>
        <DetailHeader
          title={
            form === 'create'
              ? 'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.createUserRole'
              : UserManagementUtils.formatAccountRoleName(formTitle)
          }
          status={status}
          statusLabel={this.getHeaderStatusLabel()}
        />
        {FeatureToggle.USER_ROLE_LINKED_USER_TAB && form !== 'create' && (
          <div>
            <Tab
              isSelected={selectedTab === TAB_STATUS.Details}
              onClick={this.onTabClick(TAB_STATUS.Details)}
            >
              {t(
                'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.details'
              )}
            </Tab>
            <Tab
              isSelected={selectedTab === TAB_STATUS.Users}
              onClick={this.onTabClick(TAB_STATUS.Users)}
            >
              {t(
                'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.users'
              )}
            </Tab>
          </div>
        )}
        <NoticeWrapper className="dp-notification-container">
          <CompanySettingsHint
            module={MODULE.USER_ROLE}
            status={status}
            statusObject={userRole?.status}
            currentScopedId={this.state.current?.scopedId}
          />
          {this.state.error && (
            <Notification type="danger" className="no-print">
              {get(this.state, 'error.message')}
            </Notification>
          )}
          {this.state.missingItems.length > 0 && (
            <NotificationBasic
              type="danger"
              className="no-print"
              header={
                <div className="title">
                  {t(
                    'features.UserManagement.UserRole.UserRoleDetail.text.failToCreateUserRole'
                  )}
                </div>
              }
            >
              <ul className="lc-form-error-list">
                {this.state.missingItems.map(item => (
                  <li key={item.text}>
                    <u
                      className="is-clickable"
                      onClick={this.scrollToFieldLabel.bind(this, item.text)}
                    >
                      {item.value}
                    </u>
                    {t('features.UserManagement.label.invalidItem')}
                  </li>
                ))}
              </ul>
            </NotificationBasic>
          )}
        </NoticeWrapper>
        <Section>
          <Title>
            {t(
              'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.roleDetails'
            )}
          </Title>
          <div>
            <div className="lc-form-row">
              <div className="vt-col is-5">
                <label className="lc-form-label" data-label="name">
                  {t('features.UserManagement.label.userRoleName')}
                  {isUserRoleNameMissing && <AlertIcon />}
                </label>
                <StyledInput
                  type="text"
                  className="lc-form-input"
                  disabled={this.state.disabled || isIdentityAdmin}
                  value={UserManagementUtils.formatAccountRoleName(
                    get(this.state, 'userRole.name')
                  )}
                  onChange={
                    !isIdentityAdmin
                      ? onInputChange.bind(this, 'userRole.name')
                      : null
                  }
                  shouldHighlight={isUserRoleNameMissing}
                />
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-5">
                <label className="lc-form-label">
                  {t(
                    'features.UserManagement.UserRole.UserRoleDetail.label.mapToLDAPGroup'
                  )}
                </label>
                <input
                  type="text"
                  className="lc-form-input"
                  disabled={this.state.disabled}
                  value={
                    get(this.state, 'userRole.ldapGroup') || inputPlaceholder
                  }
                  onChange={onInputChange.bind(this, 'userRole.ldapGroup')}
                ></input>
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-3">
                <label className="lc-form-label">
                  {t(
                    'features.UserManagement.UserRole.UserRoleDetail.label.product'
                  )}
                </label>
                <div>
                  {this.state.productAccessOptions.map(
                    (productAccess, index) => {
                      const id = `PRODUCT_${productAccess}`;
                      return (
                        <label htmlFor={id} className="vt-checkbox" key={index}>
                          <input
                            type="checkbox"
                            name={productAccess}
                            value={productAccess}
                            id={id}
                            disabled={this.state.disabled || isIdentityAdmin}
                            checked={get(
                              this.state,
                              'userRole.productAccess',
                              []
                            ).includes(productAccess)}
                            onChange={
                              !isIdentityAdmin
                                ? onCheckboxChange.bind(
                                    this,
                                    'userRole.productAccess'
                                  )
                                : null
                            }
                          ></input>
                          <span className="is-text-sm">
                            {t(EnumPipe.convert(productAccess))}
                          </span>
                        </label>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-3">
                <label className="lc-form-label">
                  {t('features.UserManagement.label.businessTransactions')}
                </label>
                <div>
                  {this.state.businessAccessOptions.map(
                    (businessAccess, index) => {
                      const id = `BUSINESS_${businessAccess}`;
                      return (
                        <label htmlFor={id} className="vt-checkbox" key={index}>
                          <input
                            type="checkbox"
                            name={businessAccess}
                            value={businessAccess}
                            id={id}
                            disabled={this.state.disabled || isIdentityAdmin}
                            checked={get(
                              this.state,
                              'userRole.businessAccess',
                              []
                            ).includes(businessAccess)}
                            onChange={
                              !isIdentityAdmin
                                ? onCheckboxChange.bind(
                                    this,
                                    'userRole.businessAccess'
                                  )
                                : null
                            }
                          ></input>
                          <span className="is-text-sm">
                            {t(EnumPipe.convert(businessAccess))}
                          </span>
                        </label>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </div>
        </Section>
        <Section className="dp-action no-print">
          {this.renderActionButtons()}
        </Section>
      </Wrapper>
    );
  }
}

const Tab = styled.div`
  display: inline-block;
  width: 50%;
  font-size: 12px;
  padding: 12px 0;
  text-align: center;
  font-weight: bold;
  color: #afafaf;
  background-color: #eeeeee;
  cursor: pointer;

  :first-child {
    border-radius: 0 0 8px 0;
  }

  :last-child {
    border-radius: 0 0 0 8px;
  }

  ${props =>
    props.isSelected &&
    css`
      color: #002355;
      background-color: white;
    `}
`;

const AlertWrapper = styled.div`
  position: absolute;
  top: 0px;
  right: 12px;
  font-size: 10px;
  line-height: 10px;
  background-color: #f26363;
  color: white;
  padding: 2px 3px;
  border-radius: 9px;
`;
const AlertIcon = () => {
  return (
    <AlertWrapper>
      <SVG
        src="/assets/svgs/alert.svg"
        className="icon ion-android-alert"
        data-tip="placeholder"
      />
    </AlertWrapper>
  );
};

const NoticeWrapper = styled.div`
  margin: 0 16px;
`;

const mapStateToProps = state => ({
  isDCEnabled: isDCEnabledSelector(state)
});
const mapDispatchToProps = {
  fetchUserRoleList
};

export default compose(
  withRouter,
  withTranslation(),
  connect(mapStateToProps, mapDispatchToProps)
)(UserRoleDetail);

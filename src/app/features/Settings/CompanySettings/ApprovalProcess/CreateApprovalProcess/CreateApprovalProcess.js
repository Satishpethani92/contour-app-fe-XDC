import React, { createRef } from 'react';
import {
  NoticeWrapper,
  SectionSeparator,
  Title,
  Wrapper
} from '../../components/Elements';
import { FieldData, Section } from '../../../components/Elements';
import DetailHeader from '../../components/DetailHeader';

import UserManagementUtils from 'src/app/utils/UserManagementUtils';
import { toast } from '@contour/ui-templates/components';
import { httpService, userManagementService, Logger } from 'src/app/services';
import { Product } from 'src/types';
import styled, { css } from 'styled-components';
import { withRouter } from 'react-router-dom';
import { compose } from '@reduxjs/toolkit';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import Spinner from 'Components/Common/Spinner';
import { StatusConversion } from 'Convert';
import { canUserExecuteDraft } from 'src/appv2/utils/api/utils';
import { fetchUserRoleList } from 'src/appv2/modules/user';
import { isDCEnabledSelector } from 'src/appv2/modules/identity';
import { StyledInput } from '../../../components/Elements';
import { StyledSelect } from 'src/app/features/DP/components/Overview/components/Elements';
import { colors } from 'src/app/ui/components/Variables';
import CompanySettingsButton from '../../components/CompanySettingsButton';
import { get } from 'lodash';
import { browserService } from 'src/app/services';
import SVG from 'react-inlinesvg';
import NotificationBasic from 'src/app/components/Common/notification/NotificationBasic';
import Notification from 'src/app/components/Common/notification/Notification';
import { CURRENCIES } from 'Services';
const TAB_STATUS = {
  Details: 'Details',
  Users: 'Users'
};

const Container = styled.div`
  max-width: 100% !important;
`;

class CreateApprovalProcess extends React.Component {
  constructor(props) {
    super(props);
    this.wrapperRef = createRef();
    this.makerStepElement = { id: 0, level: 1, minApprovals: 1, roles: [] };
    this.state = {
      loading: true,
      name: '',
      type: '',
      minRange: null,
      maxRange: null,
      stepList: [],
      current: null,

      userRole: null,
      userRoleList: [],
      priceRangeValidationErrorState: false,
      minMoreThanMax: false,
      status: '',
      formTitle:
        this.props.form === 'create'
          ? 'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.createUserRole'
          : '',
      businessAccessOptions: ['READ', 'CREATE', 'CHECK', 'APPROVE'],
      productAccessOptions: [],

      form: this.props.form || 'view',
      previousForm: null,
      disabled: false,
      callback: null,
      missingItems: [],
      currency: 'USD',

      error: { label: '', value: null },
      selectedTab: TAB_STATUS.Details
    };
  }
  async componentDidMount() {
    const queryParams = new URLSearchParams(this.props.location.search);
    const type =
      queryParams.get('type') === 'ImportDc'
        ? Product.DC_IMPORT
        : Product.DC_EXPORT;

    try {
      const current = await httpService.getUserInfo();
      const userRole = 'User_Role';
      const userRoleList = await userManagementService.getAllUserRoles();
      const makerRole = userRoleList.find(
        userRole =>
          userRole.businessAccess.includes('CREATE') &&
          userRole.businessAccess.includes('READ')
      );
      const defaultMakerRole = await httpService.DefaultMakerRole(type);
      const makerRoleId = defaultMakerRole ? defaultMakerRole : makerRole;
      const disabled =
        this.state.form === 'view' || this.state.form === 'preview';
      this.setState({
        current,
        userRole,
        type,
        userRoleList,
        disabled: disabled,
        stepList: [{ ...this.makerStepElement, roles: makerRoleId }],
        loading: false,
        formTitle: userRole?.name,
        productAccessOptions: [
          ...(this.props.isDCEnabled
            ? [Product.DC_IMPORT, Product.DC_EXPORT]
            : [])
        ]
      });
    } catch (e) {
      Logger.error(e);
      this.setState({
        error: { label: 'getApprovalProcessData', value: e },
        loading: false
      });
    }
  }

  getHeaderStatusLabel() {
    const { status, current, userRole } = this.state;

    if (!status) {
      return '';
    }

    const canExecute = canUserExecuteDraft(current.scopedId, userRole.status);

    return StatusConversion.getUserManagementStatusAndDraftI18nKey(
      status,
      canExecute
    );
  }
  preparePayload = () => {
    return {
      minAmount: get(this.state, 'minRange'),
      maxAmount: get(this.state, 'maxRange'),
      approvalProcessName: get(this.state, 'name'),
      steps: get(this.state, 'stepList'),
      productAccess: get(this.state, 'type'),
      currencyCode: this.state.currency
    };
  };

  validatePayload = payload => {
    let missingItems = [];
    const { t } = this.props;
    let missingValues = new Set();
    const addMissingItem = (text, value) => {
      if (!missingValues.has(value)) {
        missingItems.push({ text, value });
        missingValues.add(value);
      }
    };
    if (!payload.approvalProcessName) {
      addMissingItem(
        'name',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.approvalProcessName'
        )
      );
    }
    if (payload.minAmount < 0) {
      addMissingItem(
        'minAmount',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.minAmount'
        )
      );
    }
    if (payload.maxAmount < 0) {
      addMissingItem(
        'name',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.maxAmount'
        )
      );
    }
    if (payload.minAmount === null) {
      addMissingItem(
        'minAmount',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.minAmount'
        )
      );
    }

    if (payload.maxAmount === null) {
      addMissingItem(
        'maxAmount',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.maxAmount'
        )
      );
    }
    if (
      this.state.priceRangeValidationErrorState ||
      this.state.minMoreThanMax
    ) {
      addMissingItem(
        'priceRange',
        t(
          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.priceRange'
        )
      );
    }
    payload.steps.forEach(step => {
      // Check for 'roles' array presence and non-empty
      if (!step.roles || step.roles.length === 0) {
        addMissingItem(
          'priceRange',
          t(
            'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.missingStepRole'
          )
        );
      }

      // Check for 'minApprovals' in each step
      if (step.minApprovals === null && step.level !== 1) {
        addMissingItem(
          'priceRange',
          t(
            'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.minApprovals'
          )
        );
      }
      if (step.minApprovals <= 0) {
        addMissingItem(
          'priceRange',
          t(
            'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.minApprovals'
          )
        );
      }
    });
    //check for last role->approve permission
    if (payload.steps.length > 1) {
      let lastStep = payload.steps[payload.steps.length - 1];
      let hasApproverBusinessAccess = this.checkRolePermissions(
        lastStep.roles,
        'APPROVE'
      );
      if (lastStep.roles.length >= 1 && !hasApproverBusinessAccess) {
        addMissingItem(
          'priceRange',
          t(
            'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.lastApproverPermissionMissing'
          )
        );
      }
    }
    return missingItems;
  };

  createApprovalProcess = async () => {
    const payload = this.preparePayload();
    const { t } = this.props;
    const queryParams = new URLSearchParams(this.props.location.search);
    this.setState({ loading: true });
    try {
      await httpService.createApprovalProcess(payload);
      this.setState({ loading: false });
      toast.success({
        title: t('common.text.ApprovalProcess.Create.Request.Send.success', {
          context: `success`
        })
      });
      this.props.history.push(
        '/ui/company/approval-process/' + `${queryParams.get('type')}`
      );
    } catch (e) {
      Logger.error(e);
      const errorMessage =
        e.response?.data?.message ||
        e.message ||
        'An unexpected error occurred';
      toast.error({ title: errorMessage }, { context: 'error' });
    } finally {
      this.setState({ loading: false });
    }
  };

  setPreviewCallback = callback => () => {
    const payload = this.preparePayload();
    const missingItems = this.validatePayload(payload);
    this.setState({
      missingItems: missingItems
    });
    if (missingItems.length > 0) {
      browserService.scrollTopRef(this.wrapperRef.current);
    } else {
      this.setState({
        form: 'preview',
        previousForm: this.state.form,
        disabled: true,
        callback
      });
    }
  };
  onUserRolesSelectChange = (stepId, roles) => {
    const roleIds = roles.map(role => role.value);
    this.setState(prevState => {
      const updatedStepList = prevState.stepList.map(step => {
        if (step.id === stepId) {
          return { ...step, roles: roleIds };
        }
        return step;
      });
      return { stepList: updatedStepList };
    });
  };
  onMinApprovalsInputChange = (value, stepId) => {
    this.setState(prevState => {
      const updatedSteps = prevState.stepList.map(step => {
        if (step.id === stepId) {
          return { ...step, minApprovals: Number(value) };
        }
        return step;
      });
      return { stepList: updatedSteps };
    });
  };
  cancelPreview = () => {
    this.setState({
      form: this.state.previousForm,
      previousForm: null,
      disabled: this.state.previousForm === 'view',
      callback: null
    });
  };
  convertRoleIdToRoleName(roleIdList) {
    const roleNameList = roleIdList.map(roleId => {
      const role = this.state.userRoleList.find(item => item.id === roleId);
      return role ? role.name : null;
    });

    return roleNameList;
  }
  checkRolePermissions(roleIdList, permission) {
    return roleIdList.some(roleId => {
      const role = this.state.userRoleList.find(item => item.id === roleId);
      return role?.businessAccess?.includes(permission);
    });
  }
  renderFieldData(step) {
    const roleNames = this.convertRoleIdToRoleName(step.roles);
    const displayRoleNames =
      roleNames.length > 1 ? roleNames.join(', ') : roleNames.join('');

    return <FieldData>{displayRoleNames}</FieldData>;
  }

  renderSelectComponent(userRoleList, step) {
    const { type } = this.state;
    return (
      <StyledSelect
        options={userRoleList
          .filter(
            role =>
              role.status.active &&
              role.roleEnabled &&
              !role.businessAccess.includes('CREATE') &&
              role.productAccess.includes(type)
          )
          .map(role => ({ value: role.id, label: role.name }))}
        value={step.roles}
        onChange={selectedRoles =>
          this.onUserRolesSelectChange(step.id, selectedRoles)
        }
        shouldHighlight={false}
        isMulti
      />
    );
  }
  renderUserRoleList(step) {
    const { userRoleList, disabled } = this.state;
    const { t } = this.props;
    return (
      <>
        <div
          className="vt-col is-10"
          style={{
            display: 'grid',
            gap: '0rem',
            gridTemplateColumns: '4fr 3fr',
            marginTop: '1rem',
            marginBottom: '1.5rem'
          }}
        >
          <div
            style={{ width: '90%', display: 'flex', flexDirection: 'column' }}
          >
            <label>
              {step.level === 1
                ? t('common.label.UserRolesAsCreator')
                : t('common.label.UserRolesAsApprover')}
            </label>
            {disabled
              ? this.renderFieldData(step)
              : step.level === 1
              ? this.renderFieldData(step)
              : this.renderSelectComponent(userRoleList, step)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label>{t('common.label.minApprovers')}</label>
            {step.level == 1 ? (
              <FieldData>{step.minApprovals}</FieldData>
            ) : (
              <input
                type="number"
                className="lc-form-input"
                style={{ width: '60%' }}
                disabled={disabled}
                value={step?.minApprovals}
                onChange={event =>
                  this.onMinApprovalsInputChange(event.target.value, step.id)
                }
              />
            )}
          </div>
        </div>
      </>
    );
  }

  renderActionButtons = () => {
    const { t } = this.props;
    const { form, callback } = this.state;

    switch (form) {
      case 'preview':
        return (
          <div className="dp-action-row dp-buttons">
            <CompanySettingsButton
              data-testid="cancelPreview"
              onClick={this.cancelPreview}
              secondary
            >
              {t('common.button.close')}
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
              onClick={this.setPreviewCallback(this.createApprovalProcess)}
            >
              {t('common.button.preview')}
            </CompanySettingsButton>
          </div>
        );
    }
  };
  onDeleteStepClick(stepId) {
    this.setState(prevState => {
      const updatedSteps = prevState.stepList.filter(
        step => step.id !== stepId
      );
      const newStepList = updatedSteps.map((step, index) => ({
        ...step,
        id: index,
        level: index + 1
      }));
      return { stepList: newStepList };
    });
  }
  addOneStep() {
    const lastStep = this.state.stepList[this.state.stepList.length - 1];
    const newStep = {
      id: lastStep.id + 1,
      level: lastStep.level + 1,
      minApprovals: null,
      roles: []
    };
    this.setState(prevState => ({
      stepList: [...prevState.stepList, newStep]
    }));
  }
  renderAPStepList = () => {
    const { t } = this.props;
    const { disabled } = this.state;
    return (
      <>
        {this.state.stepList.map(item => {
          return (
            <div key={item.id}>
              <SectionSeparator />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '1rem'
                }}
              >
                <label style={{ gap: '10px', display: 'flex' }}>
                  <span className="lc-form-label">
                    {t('features.Settings.CompanySettings.button.Step')}
                  </span>
                  <span className="lc-form-label">{item?.level}</span>
                </label>
                {item.level !== 1 && !disabled && (
                  <button
                    className="vt-btn is-small is-pure"
                    onClick={() => this.onDeleteStepClick(item.id)}
                  >
                    {t('common.button.delete')}
                  </button>
                )}
              </div>
              <div>{this.renderUserRoleList(item)}</div>
            </div>
          );
        })}
      </>
    );
  };

  renderValueRange = () => {
    const { t } = this.props;
    const { priceRangeValidationErrorState, disabled } = this.state;
    return (
      <div style={{}} className="">
        <label className="lc-form-label">
          {t(
            'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.ValueRange'
          )}
        </label>
        <NumberInputFieldApprovalProcess data-label="priceRange">
          <StyledInput
            type="number"
            className="lc-form-input"
            data-label="minAmount"
            disabled={disabled}
            value={this.state.minRange}
            onChange={event => {
              this.updatePriceRange('Min', event.target.value);
            }}
            onKeyDown={event => {
              // Prevent entry of '-' character
              if (event.key === '-') {
                event.preventDefault();
              }
            }}
            placeholder={t('common.label.minimum')}
            shouldHighlight={priceRangeValidationErrorState}
          ></StyledInput>
          <StyledInput
            type="number"
            className="lc-form-input"
            data-label="maxAmount"
            disabled={disabled}
            value={this.state.maxRange}
            onChange={event => {
              this.updatePriceRange('Max', event.target.value);
            }}
            onKeyDown={event => {
              // Prevent entry of '-' character
              if (event.key === '-') {
                event.preventDefault();
              }
            }}
            placeholder={t('common.label.maximum')}
            shouldHighlight={priceRangeValidationErrorState}
          ></StyledInput>
        </NumberInputFieldApprovalProcess>
      </div>
    );
  };
  onCurrencyChange = async event => {
    const currencyValue = event.target.value;
    const { minRange, maxRange } = this.state;
    let priceRangeValidationCheckBoolean = await this.validatePriceRange(
      minRange,
      maxRange,
      currencyValue
    );
    this.setState({
      priceRangeValidationErrorState: !priceRangeValidationCheckBoolean
    });
    this.setState({ currency: currencyValue });
  };
  renderCurrency = () => {
    const { t } = this.props;
    let { currency, disabled } = this.state;
    return (
      <div style={{ alignContent: 'space-between' }} className="vt-col is-2">
        <label
          className="lc-form-label"
          style={{ alignSelf: 'flex-start', marginTop: '0px' }}
        >
          {t('common.LcForm.label.selectedCurrency')}
        </label>
        <select
          style={{
            height: '40px',
            alignSelf: 'flex-end',
            padding: '5px 5px',
            border: 'solid 1px #eeeeee',
            borderRadius: '4px',
            marginTop: '7px'
          }}
          disabled={disabled}
          value={currency}
          onChange={this.onCurrencyChange}
        >
          {CURRENCIES.map(type => (
            <option key={type} style={{ padding: '10px 10px' }} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    );
  };

  addStepButton() {
    const { t } = this.props;
    return (
      <>
        <SectionSeparator />
        <button
          style={{ color: colors.primaryBlue }}
          onClick={() => this.addOneStep()}
          data-label="priceRange,lastStepRole"
        >
          {t('common.button.addApprover')}
        </button>
        <SectionSeparator />
      </>
    );
  }

  async validatePriceRange(minRange, maxRange, currency) {
    let productAccess = this.state.type;
    let min_amount = minRange;
    let max_amount = maxRange;

    try {
      let validationBoolean = await httpService.validRange(
        productAccess,
        currency,
        min_amount,
        max_amount
      );
      return validationBoolean;
    } catch (e) {
      Logger.error(e);
      this.setState({
        error: { label: 'validRange', value: e },
        loading: false
      });
    }
  }
  updatePriceRange = async (fieldType, value) => {
    const { currency } = this.state;
    this.setState(
      prevState => {
        const newState = {
          ...prevState,
          [fieldType === 'Min' ? 'minRange' : 'maxRange']: Number(value)
        };
        return newState;
      },
      async () => {
        const { minRange, maxRange } = this.state;
        if (minRange !== null && maxRange !== null) {
          if (maxRange > minRange) {
            this.setState({ minMoreThanMax: false });
            const priceRangeValidationCheckBoolean =
              await this.validatePriceRange(minRange, maxRange, currency);
            this.setState({
              priceRangeValidationErrorState: !priceRangeValidationCheckBoolean
            });
          } else {
            this.setState({ minMoreThanMax: true });
          }
        }
      }
    );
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

  handleNameInputChange(value) {
    this.setState(prevState => ({
      ...prevState,
      name: value
    }));
  }
  render() {
    if (this.state.loading) {
      return (
        <div className="has-padding">
          <Spinner />
        </div>
      );
    }

    const { t, form } = this.props;
    const {
      formTitle,
      status,
      type,
      disabled,
      priceRangeValidationErrorState
    } = this.state;
    const isAPNameMissing = !!this.state.missingItems.find(
      el => el.text === 'name'
    );
    const isValueRangeMissing = !!this.state.missingItems.find(
      el => el.text === 'maximum value' || el.text === 'minimum value'
    );

    return (
      <Wrapper ref={this.wrapperRef} disabledVerticalPadding>
        <DetailHeader
          title={
            form === 'create'
              ? 'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.header.createApprovalProcess'
              : UserManagementUtils.formatAccountRoleName(formTitle)
          }
          status={status}
          statusLabel={this.getHeaderStatusLabel()}
        />
        <NoticeWrapper>
          {this.state.error?.label.includes('createApprovalProcess') && (
            <Notification type="danger" className="no-print">
              {get(this.state, 'error.value')}
            </Notification>
          )}

          {this.state.missingItems.length > 0 && (
            <NotificationBasic
              type="danger"
              id="failToCreateApprovalProcess"
              data-label="failToCreateApprovalProcess"
              className="no-print"
              header={
                <div className="title">
                  {t(
                    'features.UserManagement.UserRole.UserRoleDetail.text.failToCreateApprovalProcess'
                  )}
                </div>
              }
            >
              <ul className="lc-form-error-list">
                {this.state.missingItems.map(item => (
                  <li key={item.text}>
                    <u
                      className="is-clickable"
                      onClick={this.scrollToFieldLabel?.bind(this, item.text)}
                    >
                      {item.value}
                    </u>
                    {item.value ===
                    t(
                      'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.lastApproverPermissionMissing'
                    )
                      ? t(
                          'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.lastApproverPermissionMissing.append'
                        )
                      : t('features.UserManagement.label.invalidItem')}
                  </li>
                ))}
              </ul>
            </NotificationBasic>
          )}
        </NoticeWrapper>
        <Section>
          <Title style={{ lineHeight: '10px' }}>
            {t(
              'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.processDetails'
            )}
          </Title>
          <div>
            <div className="lc-form-row">
              <div className="vt-col is-10">
                <div className="vt-col is-5">
                  <label className="lc-form-label" data-label="name">
                    {t(
                      'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.label.userRoleName'
                    )}
                  </label>

                  <StyledInput
                    type="text"
                    data-label="name"
                    className="lc-form-input"
                    value={this.state.name}
                    disabled={disabled}
                    onChange={event =>
                      this.handleNameInputChange(event.target.value)
                    }
                    shouldHighlight={isAPNameMissing}
                  />
                </div>
                {isAPNameMissing && this.state.name.length === 0 && (
                  <div
                    style={{ display: 'flex', gap: '1rem', paddingTop: '5px' }}
                    className=""
                  >
                    <span style={{ marginLeft: '0px' }}>
                      <AlertIcon />
                    </span>
                    <span style={{ color: '#B71C1C' }}>
                      {t(
                        'features.Settings.CompanySettings.button.ApprovalProcess.ApName.error'
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="lc-form-row">
              <Container className="vt-col is-5">
                <Title style={{ margin: '20px 0 16px 0', lineHeight: '10px' }}>
                  {t(
                    'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCreditDetails'
                  )}
                </Title>
              </Container>
              <label className="vt-col is-8">
                {t(
                  'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCreditDetails.Description'
                )}
              </label>
              <div className=" vt-col is-10">
                <div className="vt-col is-7 ">
                  <div style={{ margin: '10px 30px 0 0' }}>
                    <label className="lc-form-label">
                      {t(
                        'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.DCType'
                      )}
                    </label>
                    <select
                      style={{ height: '30px', width: '100%' }}
                      disabled={true}
                      value={type}
                    >
                      <option style={{ padding: '10px 10px' }} value={type}>
                        {type}
                      </option>
                    </select>
                  </div>
                </div>
                <div
                  style={{
                    margin: '20px 30px 0 0',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  className="vt-col is-9"
                >
                  {this.renderValueRange()}
                  {this.renderCurrency()}
                </div>
                {priceRangeValidationErrorState && (
                  <div
                    style={{ display: 'flex', gap: '1rem', paddingTop: '5px' }}
                    className=""
                  >
                    <span style={{ marginLeft: '0px' }}>
                      <AlertIcon />
                    </span>
                    <span style={{ color: '#B71C1C' }}>
                      {t(
                        'features.Settings.CompanySettings.button.ApprovalProcess.priceRange.error'
                      )}
                    </span>
                  </div>
                )}
                {isValueRangeMissing &&
                  (!this.state.minRange || !this.state.maxRange) && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '1rem',
                        paddingTop: '5px'
                      }}
                      className=""
                    >
                      <span style={{ marginLeft: '0px' }}>
                        <AlertIcon />
                      </span>
                      <span style={{ color: '#B71C1C' }}>
                        {t(
                          'features.Settings.CompanySettings.button.ApprovalProcess.priceRange.empty.error'
                        )}
                      </span>
                    </div>
                  )}
              </div>
            </div>
            <div style={{ margin: '2rem 0 1rem 0' }}>
              <div className="vt-col is-5">
                <Title style={{ margin: '0px 0 16px 0', lineHeight: '10px' }}>
                  {t(
                    'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.ApprovalSteps'
                  )}
                </Title>
              </div>
              <label className="vt-col is-10">
                {t(
                  'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.ApprovalSteps'
                )}
              </label>
            </div>
          </div>

          {this.renderAPStepList()}
          {!disabled && this.addStepButton()}
        </Section>
        <Section className="dp-action no-print">
          {this.renderActionButtons()}
        </Section>
      </Wrapper>
    );
  }
}

const NumberInputFieldApprovalProcess = styled.div`
  display: flex;
  gap: 10px;
  ${props =>
    props.shouldHighlight &&
    css`
      border: solid 1px #f26363 !important;
    `}
`;
const AlertWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: auto;
  gap: 1rem;
  background-color: #f26363;
  color: white;
  padding: 5px;
  border-radius: 5px;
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
)(CreateApprovalProcess);

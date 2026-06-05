import UserManagementUtils from 'src/app/utils/UserManagementUtils';
import { FieldData, Section, Title } from '../../../components/Elements';
import Spinner from 'Components/Common/Spinner';
import { compose } from '@reduxjs/toolkit';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import { toast } from '@contour/ui-templates/components';
import React from 'react';
import {
  NoticeWrapper,
  SectionSeparator,
  Wrapper
} from '../../components/Elements';
import { httpService, Logger } from 'src/app/services';
import DetailHeader from '../../components/DetailHeader';
import { userManagementService } from 'src/app/services';
import CompanySettingsButton from '../../components/CompanySettingsButton';
import { PRODUCT } from 'src/appv2/constant/Product';
import { get } from 'lodash';
import { Approval_Process_status, STATUS } from '../../constants';
import modalService from 'src/app/services/modal.service';
import CompanySettingsConfirmationModal from '../../components/CompanySettingsConfirmationModal';
import CompanySettingsHint, {
  MODULE
} from '../../components/CompanySettingsHint';
import { canUserExecuteApprovalDraft } from 'src/appv2/utils/api/utils';
import { convertTypeForUrl } from '../utils';
const TAB_STATUS = {
  Details: 'Details',
  Users: 'Users'
};
const Approval_Action_Type = {
  Approve: 'APPROVE',
  Reject: 'REJECT'
};
class ApprovalProcessView extends React.Component {
  constructor(props) {
    super(props);
    this.stepFirstElement = { id: 0, level: 1, minApprovals: null, roles: [] };

    this.state = {
      loading: true,
      name: '',
      minRange: null,
      maxRange: null,
      stepList: [this.stepFirstElement],
      form: this.props.form || 'view',
      previousForm: null,
      missingItems: [],
      id: '',
      status: '',
      default: false,
      action: null,
      formTitle:
        this.props.form === 'create'
          ? 'features.Settings.CompanySettings.UserRoles.UserRoleDetail.header.createUserRole'
          : '',
      error: null,
      selectedTab: TAB_STATUS.Details,
      user: null
    };
    this.navigateToBackPage = this.navigateToBackPage.bind(this);
  }

  async componentDidMount() {
    const id = this.props.match.params.id;

    this.setState({ loading: true });
    try {
      const current = await httpService.getUserInfo();
      const approvalProcessData = await httpService.getAPByID(id);
      const userRoleList = await userManagementService.getAllUserRoles();
      this.setState({
        name: approvalProcessData?.approvalProcessName,
        type: approvalProcessData?.productAccess,
        minRange: approvalProcessData?.minAmount,
        maxRange: approvalProcessData?.maxAmount,
        stepList: approvalProcessData?.steps,
        status: approvalProcessData.status,
        action: approvalProcessData?.action,
        default: approvalProcessData?.default,
        id: id,
        current,
        loading: false,
        currencyCode: approvalProcessData?.currencyCode,
        userRoleList
      });
    } catch (e) {
      Logger.error(e);
      this.setState({
        error: e,
        loading: false
      });
    }
  }
  getHeaderStatusLabel() {
    const { t } = this.props;
    switch (this.state.status) {
      case Approval_Process_status.Created:
        return t('common.label.active');
      case Approval_Process_status.PendingCreation:
        return t('features.UserManagement.label.pendingCreationApproval');
      case Approval_Process_status.PendingDeletion:
        return t('features.UserManagement.label.pendingDeleteApproval');
      default:
        break;
    }
  }

  convertRoleIdToRoleName(roleIdList) {
    const roleNameList = roleIdList.map(roleId => {
      const role = this.state.userRoleList.find(item => item.id === roleId);
      return role ? role.name : null;
    });
    return roleNameList;
  }
  renderUserRoleList(step) {
    const { t } = this.props;
    const roleNames = this.convertRoleIdToRoleName(step.roles);
    const displayRoleNames =
      roleNames.length > 1 ? roleNames.join(', ') : roleNames.join('');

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
            <FieldData>
              {displayRoleNames ? displayRoleNames : 'No Role found'}
            </FieldData>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label>{t('common.label.minApprovers')}</label>
            <FieldData>{step.minApprovals}</FieldData>
          </div>
        </div>
      </>
    );
  }
  deleteApprovalProcess = async () => {
    const { t } = this.props;
    const callback = async () => {
      try {
        await httpService.deleteAPByID(this.state.id);
        toast.success({
          title: t('common.text.ApprovalProcess.Request.Delete.success', {
            context: `success`
          })
        });
        this.props.history.push(
          '/ui/company/approval-process/' +
            `${this.state.type}` +
            '/' +
            `${STATUS.pending}`
        );
      } catch (e) {
        Logger.error(e);
        let errorMessage;
        if (e.error === 500) {
          errorMessage = t('common.text.ApprovalProcess.InUse');
        } else
          errorMessage =
            e.response?.data?.message ||
            e.message ||
            'An unexpected error occurred';
        toast.error({ title: errorMessage }, { context: 'error' });
        this.setState({ error: e });
      }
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
  validateApprovalProcess = async action => {
    let payload = { approvalProcessId: this.state.id, validateAction: action };
    try {
      await httpService.ValidateApprovalProcess(payload);
      this.props.history.push(
        '/ui/company/approval-process/' +
          `${this.state.type}` +
          '/' +
          `${STATUS.published}`
      );
    } catch (e) {
      Logger.error(e);
      this.setState({ error: e });
    }
  };
  renderStepList() {
    const { t } = this.props;
    return (
      <>
        {this.state.stepList.map((item, index) => {
          return (
            <div key={index}>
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
              </div>
              <div>{this.renderUserRoleList(item)}</div>
            </div>
          );
        })}
      </>
    );
  }
  navigateToBackPage() {
    const { type } = this.state;
    if (type === PRODUCT.DC_IMPORT) {
      this.props.history.push('/ui/company/approval-process/ImportDc');
    } else {
      this.props.history.push('/ui/company/approval-process/ExportDC');
    }
  }
  convertTypeForUrl = type => {
    return type === PRODUCT.DC_IMPORT ? 'ImportDC' : 'ExportDC';
  };
  getDraftActionText = () => {
    const { t } = this.props;
    switch (this.state.status) {
      case Approval_Process_status.PendingCreation:
        return t('features.UserManagement.label.pendingCreation');
      case Approval_Process_status.PendingDeletion:
        return t('features.UserManagement.label.pendingCreation');
      default:
        break;
    }
  };
  rejectUserDraft = async action => {
    const { t } = this.props;
    let payload = { approvalProcessId: this.state.id, validateAction: action };
    const callback = async () => {
      try {
        await httpService.ValidateApprovalProcess(payload);
        toast.success({
          title: t('common.text.ApprovalProcess.Request.Reject.success', {
            context: `success`
          })
        });
        this.props.history.push(
          '/ui/company/approval-process/' +
            `${this.state.type}` +
            '/' +
            `${STATUS.published}`
        );
      } catch (e) {
        Logger.error(e);
        toast.error({
          title: t('common.text.ApprovalProcess.Request.Reject.error', {
            context: 'error'
          })
        });
        this.setState({ error: e });
      }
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
  approverUserDraft = async action => {
    const { t } = this.props;
    const { status } = this.state;
    let payload = { approvalProcessId: this.state.id, validateAction: action };
    const type = this.state.type;
    const callback = async () => {
      try {
        await httpService.ValidateApprovalProcess(payload);
        const successMessage =
          status === Approval_Process_status.PendingCreation
            ? t('common.text.ApprovalProcessCreated')
            : t('common.text.ApprovalProcess.Request.Delete.success');
        this.setState({ loading: true });
        toast.success({
          title: successMessage
        });
        this.props.history.push(
          '/ui/company/approval-process/' +
            `${convertTypeForUrl(type)}` +
            '/' +
            `${STATUS.published}`
        );
      } catch (e) {
        Logger.error(e);
        toast.error({
          title: t('common.text.ApprovalProcess.Request.Approver.error', {
            context: 'error'
          })
        });
        this.setState({ error: e });
      }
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
  renderActionButtons = () => {
    const { t } = this.props;
    const { form, status } = this.state;
    switch (form) {
      case 'view': {
        switch (status) {
          case Approval_Process_status.Created: {
            return (
              <div className="dp-action-row dp-buttons">
                <CompanySettingsButton
                  data-testid="preview"
                  onClick={this.navigateToBackPage}
                >
                  {t('common.button.close')}
                </CompanySettingsButton>
                <CompanySettingsButton
                  data-testid="preview"
                  onClick={() => {
                    this.deleteApprovalProcess();
                  }}
                >
                  {t('common.button.delete')}
                </CompanySettingsButton>
              </div>
            );
          }
          case Approval_Process_status.PendingCreation:
          case Approval_Process_status.PendingDeletion: {
            if (
              canUserExecuteApprovalDraft(
                get(this.state, 'current.scopedId'),
                this.state.action
              )
            ) {
              return (
                <div className="dp-action-row dp-buttons">
                  <CompanySettingsButton
                    data-testid="reject"
                    onClick={() =>
                      this.rejectUserDraft(Approval_Action_Type.Reject)
                    }
                    secondary
                  >
                    {t('common.button.reject')}
                  </CompanySettingsButton>
                  <CompanySettingsButton
                    data-testid="approve"
                    onClick={() =>
                      this.approverUserDraft(Approval_Action_Type.Approve)
                    }
                  >
                    {t('common.button.verify')}
                  </CompanySettingsButton>
                </div>
              );
            }
            return null;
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
    const { t } = this.props;
    let { currencyCode, minRange, maxRange } = this.state;
    return (
      <Wrapper disabledVerticalPadding>
        <DetailHeader
          title={UserManagementUtils.formatAccountRoleName(this.state.name)}
          statusLabel={this.getHeaderStatusLabel()}
          status={this.state.status}
        />
        <NoticeWrapper>
          <CompanySettingsHint
            module={MODULE.Approval_Process}
            status={this.state.status}
            actionObject={this.state.action}
            currentScopedId={this.state.action?.createdBy}
            userScopedId={this.state.current.scopedId}
            draftDetails={''}
          />
        </NoticeWrapper>

        <Section>
          <Title style={{ lineHeight: '10px' }}>
            {t(
              'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.processDetails'
            )}
          </Title>
          <div>
            <div className="lc-form-row">
              <div className="vt-col is-5">
                <label className="lc-form-label" data-label="name">
                  {t(
                    'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.label.userRoleName'
                  )}
                </label>
                <FieldData>{this.state.name}</FieldData>
              </div>
            </div>
            <div className="lc-form-row">
              <div className="vt-col is-5">
                <Title style={{ margin: '20px 0 16px 0', lineHeight: '10px' }}>
                  {t(
                    'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCreditDetails'
                  )}
                </Title>
              </div>
              <label className="vt-col is-8">
                {t(
                  'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCreditDetails.Description'
                )}
              </label>
              <div className="vt-col is-10 ">
                <div style={{ margin: '10px 30px 0 0' }}>
                  <label className="lc-form-label">
                    {t(
                      'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.DCType'
                    )}
                  </label>
                  <FieldData>{this.state.type}</FieldData>
                </div>
                <div style={{ margin: '20px 30px 0 0' }}>
                  <label className="lc-form-label">
                    {t(
                      'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.ValueRange'
                    )}
                  </label>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      gap: currencyCode === 'ALL' ? '2rem' : '5rem'
                    }}
                  >
                    <FieldData>
                      {'MIN ' +
                        minRange +
                        (currencyCode !== 'ALL' ? ' ' + currencyCode : '')}
                    </FieldData>
                    <FieldData>
                      {'MAX ' +
                        maxRange +
                        (currencyCode !== 'ALL' ? ' ' + currencyCode : ' ')}
                    </FieldData>
                    {currencyCode === 'ALL' && (
                      <FieldData>
                        {t(
                          'features.Settings.CompanySettings.ApprovalProcess.ApprovalProcessDetails.subHeader.documentaryCredit.fieldTypeDescription.AllCurrency'
                        )}
                      </FieldData>
                    )}
                  </div>
                </div>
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
          {this.renderStepList()}
          <SectionSeparator />
          <Section>{!this.state.default && this.renderActionButtons()}</Section>
        </Section>
      </Wrapper>
    );
  }
}

export default compose(withRouter, withTranslation())(ApprovalProcessView);

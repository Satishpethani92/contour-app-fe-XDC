import { compose } from '@reduxjs/toolkit';
import Header from 'src/appv2/components/Custom/Header';
import { FormBase } from 'Containers/Common/FormBase';
import { Col, Container, Row } from 'Layouts';
import { get, isEmpty, orderBy } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import Sticky from 'react-sticky-fill';
import { lcService, userService } from 'Services';
import styled from 'styled-components';
import { $expose } from 'Tools';
import {
  hasPendingLocOrLocAppAsyncState,
  mapAsyncStateByUUID
} from 'src/appv2/utils/api/asyncWorkflow';
import ExportLOCArchive from 'src/app/features/DCApplication/ExportLOCArchive';
import { AMENDMENT_STATUS } from '../../constant/DCAmendment';
import { DC_APPLICATION_DRAFT_FLOW } from '../../../appv2/constant/DCApplication';
import DCAmendmentDetail from '../../features/DCAmendment/Detail/DCAmendmentDetail';
import DCAmendmentOriginalDCDetail from '../../features/DCAmendment/Detail/DCAmendmentOriginalDCDetail';
import DCAmendmentOverviewRoute from '../../features/DCAmendment/Overview/DCAmendmentOverviewRoute';
import DCApplicationHint from '../../features/DCApplication/components/DCApplicationHint';
import DCOverview from '../../features/DCApplication/DCOverview';
import LocAmendUtils from '../../utils/dcAmendment/LocAmendUtils';
import LcStatusUtils from '../../../appv2/utils/LcStatusUtils';
import BaseHint from '../Common/BaseHint';
import NotificationBasic from '../Common/notification/NotificationBasic';
import { FormHeader } from '../../../appv2/components/Custom/FormHeader';

import AmendActions from './AmendActions';
import ApplyActions from './ApplyActions';
import DCFormValidationErrorMessageList from './DCFormValidationErrorMessageList';
import FieldChangeHint from './FieldChangeHint';
import LcForm from './index';
import { Alert, Box } from '@contour/ui-templates/components';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import { union } from 'lodash';
import autobind from 'src/app/decorators/autobind';

const StyledSticky = styled(Sticky)`
  /** have to override z-index 1*/
  z-index: 2 !important;
`;

class LcApplication extends FormBase {
  constructor(props) {
    super(props);

    this.state = {
      ...super.state,
      form: this.props.form,
      formInput: {
        content: this.props.content,
        attachments: this.props.files || [],
        isFlexibleWorkflow: this.props.isFlexibleWorkflow || false
      },
      validationErrors: new Map(),
      validationErrorType: 'danger',
      allowReset: false,
      comments: this.props.comments,
      draftComments: this.props.draftComments,
      currentForm: this.props.initialCurrentForm || 'form',
      pageError: null,
      error: null,
      hintMessage: null,

      sideMenu: {
        selectedMainTab: ['amendmentOverview', 'amendmentDetail'].includes(
          this.props.initialCurrentForm
        )
          ? SIDE_MENU_TAB.DC_AMENDMENT
          : SIDE_MENU_TAB.DC,
        selectedLocAmendId: null
      },
      interimStatus: {
        ...this.props.interimStatus
      },
      interimAmendmentStatus: mapAsyncStateByUUID(
        this.props.interimStatus?.amendments
      )
    };

    this.amendmentHistory = [];
    this.userRole = userService.currentRole;

    const query = new URLSearchParams(this.props.location.search);
    this.state.sideMenu.selectedLocAmendId = query.get('formId');

    $expose('lcApplication', this);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps && nextProps.form !== this.state.form) {
      this.setState({ form: nextProps.form });
    }
  }

  onValueChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  changeCurrentForm(form) {
    this.setState({
      currentForm: form
    });
  }

  changeSelectedLocAmendId(selectedLocAmendId) {
    this.setState(() => ({
      sideMenu: {
        selectedMainTab: SIDE_MENU_TAB.DC_AMENDMENT,
        selectedLocAmendId
      },
      currentForm: 'amendmentDetail'
    }));
  }

  handleValidationErrors(validationErrors, isDangerMessage = true) {
    this.setState({
      validationErrors,
      validationErrorType: isDangerMessage ? 'danger' : 'warning'
    });
  }

  onFormInputChange(input) {
    this.setState(state => ({
      formInput: {
        ...state.formInput,
        content: input
      }
    }));
  }

  onFlexibleWorkflowChange(isFlexibleWorkflow) {
    this.setState(prevState => ({
      formInput: {
        ...prevState.formInput,
        isFlexibleWorkflow
      }
    }));
  }

  changeFiles(files) {
    lcService.updateAmendment({
      current: {
        attachments: files
      }
    });
    this.setState(state => ({
      formInput: {
        ...state.formInput,
        attachments: files
      }
    }));
  }

  changeReset(reset) {
    this.setState({
      allowReset: reset
    });
  }

  changeForm(type) {
    this.setState({
      form: type
    });
  }

  changeSideMenuMainTab(tabKey) {
    // render DC correctly when navigating from Amendment tab to DC tab
    if (tabKey === SIDE_MENU_TAB.DC && !isEmpty(this.props.dpsMap)) {
      this.props.history.push(
        `/ui/requests/lc/${this.props.appLinId}/dps/true`
      );
    } else {
      this.setState(state => ({
        sideMenu: {
          ...state.sideMenu,
          selectedMainTab: tabKey
        },
        currentForm:
          tabKey === SIDE_MENU_TAB.DC ? 'dcoverview' : 'amendmentOverview'
      }));
    }
  }

  changeComment(comment) {
    this.setState({
      comment: comment
    });
  }

  onError(error, callback) {
    if (callback && typeof callback === 'function') {
      this.setState({ error }, callback);
    } else {
      this.setState({ error });
    }
  }

  setHintMessage(message) {
    this.setState({
      hintMessage: message
    });
  }

  setCallback(callback) {
    this.setState({ callback });
  }

  //TODO
  // Wants to refactor those form names, it's been super complicated since begining
  getActions() {
    const form = get(this.state, 'form', '').split(':')[0];

    switch (form) {
      // Issuance
      case 'applicantApply':
      case 'applicantReview':
      case 'applicationPreview':
      case 'applicantApprove':
      case 'beneficiaryApprove':
      case 'issuingBankIssue_flexibleWorkflowView':
      case 'issuingBankIssue':
      case 'issuingBankEdit':
      case 'confirmingBankConfirm':
      case 'confirmingBankEditWithConfirmation':
      case 'confirmingBankEditWithoutConfirmation':
      case 'availableWithBankAdvise':
      case 'availableWithBankEdit':
      case 'advisingBankConfirmAndAdvise':
      case 'advisingBankAdvise':
      case 'advisingBankEdit':
      case 'applicantEdit':
      case 'beneficiaryEdit':
        return (
          <ApplyActions
            formInputBefore={this.props.content}
            formInput={this.state.formInput}
            changeForm={this.changeForm}
            onValidationErrors={this.handleValidationErrors}
            reset={this.changeReset}
            onFormInputChange={this.onFormInputChange}
            onFileChange={this.changeFiles}
            onError={this.onError}
            refNo={this.props.refNo}
            draftId={this.props.linearId}
            originalData={this.props.originalData}
            form={this.state.form}
            confirmation={get(this.props, 'originalData.props.confirmation')}
            setHintMessage={this.setHintMessage.bind(this)}
            setCallback={this.setCallback}
            callback={this.state.callback || null}
            lcCancellationId={this.props.lcCancellationId}
          />
        );

      case 'startCreateAmend':
      case 'beneficiaryDemand':
      case 'beneficiaryAmendAndDemand':
      case 'beneficiaryRequestConfirmAndDemand':
      case 'beneficiaryRequestConfirmAmendAndDemand':
      case 'draftApprove':
      case 'draftVerify':
      case 'draftEdit':
      case 'beneficiaryDraftEdit':
      case 'issuingBankDraftEdit':
      case 'confirmingBankDraftEdit':
      case 'availableWithBankDraftEdit':
      case 'advisingBankDraftEdit':
      case AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName:
      case AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName:
      case AMENDMENT_STATUS.RESPOND_REQUESTED_CONFIRMATION.formName: {
        let isFlexibleWorkflow = get(
          this.state,
          'formInput.isFlexibleWorkflow'
        );
        if (
          [
            AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
            AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName
          ].includes(form)
        ) {
          isFlexibleWorkflow = false;
        }

        let formContent = this.props.content;
        if (
          [
            'draftEdit',
            AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
            AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName
          ].includes(this.props.form)
        ) {
          formContent = Object.assign(
            {},
            this.props.content,
            this.state.formInput.content
          );
        }

        return (
          <AmendActions
            loc={this.props.loc}
            form={this.state.form}
            content={formContent}
            isFlexibleWorkflow={isFlexibleWorkflow}
            onError={this.onError}
            changeForm={this.changeForm}
            onValidationErrors={this.handleValidationErrors}
            refNo={this.props.refNo}
            reset={this.changeReset}
            files={this.state.formInput.attachments}
            draftId={this.props.linearId}
            appLinearId={this.props.appLinId}
            linearId={get(this.props, 'originalData.linearId.id')}
            originalLcProps={this.props.originalData.props}
            draftComments={this.props.draftComments}
            setCallback={this.setCallback}
            draftActionFlow={this.props.draft?.action.flow}
            callback={this.state.callback || null}
          />
        );
      }

      default:
        return null;
    }
  }

  renderFieldHintContent(fieldName, toggleFieldHint, diffObjList) {
    return (
      <FieldChangeHint
        fieldName={fieldName}
        toggleFieldHint={toggleFieldHint}
        diffObjList={diffObjList}
      />
    );
  }

  renderCurrentForm() {
    const form = get(this.state, 'form', '').split(':')[0];

    switch (this.state.currentForm) {
      case 'dcoverview':
        return (
          <DCOverview
            form={form}
            draftActionFlow={this.props.draftActionFlow}
            draftId={this.props.linearId}
            appLinId={this.props.appLinId}
            locLinearIdList={this.props.loc?.locList?.map(it => it.id) ?? []}
            facts={get(this.props, 'originalData.facts', {})}
            lc={this.props.content}
          />
        );

      case 'form': {
        let formContent = this.props.content;

        if (
          [
            'applicantApply',
            'draftEdit',
            'issuingBankIssue',
            'issuingBankIssue_flexibleWorkflowView',
            AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName,
            AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName
          ].includes(this.props.form)
        ) {
          formContent = Object.assign(
            {},
            this.props.content,
            this.state.formInput.content
          );
        }

        let allFiles = this.state.formInput.attachments;
        const previousFiles = get(
          this.props,
          'originalData.props.attachments',
          []
        );

        return (
          <LcForm
            form={this.state.form}
            content={formContent}
            origin={this.props.origin}
            originalData={this.props.originalData}
            locAmendMap={this.props.locAmendMap}
            validationErrors={this.state.validationErrors}
            validationErrorType={this.state.validationErrorType}
            onFormInputChange={this.onFormInputChange}
            isFlexibleWorkflow={get(this.state, 'formInput.isFlexibleWorkflow')}
            onFlexibleWorkflowChange={this.onFlexibleWorkflowChange}
            onError={this.onError}
            comment={this.changeComment}
            reset={this.changeReset}
            issueFormInput={this.issueFormInput}
            allowReset={this.state.allowReset}
            draftComments={this.state.draftComments}
            amendmentHistory={this.amendmentHistory}
            draft={this.props.draft}
            draftId={this.props.linearId}
            draftActionFlow={this.props.draft?.action.flow}
            appLinId={this.props.appLinId}
            renderFieldHintContent={this.renderFieldHintContent}
            contractVersion={
              this.props.locApp?._data?.contractVersion ||
              this.props.loc?.contractVersion
            }
            currentFiles={allFiles}
            previousFiles={previousFiles}
            onFileChange={this.changeFiles}
          />
        );
      }

      case 'amendmentOverview':
        return (
          <DCAmendmentOverviewRoute
            dcAmendmentMap={this.props.locAmendMap}
            locApp={this.props.locApp}
            locData={this.props.originalData}
            onViewDCAmendmentDetail={this.changeSelectedLocAmendId}
            onViewOriginalDCDetail={this.changeCurrentForm.bind(
              this,
              'amendmentOriginalDCDetail'
            )}
          />
        );

      case 'amendmentDetail': {
        const locAmendList = LocAmendUtils.convertLocAmendMapToList(
          this.props.locAmendMap
        ).reverse();
        const index = locAmendList.findIndex(
          it =>
            LocAmendUtils.getLinearId(it) ===
            this.state.sideMenu.selectedLocAmendId
        );
        return (
          <DCAmendmentDetail
            index={locAmendList.length - index}
            dcAmendment={locAmendList[index]}
            locApp={this.props.locApp}
            locData={this.props.originalData}
          />
        );
      }

      case 'amendmentOriginalDCDetail':
        return <DCAmendmentOriginalDCDetail locApp={this.props.locApp} />;
    }
  }

  getInterimStatusInfo = () => {
    const { interimStatus } = this.state;

    switch (this.state.currentForm) {
      case 'amendmentOverview':
        return interimStatus?.amendments?.[0] || null;
      case 'amendmentDetail':
        return (
          this.state.interimAmendmentStatus?.[
            this.state.sideMenu.selectedLocAmendId
          ] || null
        );
      case 'dcoverview':
      case 'form':
        return interimStatus?.locApp ?? interimStatus?.loc;
      default:
        return null;
    }
  };

  renderHintList = () => {
    const {
      originalData,
      draftActionFlow,
      form,
      draft,
      isFlexibleWorkflow,
      loc,
      locAmendMap,
      t,
      appLinId,
      locApp
    } = this.props;
    const { hintMessage } = this.state;

    const renderHeader = () => {
      return (
        <>
          {t('common.Hint.text.reviewedPendingAmendment')}
          <button
            onClick={() =>
              this.changeSideMenuMainTab(SIDE_MENU_TAB.DC_AMENDMENT)
            }
          >
            {t('common.button.here')}
          </button>
        </>
      );
    };
    const hasPendingAmendment = (locAmendMap?.active ?? []).length > 0;

    return (
      <>
        <DCApplicationHint
          locData={originalData}
          locAppData={locApp?._data}
          draftActionFlow={draftActionFlow}
          form={draftActionFlow ? form : this.state.form}
          draft={draft}
          appLinId={appLinId}
          issuanceStatus={LcStatusUtils.getIssuanceStatus(locApp, loc)}
        />
        {form === 'beneficiaryAmendAndDemand' && hasPendingAmendment && (
          <BaseHint renderHeader={renderHeader} />
        )}
        {hintMessage && <BaseHint message={hintMessage} />}
        {isFlexibleWorkflow &&
          form !== 'cancelled' &&
          !get(loc, 'isIssued') && (
            <BaseHint message={'common.Hint.text.issuingBankMayMakeChanges'} />
          )}
      </>
    );
  };

  render() {
    const { t, bnoAlertMessage, dpsMap } = this.props;
    const locAmendList = LocAmendUtils.convertLocAmendMapToList(
      this.props.locAmendMap
    ).reverse();
    const dpIdList = get(this.props.originalData, 'presentations', []).map(
      linearIdObj => linearIdObj.id
    );
    const dpLength = dpsMap
      ? dpIdList.concat(
          Object.keys(dpsMap).filter(key => !dpIdList.includes(key))
        ).length
      : 0;
    let dpLinearIds =
      dpsMap &&
      orderBy(Object.values(dpsMap), ['_data.sequenceNumber']).map(
        dp => dp?._data?.linearId?.id
      );

    // Inserting the fields into dpsLinearIds from this.props.originalData which are not present in dpsMap
    dpLinearIds = union(dpLinearIds, dpIdList);

    const interimStatus = this.getInterimStatusInfo();

    return (
      <Container className="is-full">
        <div className="dp-side-container is-primary no-print">
          <Box margin={{ vertical: 'xlarge' }}>
            {this.props.appLinId && this.props.loc?.contractVersion && (
              <ExportLOCArchive id={this.props.appLinId} />
            )}
          </Box>
          <div className="dp-side is-full">
            <div className="dp-side-row">
              <ul className="dp-side-options">
                {this.renderSidemenuItem(
                  [
                    {
                      status: [t('components.LcForm.LcApplication.label.dc')],
                      active:
                        this.state.sideMenu.selectedMainTab ===
                        SIDE_MENU_TAB.DC,
                      warn: false,
                      callback: () =>
                        this.changeSideMenuMainTab(SIDE_MENU_TAB.DC)
                    }
                  ],
                  [
                    {
                      condition:
                        ['applicantApply', 'applicantPreview'].includes(
                          this.state.form
                        ) === false,
                      id: 'dcoverview',
                      text: t('common.label.overview'),
                      active: this.state.currentForm === 'dcoverview',
                      warn: false,
                      callback: this.changeCurrentForm.bind(this, 'dcoverview')
                    },
                    {
                      condition: true,
                      id: 'dcform',
                      text: t('common.label.dcForm'),
                      active: this.state.currentForm === 'form',
                      warn: false,
                      callback: this.changeCurrentForm.bind(this, 'form')
                    },
                    {
                      condition:
                        ['applicationPreview', 'applicantApply'].includes(
                          this.state.form
                        ) === false &&
                        this.props.draftActionFlow !==
                          DC_APPLICATION_DRAFT_FLOW.SUBMIT_APPLICATION_TO_ISSUING_BANK &&
                        this.props.draftActionFlow !==
                          DC_APPLICATION_DRAFT_FLOW.SEND_APPLICATION_TO_BENEFICIARY,
                      id: 'dcP2PMessage',
                      text: t('common.label.p2pMessage'),
                      active: this.state.currentForm === 'p2pmessage',
                      warn: false,
                      callback: this.changeCurrentForm.bind(this, 'p2pmessage')
                    }
                  ]
                )}
              </ul>
              {this.props.hasDPWIPDraft && (
                <ul className="dp-side-options">
                  {this.renderSidemenuItem([
                    {
                      status: [
                        t('common.label.dpWithIndex', { index: dpLength + 1 })
                      ],
                      active: false,
                      warn: false,
                      callback: () =>
                        this.props.history.push(
                          `/ui/requests/lc/${this.props.appLinId}/dps/true`
                        )
                    }
                  ])}
                </ul>
              )}
              {dpsMap &&
                Object.keys(dpsMap).length > 0 &&
                dpLinearIds
                  .map((dpLinearId, index) => {
                    const dp = dpsMap?.[dpLinearId];
                    const dpIndex = dp?._data?.sequenceNumber ?? index + 1;
                    return dp ? (
                      <ul className="dp-side-options" key={dpLinearId}>
                        {this.renderSidemenuItem([
                          {
                            status: [
                              t('common.label.dpWithIndex', { index: dpIndex })
                            ],
                            active: false,
                            warn: false,
                            callback: () =>
                              this.props.history.push(
                                `/ui/requests/lc/${this.props.appLinId}/dps/true#${dpLinearId}`
                              )
                          }
                        ])}
                      </ul>
                    ) : null;
                  })
                  .reverse()}

              {locAmendList.length > 0 && (
                <ul className="dp-side-options">
                  {this.renderSidemenuItem(
                    [
                      {
                        status: [
                          t('components.LcForm.LcApplication.label.amendments')
                        ],
                        active:
                          this.state.sideMenu.selectedMainTab ===
                          SIDE_MENU_TAB.DC_AMENDMENT,
                        warn: false,
                        callback: () =>
                          this.changeSideMenuMainTab(SIDE_MENU_TAB.DC_AMENDMENT)
                      }
                    ],
                    [
                      {
                        condition: true,
                        id: 'dcAmendmentOverview',
                        text: t('common.label.overview'),
                        active: this.state.currentForm === 'amendmentOverview',
                        warn: false,
                        callback: this.changeCurrentForm.bind(
                          this,
                          'amendmentOverview'
                        )
                      },
                      ...locAmendList.map((it, index) => {
                        const locAmendId = LocAmendUtils.getLinearId(it);

                        return {
                          condition: true,
                          id: 'dcAmendmentDetail',
                          text: t(LocAmendUtils.getAmendmentName(it), {
                            index: locAmendList.length - index
                          }),
                          active:
                            this.state.currentForm === 'amendmentDetail' &&
                            this.state.sideMenu.selectedLocAmendId ===
                              locAmendId,

                          warn: false,
                          callback: this.changeSelectedLocAmendId.bind(
                            this,
                            locAmendId
                          )
                        };
                      }),
                      {
                        condition: true,
                        id: 'dcAmendmentOriginalDetail',
                        text: t('common.label.originalDC'),
                        active:
                          this.state.currentForm ===
                          'amendmentOriginalDCDetail',
                        warn: false,
                        callback: this.changeCurrentForm.bind(
                          this,
                          'amendmentOriginalDCDetail'
                        )
                      },
                      {
                        condition: true,
                        id: 'dcAmendmentP2PMessage',
                        text: t('common.label.p2pMessage'),
                        active:
                          this.state.currentForm === 'amendmentP2PMessage',
                        warn: false,
                        callback: this.changeCurrentForm.bind(
                          this,
                          'amendmentP2PMessage'
                        )
                      }
                    ]
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
        <Col>
          <Container className="is-vertical is-default-background">
            <Header />
            <Row className="has-padding" style={{ height: '100%' }}>
              <FormHeader />
              {bnoAlertMessage ? (
                <Alert
                  message={bnoAlertMessage}
                  margin={{ bottom: 'medium' }}
                />
              ) : (
                ['dcoverview', 'form'].includes(this.state.currentForm) &&
                this.props.form !== 'cancelled' && (
                  <div className="dp-notification-container">
                    {this.renderHintList()}
                  </div>
                )
              )}
              {this.renderInterimStatusAlert(interimStatus)}
              {(this.state.error || this.state.validationErrors.size > 0) && (
                <StyledSticky>
                  <div
                    id="dc-form-error-message-container"
                    className="dp-notification-container"
                  >
                    {this.state.error && (
                      <NotificationBasic type="danger" className="no-print">
                        {this.state.error}
                      </NotificationBasic>
                    )}
                    <DCFormValidationErrorMessageList
                      type={this.state.validationErrorType}
                      validationErrors={this.state.validationErrors}
                    />
                  </div>
                </StyledSticky>
              )}
              {this.renderCurrentForm()}
            </Row>
            {this.state.currentForm === 'form' &&
              !hasPendingLocOrLocAppAsyncState(this.state.interimStatus) &&
              this.getActions()}
          </Container>
        </Col>
      </Container>
    );
  }
}

const SIDE_MENU_TAB = {
  DC: 'DC',
  DC_AMENDMENT: 'DC_AMENDMENT'
};

export default compose(
  withRouter,
  withTranslation(),
  withBNOCacheAlert,
  autobind
)(LcApplication);

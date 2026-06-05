import { compose } from '@reduxjs/toolkit';
import { Row } from 'Layouts';
import { get, some } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { browserService, draftService, httpService } from 'Services';
import { $expose } from 'Tools';

import { DP_STATUS } from '../../constant/DP';
import { ESS_DOCS_DRAFT_FLOW } from '../../constant/EssDocs';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { userService } from '../../services';
import { essDocsService } from '../../services/forms/essDocs.service';
import LocAmendUtils from '../../utils/dcAmendment/LocAmendUtils';

import DemandPresentationBase from './components/DemandPresentationBase';
import EssDocsUtils from './components/EssDocs/EssDocsUtils';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import autobind from 'src/app/decorators/autobind';

class ApplicantViewDP extends DemandPresentationBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.getBasicState(),
      isEssDocsShownOrigin: false,
      isEssDocsShown: false,
      isSurrenderEssDocsFlow: false,
      isEssDocsFormDisabled: false
    };
    this.essDocsEditableStatus = [
      DP_STATUS.ISSUING_BANK_RELEASED,
      DP_STATUS.ISSUING_BANK_SET_DUEDATE,
      DP_STATUS.ISSUING_BANK_CLOSE
    ];

    $expose('applicantDp', this);
  }

  async componentDidMount() {
    await super.componentDidMount();
    if (this.essDocsEditableStatus.includes(this.state.dpStatus)) {
      this.setState({
        isEssDocsShown: true
      });
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.dpLinearId !== this.state.dpLinearId) {
      this.setState({
        isEssDocsShown: this.essDocsEditableStatus.includes(this.state.dpStatus)
      });
    }
    if (
      get(this.state.draft, 'flowName') !== get(prevState.draft, 'flowName')
    ) {
      const draftFlow = get(this.state.draft, 'flowName');
      this.setState({
        isSurrenderEssDocsFlow: draftFlow === ESS_DOCS_DRAFT_FLOW.SURRENDER
      });
    }
  }

  clickAccept = async () => {
    const args = this.$getCommentPayload();
    await this.promiseWrapper(
      httpService.applicantWaiveDiscrepancies(this.state.dpRefNo, {
        args,
        ...this.$getDraftCommentPayload()
      })
    );
  };

  clickReject = async () => {
    const args = this.$getCommentPayload();
    await this.promiseWrapper(
      httpService.applicantRejectDiscrepancies(this.state.dpRefNo, {
        args,
        ...this.$getDraftCommentPayload()
      })
    );
  };

  /**
   * @override
   */
  updateDraft = async () => {
    if (this.state.draft) {
      let args = null;

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData)
      ) {
        try {
          switch (this.state.draft.flowName) {
            case ESS_DOCS_DRAFT_FLOW.SURRENDER:
              if (!(await essDocsService.createConfirm2FAWindow())) {
                return;
              }
              this.setState({ isEssDocsFormDisabled: true });
              await essDocsService.requestSurrenderEssDocs(
                this.getEssDocData()
              );
              this.props.history.push('/ui/request/lclist');
              // not a DP action in contour, return to avoid updating the draft.
              return;
          }
        } catch (e) {
          this.setState({ errors: [e] });
          browserService.scrollToTop();
          return;
        }
      }

      switch (this.state.draft.action.flow) {
        case '/api/v1/dp/applicant/accept/discrepant':
          args = this.$getCommentPayload();
          break;
        case '/api/v1/dp/applicant/reject/discrepant':
          args = this.$getCommentPayload();
          break;
      }

      await this.promiseWrapper(
        draftService.updateDraft(this.state.draftId, {
          args,
          ...this.$getDraftCommentPayload()
        })
      );
    }
  };

  changeBillInstructionsInput = billInstructions => {
    this.setState({
      billInstructionsSaved: true,
      billInstructions: billInstructions
    });
  };

  enableSurrenderEssDocsFlow = () => {
    this.setState({
      isSurrenderEssDocsFlow: true
    });
  };

  previewSurrenderEssDocs = () => {
    const essDocsData = this.getEssDocData();
    const { isValid, errorNotifications } = EssDocsUtils.validate(
      essDocsData.formData,
      essDocsData.formStatus
    );
    if (!isValid) {
      this.setState({
        loading: false,
        errors: errorNotifications
      });
      browserService.scrollToTop();
      return;
    }

    this.preview(this.requestSurrenderEssDocs);
  };

  requestSurrenderEssDocs = async () => {
    if (!(await essDocsService.createConfirm2FAWindow())) {
      return;
    }

    this.setState({ isEssDocsFormDisabled: true });

    try {
      await essDocsService.requestSurrenderEssDocs(this.getEssDocData());
    } catch (e) {
      this.setState({ errors: [e] });
      browserService.scrollToTop();
      return;
    }

    this.props.history.push('/ui/request/lclist');
  };

  render() {
    const { t } = this.props;
    const lcAppLinId = this.props.match.params.lcAppId;
    const isCancelled = this.state.form === 'cancelled';
    const isPreview = this.state.currentForm === 'dppreview';
    const canDoEssDocsActions =
      this.state.documentsSource === 'ESSDOCS'
        ? userService.hasEssDocsAccount()
        : true;

    const displayDraftActions =
      [
        'draftEdit',
        'draftVerify',
        'draftApprove',
        'preadvise',
        'approve'
      ].indexOf(this.state.form) !== -1;
    const displayPreview = this.state.currentForm === 'dppreview';
    const displayApproveActions =
      !this.state.isDraft && this.state.form === 'approve' && !isPreview;
    const displayPreAdviseActions =
      !this.state.isDraft && this.state.form === 'preadvise' && !isPreview;
    const displaySurrenderAction =
      !this.state.isDraft &&
      this.state.isSurrenderEssDocsFlow &&
      !isPreview &&
      canDoEssDocsActions;
    const canAmend =
      userService.isMaker() &&
      !isCancelled &&
      this.state.container === 'LC' &&
      !this.state.locAmendList?.some(LocAmendUtils.isFreshDraftAmendment);

    const somethingToDo = some(
      [
        displayDraftActions,
        displayPreview,
        displayApproveActions,
        displayPreAdviseActions,
        displaySurrenderAction
      ],
      condition => !!condition
    );

    const isPendingSend = this.getInterimStatusInfo()?.pending ?? false;

    return this.renderContainer(
      <React.Fragment>
        {canAmend && this.state.container === 'LC' && (
          <Row className="no-print dp-action has-border-bottom">
            <div className="dp-action-row dp-buttons">
              {this.renderActionButton([
                {
                  condition: canAmend,
                  text: t('common.button.amend'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: () =>
                    this.props.history.push(
                      `/ui/requests/lc-amend/${lcAppLinId}/propose`
                    )
                }
              ])}
            </div>
          </Row>
        )}
        {somethingToDo && this.state.container !== 'LC' && (
          <Row className="no-print dp-action has-border-bottom">
            {displayDraftActions &&
              !isPendingSend &&
              this.renderDPDraftButtons()}
            <div className="dp-action-row dp-buttons">
              {this.renderActionButton([
                {
                  condition: displayApproveActions,
                  text: t('common.button.acceptAsDiscrepant'),
                  primary: true,
                  disabled:
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown,
                  callback: this.preview.bind(this, this.clickAccept)
                },
                {
                  condition: displayApproveActions,
                  text: t('common.button.rejectAsDiscrepant'),
                  primary: true,
                  disabled:
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown,
                  callback: this.preview.bind(this, this.clickReject)
                },
                {
                  condition: displaySurrenderAction,
                  text: t('common.button.surrender'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: this.previewSurrenderEssDocs
                },
                {
                  condition: displayPreview,
                  text: t('common.button.cancel'),
                  primary: false,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.cancelPreview.bind(this)
                },
                {
                  condition: displayPreview,
                  text: t('common.button.submit'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: () => {
                    browserService.scrollToTop();
                    this.state.callback();
                  }
                }
              ])}
            </div>
          </Row>
        )}
      </React.Fragment>
    );
  }
}

export default compose(
  withDCAccessCheck(),
  withTranslation(),
  withBNOCacheAlert,
  autobind
)(ApplicantViewDP);

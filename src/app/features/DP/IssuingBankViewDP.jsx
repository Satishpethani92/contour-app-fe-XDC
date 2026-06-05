import { compose } from '@reduxjs/toolkit';
import { Row } from 'Layouts';
import { every, get, some } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { browserService, draftService, httpService } from 'Services';
import { handleAsyncWorkflow } from 'src/appv2/services';
import { $expose, nextDocument } from 'Tools';

import { DP_DRAFT_FLOW } from '../../constant/DP';
import {
  ESS_DOCS_DRAFT_FLOW,
  ESS_DOCS_FORM_STATUS
} from '../../constant/EssDocs';
import { USER_TYPE } from '../../../appv2/constant/User';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { BOLPipe } from '../../pipes';
import { userService } from '../../services';
import { essDocsService } from '../../services/forms/essDocs.service';

import BoleroUtils from './components/Bolero/boleroUtils';
import DemandPresentationBase from './components/DemandPresentationBase';
import EssDocsUtils from './components/EssDocs/EssDocsUtils';
import { DPCommonActions } from './DPCommonActions';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import { UserParty } from 'src/types';
import autobind from 'src/app/decorators/autobind';

class IssuingBankViewDP extends DemandPresentationBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.getBasicState(),
      isEssDocsShownOrigin: true,
      isEssDocsShown: true,
      isReleaseFlow: false,
      isEssDocsFormDisabled: false,
      // By default issuer does not need to update offline document mode of transfer
      canPartyEditTransferForm: false
    };

    $expose('issuingbankdp', this);
  }

  async componentDidMount() {
    await super.componentDidMount();
    // const isEssDocsVisible = this.essDocs_visible_forms.includes(this.state.form) || this.essDocs_visible_status.includes(this.state.dpStatus);

    this.setState({
      presentTo: get(this.state, 'lc.parties.applicant')
      // isEssDocsShownOrigin: isEssDocsVisible,
      // isEssDocsShown: isEssDocsVisible
    });
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      get(this.state.draft, 'action.flow') !==
      get(prevState.draft, 'action.flow')
    ) {
      const draftFlow = get(this.state.draft, 'action.flow');
      this.setState({
        isReleaseFlow:
          draftFlow ===
          DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC,
        isReturnFlow: draftFlow === DP_DRAFT_FLOW.BANK_RETURN
      });
    }

    // During return flow (maker return, or maker return -> checker decline -> maker update), enable document offline mode of transfer editing
    if (
      userService.currentRole === UserParty.issuingBank &&
      prevState.isReturnFlow !== this.state.isReturnFlow
    ) {
      this.setState({
        canPartyEditTransferForm: this.state.isReturnFlow
      });
    }
  }

  setFormState = nextFormState => {
    this.setState(state => ({
      prevFormState: state.form,
      form: nextFormState
    }));
  };

  backToActionView = () => {
    this.setState(state => ({
      prevFormState: null,
      form: state.prevFormState
    }));
    this.clickCancel();
  };

  onReturnClicked = () => {
    if (this.state.bolero) {
      this.setFormState('return');
    }
    this.setState(
      {
        isReturnFlow: true
      },
      nextDocument(2)
    );
    this.commentAndConfirm({}, this.return);
  };

  onReleaseClicked = () => {
    if (this.state.bolero) {
      this.setFormState('release');
    }
    this.setState(
      {
        isReleaseFlow: true
      },
      nextDocument(2)
    );
    this.commentAndConfirm({}, this.release);
  };

  onAdviseAndReleaseClicked = () => {
    if (this.state.bolero) {
      this.setFormState('advise');
    }
    this.setState(
      {
        isReleaseFlow: true
      },
      nextDocument(2)
    );
    this.commentAndConfirm({}, this.setPaymentDueDateAndRelease);
    browserService.scrollToTop();
  };

  commentAndConfirm = (showTabDiscrepancies = {}, callback = () => {}) => {
    let newState = {
      commentAndConfirm: true,
      callback: callback
    };

    if (showTabDiscrepancies) {
      newState.additionalDocuments = showTabDiscrepancies;
    }

    this.setState(newState);
    browserService.scrollToTop();
  };

  prepareAcceptAsCleanPayload = () => {
    const payload = {
      ...this.$getCommentPayload(),
      presentTo: this.state.presentTo
    };

    return payload;
  };

  prepareAcceptAsDiscrepantPayload = async () => {
    return {
      ...this.$getCommentPayload(),
      additionalDiscrepancies: [],
      presentTo: this.state.presentTo
    };
  };

  clickAcceptAsClean = async () => {
    const args = this.prepareAcceptAsCleanPayload();
    const draftComment = this.$getDraftCommentPayload();

    const workflowResult = await httpService.acceptDP(this.state.dpRefNo, {
      args,
      ...draftComment
    });
    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  notifyDiscrepancies = async () => {
    const args = await this.prepareAcceptAsDiscrepantPayload();
    const draftComment = this.$getDraftCommentPayload();

    await this.promiseWrapper(
      httpService.notifyDiscrepancies(this.state.dpRefNo, {
        args,
        ...draftComment
      })
    );
  };

  acceptWaiver = async () => {
    const args = {};
    const draftComment = this.$getDraftCommentPayload();

    await this.promiseWrapper(
      httpService.acceptWaiver(this.state.dpRefNo, { args, ...draftComment })
    );
  };

  prepareReturnPayload = () => {
    let payload = this.$getCommentPayload();
    if (this.state.bolero) {
      const parties = this.getParties();
      // TODO: missing nominated bank
      const backwardParties = [parties.beneficiary];

      const { isValid, errorNotifications } = BoleroUtils.validate(
        this.state.bolero,
        this.state.boleroRID,
        backwardParties
      );
      if (!isValid) {
        this.setState({
          loading: false,
          errors: errorNotifications
        });
        return;
      }

      const endorsementTypePayload =
        BOLPipe.mapBoleroFormDataToEndorsementTypePayload(this.state.bolero);
      payload = {
        ...payload,
        ...endorsementTypePayload
      };
    }

    return {
      ...payload,
      outsideTransferUpdate:
        DPCommonActions.prepareOutsideTransferUpdate.call(this)
    };
  };

  return = async () => {
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      if (!(await essDocsService.createConfirm2FAWindow())) {
        return;
      }

      this.setState({ isEssDocsFormDisabled: true });

      try {
        await essDocsService.requestReturnEssDocs(this.getEssDocData());
      } catch (e) {
        this.setState({ errors: [e] });
        browserService.scrollToTop();
        return;
      }
    }

    const args = this.prepareReturnPayload();
    if (!args) {
      return;
    }

    const draftComment = this.$getDraftCommentPayload();

    const workflowResult = await httpService.returnDP(this.state.dpRefNo, {
      args,
      ...draftComment
    });

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  clickClose = async () => {
    const args = {};
    const draftComment = this.$getDraftCommentPayload();

    await this.promiseWrapper(
      httpService.closeDp(this.state.dpRefNo, { args, ...draftComment })
    );
  };

  prepareReleasePayload = essDocsDraftId => {
    let payload = this.$getCommentPayload();
    if (this.state.bolero) {
      const parties = this.getParties();
      const forwardParties = [parties.applicant];

      const { isValid, errorNotifications } = BoleroUtils.validate(
        this.state.bolero,
        this.state.boleroRID,
        forwardParties
      );
      if (!isValid) {
        this.setState({
          loading: false,
          errors: errorNotifications
        });
        return;
      }

      const { endorsementType } =
        BOLPipe.mapBoleroFormDataToEndorsementTypePayload(this.state.bolero);
      payload = {
        ...payload,
        endorsementType
      };
    }
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      payload.referenceDraftId = essDocsDraftId;
    }

    return {
      ...payload,
      outsideTransferUpdate:
        DPCommonActions.prepareOutsideTransferUpdate.call(this)
    };
  };

  changeInvoiceInput = (event, shouldGoNextTab) =>
    DPCommonActions.changeInvoiceInput.call(this, event, shouldGoNextTab);

  changeInput = (data, shouldGoNextTab) => {
    let currentErrors = this.state.errors;
    currentErrors = currentErrors.filter(
      x => x._type !== get(this.currentDocument, 'props.name')
    );
    this.setState(
      {
        [this.state.currentForm]: data,
        valid: {
          ...this.state.valid,
          [get(this.currentDocument, 'props.name')]: true
        },
        errors: currentErrors
      },
      () => {
        if (shouldGoNextTab) nextDocument();
      }
    );
  };

  changeOtherDocInput(otherDocSubtype, shouldGoNextTab) {
    this.setState(
      state => {
        let currentErrors = state.errors.filter(
          x => x._type !== get(this.currentDocument, 'props.name')
        );
        if (
          !!otherDocSubtype &&
          !!otherDocSubtype.attachments &&
          otherDocSubtype.attachments.length > 0
        ) {
          otherDocSubtype.attachments.map(x => {
            x.subtype = state.clickedOtherDocsSubtype;
            return x;
          });
        }

        return {
          valid: { ...state.valid, [state.clickedOtherDocsSubtype]: true },
          errors: currentErrors,
          otherDocs: {
            ...state.otherDocs,
            [state.clickedOtherDocsSubtype]: otherDocSubtype
          }
        };
      },
      () => {
        if (shouldGoNextTab) {
          nextDocument();
        }
      }
    );
  }

  requestForwardEssDocs = async () => {
    return await essDocsService.requestForwardEssDocs(
      this.getEssDocData(),
      get(this.state.__doc__, 'lc._data.props.parties.applicant'),
      false,
      get(this.state.__doc__, 'lc._data.props.issuedLCRef')
    );
  };

  release = async () => {
    let essDocsDraftId;
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      if (!(await essDocsService.createConfirm2FAWindow())) {
        return;
      }

      this.setState({ isEssDocsFormDisabled: true });

      try {
        essDocsDraftId = await this.requestForwardEssDocs();
      } catch (e) {
        this.setState({ errors: [e] });
        browserService.scrollToTop();
        return;
      }
    }

    const args = this.prepareReleasePayload(essDocsDraftId);
    if (!args) {
      return;
    }

    const draftComment = this.$getDraftCommentPayload();
    const workflowResult = await httpService.releaseDocuments(
      this.state.dpRefNo,
      { args, ...draftComment }
    );

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  prepareSetPaymentDueDatePayload = () => ({
    maturityDate: this.state.maturityDate
  });

  setPaymentDueDate = async () => {
    const args = this.prepareSetPaymentDueDatePayload();
    const draftComment = this.$getDraftCommentPayload();

    const workflowResult = await httpService.setPaymentDueDate(
      this.state.dpRefNo,
      { args, ...draftComment }
    );

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  prepareSetPaymentDueDateAndReleasePayload = essDocsDraftId => {
    const releasePayload = this.prepareReleasePayload(essDocsDraftId);
    if (!releasePayload) {
      return;
    }

    return {
      ...this.prepareSetPaymentDueDatePayload(),
      ...releasePayload
    };
  };

  setPaymentDueDateAndRelease = async () => {
    let essDocsDraftId;
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      if (!(await essDocsService.createConfirm2FAWindow())) {
        return;
      }

      this.setState({ isEssDocsFormDisabled: true });

      try {
        essDocsDraftId = await this.requestForwardEssDocs();
      } catch (e) {
        this.setState({ errors: [e] });
        browserService.scrollToTop();
        return;
      }
    }

    const args = this.prepareSetPaymentDueDateAndReleasePayload(essDocsDraftId);
    if (!args) {
      return;
    }

    const draftComment = this.$getDraftCommentPayload();

    const workflowResult = await httpService.setPaymentDueDateAndReleaseDoc(
      this.state.dpRefNo,
      { args, ...draftComment }
    );

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  onPreviewClick = () => {
    if (
      this.state.documentsSource === 'ESSDOCS' &&
      (this.state.isReleaseFlow || this.state.isReturnFlow) &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      const essDocsData = this.getEssDocData();
      const essDocsFormStatus = this.state.isReturnFlow
        ? ESS_DOCS_FORM_STATUS.essDocs_return
        : get(essDocsData, 'formStatus');
      const { isValid, errorNotifications } = EssDocsUtils.validate(
        essDocsData.formData,
        essDocsFormStatus
      );
      if (!isValid) {
        this.setState({
          loading: false,
          errors: errorNotifications
        });
        browserService.scrollToTop();
        return;
      }
    }

    this.preview(this.state.callback);
  };

  /**
   * @override
   */
  updateDraft = async () => {
    if (this.state.draft) {
      let flow = this.state.draft.action.flow;
      let args = null;
      let essDocsDraftId;

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData)
      ) {
        try {
          if (!(await essDocsService.createConfirm2FAWindow())) {
            return;
          }
          this.setState({ isEssDocsFormDisabled: true });

          switch (flow) {
            case DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS:
            case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
              essDocsDraftId = await this.requestForwardEssDocs();
              break;
            case DP_DRAFT_FLOW.BANK_RETURN:
              await essDocsService.requestReturnEssDocs(this.getEssDocData());
              break;
          }
        } catch (e) {
          this.setState({ errors: [e] });
          browserService.scrollToTop();
          return;
        }
      }

      switch (flow) {
        case DP_DRAFT_FLOW.ISSUING_BANK_CLOSE:
          args = this.$getCommentPayload();
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS:
          args = this.prepareReleasePayload(essDocsDraftId);
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE:
          args = this.prepareSetPaymentDueDatePayload();
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC:
          args = this.prepareSetPaymentDueDateAndReleasePayload(essDocsDraftId);
          break;
        case DP_DRAFT_FLOW.BANK_RETURN:
          args = this.prepareReturnPayload();
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_PRESENTATION:
          args = this.$getCommentPayload();
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_NOTIFY_DISCREPANCIES:
          args = await this.prepareAcceptAsDiscrepantPayload();
          break;
        case DP_DRAFT_FLOW.ISSUING_BANK_ACCEPT_WAIVER:
          args = this.$getCommentPayload();
          break;
      }

      if (!args) {
        return;
      }

      await this.promiseWrapper(
        draftService.updateDraft(this.state.draftId, {
          args,
          ...this.$getDraftCommentPayload()
        })
      );
    }
  };

  changeMaturityDate = maturityDate => {
    this.setState({
      maturityDate
    });
  };

  render() {
    const { t } = this.props;
    const isDoubleConfirm = this.state.commentAndConfirm;
    const isPreview = this.state.currentForm === 'dppreview';
    const canDoEssDocsActions =
      this.state.documentsSource === 'ESSDOCS'
        ? userService.hasEssDocsAccount()
        : true;
    const canEssDocsReturn =
      this.state.documentsSource === 'ESSDOCS'
        ? this.getEssDocData()?.draft
          ? this.getEssDocData().draft.flowName === ESS_DOCS_DRAFT_FLOW.RETURN
          : true
        : true;
    const canAcceptDP =
      this.state.documentsSource === 'ESSDOCS'
        ? !this.getEssDocData()?.draft // essDocs doesn't require essDocs transfer / return, must block if it has draft
        : true;

    const displayDCDraftActions =
      ['issuingBankDraftEdit', 'draftVerify', 'draftApprove'].includes(
        this.state.dcForm
      ) && this.state.dcDraft;

    const displayDPDraftActions =
      [
        'draftEdit',
        'draftVerify',
        'draftApprove',
        'release',
        'release_actionView',
        'close',
        'approve',
        'approve_actionView',
        'advise',
        'advise_actionView',
        'waive',
        'return',
        'return_actionView'
      ].indexOf(this.state.form) !== -1 &&
      userService.userType === USER_TYPE.issuer;
    const displayDoubleConfirm =
      !this.state.isDraft &&
      this.state.commentAndConfirm &&
      this.state.currentForm !== 'dppreview';
    const displayPreview = this.state.currentForm === 'dppreview';
    const displayWaiveActions =
      !this.state.isDraft &&
      this.state.form === 'waive' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayReturnActions =
      !this.state.isDraft &&
      this.state.form === 'return_actionView' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayApproveActions =
      !this.state.isDraft &&
      this.state.form === 'approve_actionView' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayReleaseActions =
      !this.state.isDraft &&
      this.state.form === 'release_actionView' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayCloseActions =
      !this.state.isDraft &&
      this.state.form === 'close' &&
      !isDoubleConfirm &&
      !isPreview;
    const displayAdviseActions =
      !this.state.isDraft &&
      this.state.form === 'advise_actionView' &&
      !isDoubleConfirm &&
      !isPreview &&
      this.state.maturityDate;
    const displayBackToActionView = [
      'approve_actionView',
      'release_actionView',
      'return_actionView',
      'advise_actionView'
    ].includes(this.state.prevFormState);

    const somethingToDo = some(
      [
        displayDPDraftActions,
        displayDoubleConfirm,
        displayPreview,
        displayApproveActions,
        displayWaiveActions,
        displayReturnActions,
        displayReleaseActions,
        displayCloseActions,
        displayAdviseActions,
        displayBackToActionView
      ],
      condition => !!condition
    );

    const isPendingSend = this.getInterimStatusInfo()?.pending ?? false;

    return this.renderContainer(
      <React.Fragment>
        {displayDCDraftActions && this.state.currentForm === 'lc' && (
          <Row className="no-print dp-action has-border-bottom">
            {this.renderDCDraftButtons()}
          </Row>
        )}
        {somethingToDo && this.state.container !== 'LC' && (
          <Row className="no-print dp-action has-border-bottom">
            {displayDPDraftActions &&
              !isPendingSend &&
              this.renderDPDraftButtons()}
            <div
              className="dp-action-row dp-buttons"
              data-testid="actionSection"
            >
              {this.renderActionButton([
                {
                  condition:
                    canDoEssDocsActions &&
                    canEssDocsReturn &&
                    (displayApproveActions || displayReturnActions),
                  text: t('common.button.return'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onReturnClicked
                },
                {
                  condition: canAcceptDP && displayApproveActions,
                  text: t('common.button.accept'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.preview.bind(this, this.clickAcceptAsClean)
                },
                {
                  condition: displayWaiveActions,
                  text: t('common.button.acceptWaiver'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.commentAndConfirm.bind(
                    this,
                    {},
                    this.acceptWaiver
                  )
                },
                {
                  condition: displayWaiveActions,
                  text: t('common.button.reject'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onReturnClicked
                },
                {
                  condition: canDoEssDocsActions && displayReleaseActions,
                  text: t('common.button.releaseDocuments'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onReleaseClicked
                },
                {
                  condition: displayCloseActions,
                  text: t('common.button.close'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.preview.bind(this, this.clickClose)
                },
                {
                  condition: displayAdviseActions,
                  text: t('common.button.setPaymentDueDate'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.preview.bind(this, this.setPaymentDueDate)
                },
                {
                  condition: canDoEssDocsActions && displayAdviseActions,
                  text: t('common.button.setPaymentDueDateAndReleaseDocuments'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onAdviseAndReleaseClicked
                },
                {
                  condition: displayDoubleConfirm && !displayBackToActionView,
                  text: t('common.button.cancel'),
                  primary: false,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.clickCancel.bind(this)
                },
                {
                  condition: displayPreview && this.state.canCancelPreview,
                  text: t('common.button.back'),
                  primary: false,
                  disabled: false,
                  callback: this.cancelPreview.bind(this)
                },
                {
                  condition: displayDoubleConfirm && displayBackToActionView,
                  text: t('common.button.cancel'),
                  primary: false,
                  disabled: false,
                  callback: this.backToActionView
                },
                {
                  condition: displayDoubleConfirm,
                  text: t('common.button.preview'),
                  primary: true,
                  disabled:
                    !!(
                      this.state.loading ||
                      this.state.boleroError ||
                      this.state.boleroUnknown
                    ) || !every(this.state.additionalDocuments, x => !!x),
                  callback: this.onPreviewClick
                },
                {
                  condition: displayPreview,
                  text: t('common.button.submit'),
                  primary: true,
                  disabled: false,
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
)(IssuingBankViewDP);

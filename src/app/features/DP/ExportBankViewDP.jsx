import { compose } from '@reduxjs/toolkit';
import { Row } from 'Layouts';
import { every, get, merge, some } from 'lodash';
import React from 'react';
import { withTranslation } from 'react-i18next';
import {
  browserService,
  draftService,
  userService,
  httpService
} from 'Services';
import { $expose, nextDocument, reDirectToCoverLetter } from 'Tools';
import { DPCommonActions } from './DPCommonActions';
import { handleAsyncWorkflow } from 'src/appv2/services';
import { DP_DRAFT_FLOW } from '../../constant/DP';
import {
  ESS_DOCS_DRAFT_FLOW,
  ESS_DOCS_FORM_STATUS
} from '../../constant/EssDocs';
import { USER_ROLE } from '../../../appv2/constant/User';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { BOLPipe } from '../../pipes';
import { essDocsService } from '../../services/forms/essDocs.service';
import DPUtils from '../../utils/DPUtils';

import BoleroUtils from './components/Bolero/boleroUtils';
import DemandPresentationBase from './components/DemandPresentationBase';
import EssDocsUtils from './components/EssDocs/EssDocsUtils';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { withBNOCacheAlert } from 'src/appv2/modules/app';
import autobind from 'src/app/decorators/autobind';

class ExportBankViewDP extends DemandPresentationBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.getBasicState(),
      isEssDocsShownOrigin: true,
      isEssDocsShown: true,
      isRevertEndorsementEssDocsFlow: false,
      isEssDocsFormDisabled: false,
      noticeOfCompleteness: null,
      canPartyEditTransferForm: true
    };

    switch (userService.currentRole) {
      case 'confirmingBank':
        this.noticeOfDiscrepanciesKey = 'noticeOfDiscrepanciesByConfirmingBank';
        this.remittanceInstrKey = 'remittanceInstrByConfirmingBank';
        break;
      case 'availableWithBank':
        this.remittanceInstrKey = 'remittanceInstrByPresentingBank';
        break;
      case 'nominatedBank':
        this.noticeOfDiscrepanciesKey = 'noticeOfDiscrepanciesByNominatedBank';
        this.remittanceInstrKey = 'remittanceInstrByNominatedBank';

        break;
    }

    $expose('exportBankViewDP', this);
  }

  componentDidUpdate(prevProps, prevState) {
    this.isModeOfTransferSupported = isVersionCompatible(
      Feature.TransferForm,
      this.state.contractVersion
    );
    // sync essDocs draft flow with this.state.isRevertEndorsementEssDocsFlow
    if (
      this.state.draft?.flowName &&
      this.state.draft?.flowName !== prevState.draft?.flowName
    ) {
      this.setState({
        isRevertEndorsementEssDocsFlow:
          this.state.draft?.flowName === ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
      });
    }

    // sync DP draft flow with this.state.isReturnFlow
    if (
      this.state.draft?.action?.flow &&
      this.state.draft?.action?.flow !== prevState.draft?.action?.flow
    ) {
      this.setState({
        isReturnFlow:
          this.state.draft?.action?.flow === DP_DRAFT_FLOW.BANK_RETURN
      });
    }
  }

  commentAndConfirm = (
    additionalDocuments,
    callback,
    redirectToNextDocument
  ) => {
    this.setState(
      {
        additionalDocuments,
        commentAndConfirm: true,
        callback: callback
      },
      () => {
        redirectToNextDocument && redirectToNextDocument();
      }
    );
    browserService.scrollToTop();
  };

  prepareForwardDPPayload = essDocsDraftId => {
    if (!this.state.presentTo) {
      this.setState({
        loading: false,
        errors: [
          {
            message: 'Missing Present To'
          }
        ]
      });
      browserService.scrollToTop();
      return void 0;
    }

    let payload = {
      noticeOfCompleteness: this.state.noticeOfCompleteness,
      nomBankLCRef: this.state.nomBankLCRef?.trim(),
      presentingBankLCRef: this.state.presentingBankLCRef?.trim(),
      ourAddress:
        this.state.presentThrough === userService.identity
          ? this.state.presentedThroughAddress
          : this.state.nominatedBankAddress,
      additionalDiscrepancies: [],
      remittanceInstructions: this.state[this.getRemittanceInstrKey()],
      presentTo: this.state.presentTo,
      ...this.$getCommentPayload()
    };

    if (this.isModeOfTransferSupported) {
      payload['outsideTransferUpdate'] =
        DPCommonActions.prepareOutsideTransferUpdate.call(this);
    }

    if (this.state.bolero) {
      const parties = this.getParties();
      const forwardParties = [parties.applicant, parties.issuer];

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

      const endorsementTypePayload =
        BOLPipe.mapBoleroFormDataToEndorsementTypePayload(this.state.bolero);
      payload = {
        ...payload,
        ...endorsementTypePayload
      };
    }

    if (
      this.state.documentsSource === 'ESSDOCS' &&
      EssDocsUtils.isHolder(this.state.essDocs?.formData)
    ) {
      payload.referenceDraftId = essDocsDraftId;
    }

    return payload;
  };

  requestForwardEssDocs = async () => {
    const lcReference = get(this.state.__doc__, 'lc._data.props.issuedLCRef');
    const essDocsData = this.getEssDocData();
    // TODO: Very dirty fix as it's not supposed to have CHECK or APPROVE action only in an eSet draft
    // Need to re-work the integration of MCA flow and 2FA flow.
    if (essDocsData?.draft) {
      const allowedActions = (
        essDocsData?.eSetActions?.draftActions ?? []
      ).find(it => it.flowName === essDocsData?.draft?.flowName);
      if (allowedActions.approveActions.includes('CREATE')) {
        return await essDocsService.requestForwardEssDocs(
          essDocsData,
          this.state.presentTo,
          true,
          lcReference
        );
      } else if (
        allowedActions.approveActions.includes('CHECK') ||
        allowedActions.approveActions.includes('APPROVE')
      ) {
        return await essDocsService.approveForwardEssDocs(essDocsData);
      } else {
        return;
      }
    }

    return await essDocsService.requestForwardEssDocs(
      essDocsData,
      this.state.presentTo,
      true,
      lcReference
    );
  };

  getRemittanceInstrKey = () => {
    if (userService.userType === 'adviser') {
      const identity = userService.identity;
      const isNominatedBank = get(
        this.getDoc(),
        'lc._data.props.parties.nominatedBanks'
      ).includes(identity);
      const isConfirmingbank =
        get(this.getDoc(), 'lc._data.props.parties.confirmingBank') ===
        identity;
      const isPresentingBank =
        get(this.getDoc(), 'dp._data.presentedThrough') === identity;
      let remittanceInstrKey = 'remittanceInstrByNominatedBank'; // default fallback key

      if (isConfirmingbank) {
        remittanceInstrKey = 'remittanceInstrByConfirmingBank';
      } else if (isNominatedBank) {
        remittanceInstrKey = 'remittanceInstrByNominatedBank';
      } else if (isPresentingBank) {
        remittanceInstrKey = 'remittanceInstrByPresentingBank';
      }
      return remittanceInstrKey;
    }
  };

  forwardDP = async () => {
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

    const args = this.prepareForwardDPPayload(essDocsDraftId);
    if (!args) {
      browserService.scrollToTop();
      return;
    }

    const workflowResult = await httpService.forwardDP(this.state.dpRefNo, {
      args,
      ...this.$getDraftCommentPayload()
    });

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  prepareReturnPayload = () => {
    let payload = this.$getCommentPayload();
    if (this.state.bolero) {
      const parties = this.getParties();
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

    payload = {
      ...payload
    };

    if (this.isModeOfTransferSupported) {
      payload['outsideTransferUpdate'] =
        DPCommonActions.prepareOutsideTransferUpdate.call(this);
    }
    return payload;
  };

  returnDP = async () => {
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
      browserService.scrollToTop();
      return;
    }
    const workflowResult = await httpService.returnDP(this.state.dpRefNo, {
      args,
      ...this.$getDraftCommentPayload()
    });

    await this.promiseWrapper(handleAsyncWorkflow(workflowResult));
  };

  revertEndorsement = async () => {
    try {
      await essDocsService.requestRevertEndorsementEssDocs(
        this.getEssDocData()
      );
      this.props.history.push('/ui/request/lclist');
    } catch (e) {
      this.setState({ errors: [e] });
      browserService.scrollToTop();
    }
  };

  /**
   * @override
   */
  updateDraft = async () => {
    if (this.state.draft) {
      let args = null;
      let essDocsDraftId;

      if (
        this.state.documentsSource === 'ESSDOCS' &&
        EssDocsUtils.isHolder(this.state.essDocs?.formData)
      ) {
        try {
          if (
            this.state.draft.flowName === ESS_DOCS_DRAFT_FLOW.REVERT_ENDORSEMENT
          ) {
            await essDocsService.requestRevertEndorsementEssDocs(
              this.getEssDocData()
            );
            this.props.history.push('/ui/request/lclist');
            // not a DP action in contour, return to avoid updating the draft.
            return;
          } else {
            if (!(await essDocsService.createConfirm2FAWindow())) {
              return;
            }
            this.setState({ isEssDocsFormDisabled: true });

            switch (this.state.draft.action?.flow) {
              case DP_DRAFT_FLOW.BANK_FORWARD:
                essDocsDraftId = await this.requestForwardEssDocs();
                break;
              case DP_DRAFT_FLOW.BANK_RETURN:
                await essDocsService.requestReturnEssDocs(this.getEssDocData());
                break;
            }
          }
        } catch (e) {
          this.setState({ errors: [e] });
          browserService.scrollToTop();
          return;
        }
      }

      switch (this.state.draft.action.flow) {
        case DP_DRAFT_FLOW.BANK_FORWARD:
          args = this.prepareForwardDPPayload(essDocsDraftId);
          break;
        case DP_DRAFT_FLOW.BANK_RETURN:
          args = this.prepareReturnPayload();
          break;
      }

      if (!args) {
        browserService.scrollToTop();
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

  onPreviewButtonClicked = async () => {
    if (
      this.state.documentsSource === 'ESSDOCS' &&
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

  changeNoticeOfDiscrepanciesInput = data => {
    const additionalDocuments = merge(this.state.additionalDocuments, {
      [this.noticeOfDiscrepanciesKey]: true
    });

    this.setState(
      {
        additionalDocuments,
        [this.noticeOfDiscrepanciesKey]: data
      },
      nextDocument
    );
  };

  changeRemittanceInstructions = (key, data) => {
    const additionalDocuments = merge(this.state.additionalDocuments, {
      [key]: true
    });
    this.remittanceInstrKey = key;

    this.setState(
      {
        additionalDocuments,
        [key]: data
      },
      nextDocument
    );
  };

  changeNomBankDCRef = nomBankLCRef => {
    this.setState({ nomBankLCRef });
  };

  changePresentingBankDCRef = presentingBankLCRef => {
    this.setState({ presentingBankLCRef });
  };

  discrepancyChange = (event, kind, subtype) => {
    let discrepancies = this.state.discrepancies.filter(
      x => x.type !== kind || x.subtype !== subtype
    );
    discrepancies = discrepancies.concat(event);
    this.setState({ discrepancies });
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
          valid: {
            ...state.valid,
            [state.clickedOtherDocsSubtype]: true
          },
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

  changeConfirmation = event => {
    if (event.target.value === this.state.noticeOfCompleteness) {
      this.setState({
        noticeOfCompleteness: null
      });
    } else {
      this.setState({
        noticeOfCompleteness: event.target.value
      });
    }
  };

  onForwardButtonClicked() {
    const remittanceInstrKey = this.getRemittanceInstrKey();
    this.remittanceInstrKey = remittanceInstrKey;
    this.setState({
      isReturnFlow: false
    });
    this.commentAndConfirm(
      {
        [remittanceInstrKey]: false //true
      },
      this.forwardDP,
      reDirectToCoverLetter
    );
  }

  onReturnButtonClicked() {
    this.setState({
      isReturnFlow: true
    });
    this.commentAndConfirm({}, this.returnDP, nextDocument(2));
  }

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

  render() {
    const { t } = this.props;
    const isDoubleConfirm = this.state.commentAndConfirm;
    const isPreview = this.state.currentForm === 'dppreview';
    const isDiscrepant = !!get(this.state, 'discrepancies.length');
    const doc = this.getDoc();
    const essDocsData = this.getEssDocData();

    const presentingBank = get(doc, 'dp._data.presentedThrough');
    const nominatedBank = get(doc, 'dp._data.nominatedBank');
    const isEssDocsDP = this.state.documentsSource === 'ESSDOCS';
    const canDoEssDocsActions = userService.hasEssDocsAccount();
    const canEssDocsReturn = !!(
      essDocsData?.eSetActions?.draftActions ?? []
    ).find(it => it.flowName === ESS_DOCS_DRAFT_FLOW.RETURN);
    const canEssDocsForward = !!(
      essDocsData?.eSetActions?.draftActions ?? []
    ).find(it => {
      return (
        it.flowName === ESS_DOCS_DRAFT_FLOW.BLANK_ENDORSE ||
        it.flowName === ESS_DOCS_DRAFT_FLOW.TO_ORDER ||
        it.flowName === ESS_DOCS_DRAFT_FLOW.SEND_ORIGINAL
      );
    });

    const displayDraftActions = [
      'draftEdit',
      'draftVerify',
      'draftApprove',
      'approve'
    ].includes(this.state.form);
    const displayDoubleConfirm =
      !this.state.isDraft && this.state.commentAndConfirm && !isPreview;
    const displayPreview = this.state.currentForm === 'dppreview';
    const displayDiscrepantAction =
      ['approve'].includes(this.state.form) &&
      !this.state.isDraft &&
      !isDoubleConfirm &&
      !isPreview &&
      isDiscrepant;
    const displayCleanAction =
      ['approve'].includes(this.state.form) &&
      !this.state.isDraft &&
      !isDoubleConfirm &&
      !isPreview &&
      !isDiscrepant;
    const displayEssDocsRevertEndorsement =
      this.state.form === 'essDocs_revertEndorsement_actionView' &&
      !this.state.isDraft &&
      !isPreview;

    const somethingToDo = some(
      [
        displayDraftActions,
        displayDoubleConfirm,
        displayPreview,
        displayDiscrepantAction,
        displayCleanAction,
        displayEssDocsRevertEndorsement
      ],
      condition => !!condition
    );

    const dpRole = DPUtils.getCurrentRoleFromDP(
      doc.dp,
      userService.getIdentity()
    );
    const isPresentingBankLCRefDisabled =
      !(
        dpRole === USER_ROLE.presentingBank &&
        ['', 'approve', 'revise', 'draftEdit'].includes(this.state.form)
      ) || this.hasAdvisedDC();

    const isNominatedBankLCRefDisabled =
      !(
        dpRole === USER_ROLE.nominatedBank &&
        ['', 'approve', 'revise', 'draftEdit'].includes(this.state.form)
      ) || this.hasAdvisedDC();

    const isNoticeOfCompletenessDisabled =
      this.state.loading ||
      displayPreview ||
      ['draftVerify', 'draftApprove'].includes(this.state.form);

    const isPendingSend = this.getInterimStatusInfo()?.pending ?? false;

    return this.renderContainer(
      <React.Fragment>
        {somethingToDo && this.state.container !== 'LC' && (
          <Row className="no-print dp-action has-border-bottom">
            {displayDraftActions &&
              !(displayCleanAction || displayDiscrepantAction) &&
              !this.state.isReturnFlow && (
                <section className="lc-form-section has-margin-top">
                  <div className="lc-form-section-body">
                    <div className="lc-form-row">
                      <div
                        className="vt-col is-12"
                        onChange={this.changeConfirmation}
                      >
                        <label className="lc-form-label">
                          {t(
                            'features.DP.ExportBankViewDP.label.noticeOfCompleteness'
                          )}
                        </label>
                        <label htmlFor="COMPLETE" className="vt-checkbox">
                          <input
                            type="checkbox"
                            className="vt-radio"
                            id="COMPLETE"
                            name="noticeofcompleteness"
                            value="COMPLETE"
                            checked={
                              this.state.noticeOfCompleteness === 'COMPLETE'
                            }
                            data-testid="COMPLETE"
                            disabled={isNoticeOfCompletenessDisabled}
                          />
                          <span>
                            {t('features.DP.text.presentationComplete')}
                          </span>
                        </label>
                        <label htmlFor="BY_MAIL" className="vt-checkbox">
                          <input
                            type="checkbox"
                            className="vt-radio"
                            id="BY_MAIL"
                            name="noticeofcompleteness"
                            value="BY_MAIL"
                            checked={
                              this.state.noticeOfCompleteness === 'BY_MAIL'
                            }
                            data-testid="BY_MAIL"
                            disabled={isNoticeOfCompletenessDisabled}
                          />
                          <span>
                            {t(
                              'features.DP.text.noticeOfCompletionSentWithMailedDocuments'
                            )}
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            {displayDraftActions &&
              !isPendingSend &&
              this.renderDPDraftButtons()}
            <div className="dp-action-row dp-buttons">
              {this.renderActionButton([
                {
                  condition:
                    (displayCleanAction || displayDiscrepantAction) &&
                    (isEssDocsDP
                      ? canDoEssDocsActions && canEssDocsReturn
                      : true),
                  text: t('common.button.return'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onReturnButtonClicked.bind(this)
                },
                {
                  condition:
                    (displayCleanAction || displayDiscrepantAction) &&
                    (isEssDocsDP
                      ? canDoEssDocsActions && canEssDocsForward
                      : true),
                  text: t('common.button.forward'),
                  primary: true,
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.onForwardButtonClicked.bind(this)
                },
                {
                  condition:
                    isEssDocsDP &&
                    canDoEssDocsActions &&
                    displayEssDocsRevertEndorsement,
                  text: t('common.button.acknowledgeAndRevertEndorsements'),
                  primary: true,
                  disabled: this.state.loading,
                  callback: () => this.preview(this.revertEndorsement)
                },
                {
                  condition: displayDoubleConfirm,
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
                  disabled: !!(
                    this.state.loading ||
                    this.state.boleroError ||
                    this.state.boleroUnknown
                  ),
                  callback: this.cancelPreview.bind(this)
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
                    ) ||
                    (!this.state.isReturnFlow &&
                      (!every(this.state.additionalDocuments, x => !!x) ||
                        !this.state.presentTo ||
                        (userService.identity === presentingBank &&
                          !isPresentingBankLCRefDisabled &&
                          !this.state.presentingBankLCRef?.trim()) ||
                        (userService.identity === nominatedBank &&
                          !isNominatedBankLCRefDisabled &&
                          !this.state.nomBankLCRef?.trim()))),
                  callback: this.onPreviewButtonClicked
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
)(ExportBankViewDP);

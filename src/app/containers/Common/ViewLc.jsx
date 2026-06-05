import { sortVersions } from 'src/appv2/utils/version';
import Error from 'Components/Common/Error';
import Spinner from 'Components/Common/Spinner';
import LcApplication from 'Components/LcForm/LcApplication';
import { Container } from 'Layouts';
import { get, set, unionBy } from 'lodash';
import { LcPipe } from 'Pipes';
import React from 'react';
import { DescriptiveStatus } from 'src/types';
import {
  draftService,
  httpService,
  lcService,
  Logger,
  userService
} from 'Services';
import { getExecuteDraftStatus } from 'src/appv2/services/draft';
import { consolidateInterimStatus } from 'src/appv2/utils/api/asyncWorkflow';
import { $expose, parseValidatedBy } from 'Tools';

import { AMENDMENT_STATUS } from '../../constant/DCAmendment';
import {
  DC_APPLICATION_DRAFT_FLOW,
  LC_STATUS
} from '../../../appv2/constant/DCApplication';
import { DP_DRAFT_FLOW } from '../../constant/DP';
import { USER_ROLE } from '../../../appv2/constant/User';
import { ENDORSED_BY_BENEFICIARY } from '../../convert/constants';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import LcStatusUtils from '../../../appv2/utils/LcStatusUtils';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';

class ViewLc extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      contentFetched: false,
      form: '',
      origin: {},
      content: {},
      files: [],
      refNo: '',
      draftComments: [],
      error: null,
      pageError: null,
      canCancelLc: false,
      lcCancellationId: null,
      shouldRedirect: false,
      interimStatus: {
        loc: null,
        locApp: null,
        amendments: null,
        presentations: null
      }
    };
    this.syncRole();

    $expose('viewLc', this);
  }

  async componentDidMount() {
    let form = this.role.user + 'View';
    let id = this.props.match.params.id;
    let draftId = this.props.match.params.draftId;
    let type;
    let isDraft = !!draftId;
    let interimStatus = {
      locApp: null,
      loc: null,
      amendments: null,
      presentations: null
    };

    if (!id) {
      type = 'prelcapp';
    } else {
      type = this.props.match.params.type;
    }

    let draftPromise = Promise.resolve();
    let lcStatePromise = Promise.resolve();
    let lcAppStatePromise = Promise.resolve();

    const lcCancellationId = await httpService.canCancelLc(id);
    if (lcCancellationId && userService.currentRole === USER_ROLE.issuingBank) {
      this.setState({
        canCancelLc: true,
        lcCancellationId
      });
    }

    if (isDraft) {
      const asyncStatus = await getExecuteDraftStatus(draftId);
      draftPromise = draftService.getDraft(draftId).catch(err => {
        let message = get(err, 'response.data.message');
        if (
          (message && message.includes('DraftNotFoundException')) ||
          asyncStatus.status === 'COMPLETED'
        ) {
          let redirectPath = window.location.pathname.replace(
            /\/draft\/[a-z0-9-]{36}/,
            ''
          );
          this.props.history.replace(redirectPath);
          isDraft = false;
          return Promise.resolve(undefined);
        } else {
          return Promise.reject(err);
        }
      });
    }

    if (type === 'prelcapp') {
      lcAppStatePromise = draftPromise.then(draftPromiseResponse => {
        return Promise.resolve({
          linearId: get(draftPromiseResponse, '_datas[0].linearId', {}),
          _data: { props: draftPromiseResponse.action.args.props }
        });
      });
    } else if (type === 'lcapp') {
      lcAppStatePromise = httpService.getLcApp(id);
    } else if (type === 'lc') {
      let lcappResponse = null;
      let lcResponse = null;

      try {
        lcappResponse = await httpService.getLcApp(id);
      } catch (e) {
        Logger.error(e);
      }

      try {
        if (lcappResponse) {
          lcResponse = await lcService.getLcByAppLinearId(id, lcappResponse);
        } else {
          lcResponse = await httpService.getLc(id);
        }
      } catch (e) {
        Logger.error(e);
        try {
          // I don't know what I'm doing here....
          lcResponse = await lcService.getLcByAppLinearId(id);
        } catch (e) {
          Logger.error(e);
        }
      }

      if (lcappResponse && lcResponse) {
        set(
          lcappResponse,
          '_data.confirmation',
          get(lcResponse, '_data.confirmation')
        );
        set(
          lcappResponse,
          '_data.confirmationRequested',
          get(lcResponse, '_data.confirmationRequested')
        );
        set(
          lcappResponse,
          '_data.canRequestConfirmation',
          get(lcResponse, '_data.canRequestConfirmation')
        );
        set(lcappResponse, '_data.props', get(lcResponse, '_data.props'));
      }

      lcStatePromise = Promise.resolve(lcResponse);
      lcAppStatePromise = Promise.resolve(lcappResponse);
    }

    Promise.all([draftPromise, lcAppStatePromise, lcStatePromise])
      .then(async ([draft, lcAppState, lcState]) => {
        const state =
          type === 'lc' &&
          (!lcAppState || lcState?._data?.status === 'CANCELLED')
            ? lcState
            : lcAppState;

        interimStatus = consolidateInterimStatus(
          lcState,
          lcAppState,
          null,
          null
        );

        const isRequestingConfirmation =
          get(state, '_data.confirmation') === false &&
          get(state, '_data.confirmationRequested') === true;
        let draftMergeState = {};
        let updateObj = {
          refNo: get(state, 'ref'),
          interimStatus: interimStatus
        };

        set(state, '_data.props.issueDate', get(state, '_data.issueDate'));
        set(
          state,
          '_data.props.totalAmountDrawn',
          get(state, '_data.totalAmountDrawn')
        );

        if (state && draft) {
          draftMergeState = {
            linearId: state.linearId,
            ...state._data,
            ...draft.action.args
          };

          switch (get(draft, 'action.flow')) {
            case DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE:
              if (get(draft, 'action.args.waiverProps')) {
                set(
                  draftMergeState,
                  'props',
                  get(draft, 'action.args.waiverProps')
                );
              }
              set(
                draftMergeState,
                'props.issuedLCRef',
                get(draft, 'action.args.lcReference')
              );
              set(
                draftMergeState,
                'props.issuerClause',
                get(draft, 'action.args.clause')
              );
              set(
                draftMergeState,
                'props.instructionsToPayingBank',
                get(draft, 'action.args.instructionsToPayingBank')
              );
              break;
            case DC_APPLICATION_DRAFT_FLOW.BANK_REJECT:
              if (get(draft, 'action.args.waiverProps')) {
                set(
                  draftMergeState,
                  'props',
                  get(draft, 'action.args.waiverProps')
                );
              }
              break;
            case DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE:
              set(
                draftMergeState,
                'props.advisedLCRef',
                get(draft, 'action.args.lcReference')
              );
              break;
            case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION:
            case DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION:
              set(
                draftMergeState,
                'props.confirmedLCRef',
                get(draft, 'action.args.lcReference')
              );
              break;
            case DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE:
              set(
                draftMergeState,
                'props.availableWithLCRef',
                get(draft, 'action.args.lcReference')
              );
              break;
          }
        }

        if (isDraft) {
          if (type === 'lcapp' || type === 'prelcapp') {
            updateObj.form = this.getLcApplicationForm(
              form,
              draftMergeState,
              draft.action.flow,
              draft.action.validatedBy
            );
            updateObj.origin = LcPipe.toForm(draftMergeState.props);
            updateObj.linearId = draft.action.id;
            updateObj.appLinearId = get(draft, '_datas[0].linearId.id');
            updateObj.originalData = draftMergeState;
            updateObj.content = LcPipe.toForm(draftMergeState.props);
            updateObj.files = draftMergeState.props.attachments;
            updateObj.isFlexibleWorkflow = draftMergeState.waiver;
            updateObj.draftComments = draft.action.draftComments;
            updateObj.isDraft = true;
            updateObj.draftActionFlow = get(draft, 'action.flow');
          } else if (type === 'lc') {
            updateObj.form = this.getLcApplicationForm(
              form,
              draftMergeState,
              draft.action.flow,
              draft.action.validatedBy
            );
            updateObj.origin = LcPipe.toForm(state._data.props);
            updateObj.appLinearId = get(draft, '_datas[0].linearId.id');
            updateObj.linearId = draft.action.id;
            updateObj.originalData = draftMergeState;
            updateObj.content = LcPipe.toForm(state._data.props);
            updateObj.files = state._data.props.attachments;
            updateObj.isFlexibleWorkflow = draftMergeState.waiver;
            updateObj.draftComments = draft.action.draftComments;
            updateObj.isDraft = true;
            updateObj.draftActionFlow = get(draft, 'action.flow');
          }

          updateObj.form = this.getLcDraftForm(
            updateObj.form,
            draft.action.flow,
            draft.action.validatedBy
          );
        }

        if (state) {
          if (!isDraft) {
            switch (type) {
              case 'lcapp':
                updateObj.form = this.getLcApplicationForm(form, state._data);
                break;
              case 'lc':
                if (isRequestingConfirmation) {
                  updateObj.form = this.getLcApplicationForm(form, state._data);
                } else {
                  updateObj.form = this.getLcForm(form, state._data, state);
                }
                break;
            }

            updateObj.origin = LcPipe.toForm(state._data.props);
            updateObj.originalData = state._data;
            updateObj.content = LcPipe.toForm(state._data.props);
            updateObj.files = state._data.props.attachments;
            updateObj.isFlexibleWorkflow = state._data.waiver;
            updateObj.appLinearId = id;
            updateObj.linearId = id;
          }
        }

        updateObj.__draft__ = draft;
        updateObj.__state__ = state;

        if (type !== 'prelcapp') {
          const history = await lcService.getLocAppHistoryWithConfirmation(
            id,
            get(state, '_data.locList[0].id')
          );
          history.sort(
            (prev, next) =>
              get(next, '_data.facts.lastChangedTime') -
              get(prev, '_data.facts.lastChangedTime')
          );
          if (
            [
              LC_STATUS.issuance_submittedToBeneficiary,
              LC_STATUS.issuance_updatedByBeneficiary,
              LC_STATUS.issuance_rejectedByIssuingBank
            ].includes(get(state, '_data.issuanceStatus')) &&
            !isDraft &&
            history.length > 1
          ) {
            const theLastButOneHistory = history[1];
            set(
              updateObj,
              'origin',
              LcPipe.toForm(
                get(theLastButOneHistory, '_data.props', state._data.props)
              )
            );
            set(
              updateObj,
              'originalData.props',
              get(theLastButOneHistory, '_data.props', state._data.props)
            );
          }
          /** @description
           * contract version not available in lc state object, and lcAppState not available if cancelled.
           * manually restored from history
           */
          if (updateObj.originalData.status === DescriptiveStatus.CANCELLED) {
            updateObj.__state__._data.contractVersion = sortVersions(
              history.map(entity => entity._data.contractVersion)
            )[0];
          }
        }

        userService.setCurrentRole(
          currentRoleFromLcParties(
            userService.getIdentity(),
            state?._data?.props?.parties
          ) ?? USER_ROLE.applicant
        );
        this.syncRole();

        updateObj.files = unionBy(updateObj.files, 'name');

        this.setState(updateObj);
      })
      .then(() => {
        this.setState({
          contentFetched: true
        });
      })
      .catch(e => {
        Logger.error(e);
        this.setState({
          pageError: e
        });
      });
  }

  syncRole() {
    this.role = {
      user: userService.currentRole,
      identity: userService.identity,
      isMaker: userService.maker,
      isChecker: userService.checker,
      isApprover: userService.approver
    };
  }

  canDraftAction(validatedBy) {
    const status = parseValidatedBy(validatedBy);

    switch (status) {
      case '000':
        return this.role.isMaker;
      case '100':
        return this.role.isChecker;
      case '111':
      case '110':
        return this.role.isApprover;
      default:
        return true;
    }
  }

  getLcApplicationForm(initForm, data, flow, validatedBy) {
    let form = initForm;
    let draftFlow = {
      [USER_ROLE.applicant]: new Set([
        DC_APPLICATION_DRAFT_FLOW.SEND_APPLICATION_TO_BENEFICIARY,
        DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION,
        DC_APPLICATION_DRAFT_FLOW.SUBMIT_APPLICATION_TO_ISSUING_BANK,
        DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION_TO_ISSUING_BANK,
        DC_APPLICATION_DRAFT_FLOW.DISCARD_APPLICATION
      ]),
      [USER_ROLE.beneficiary]: new Set([
        DC_APPLICATION_DRAFT_FLOW.UPDATE_APPLICATION
      ]),
      [USER_ROLE.issuingBank]: new Set([
        DC_APPLICATION_DRAFT_FLOW.ISSUING_BANK_ISSUE,
        DC_APPLICATION_DRAFT_FLOW.BANK_REJECT,
        DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL
      ]),
      [USER_ROLE.confirmingBank]: new Set([
        DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITH_CONFIRMATION,
        DC_APPLICATION_DRAFT_FLOW.CONFIRMING_BANK_ADVISE_WITHOUT_CONFIRMATION,
        DC_APPLICATION_DRAFT_FLOW.BANK_REJECT,
        DC_APPLICATION_DRAFT_FLOW.LOC_APPROVE_CONFIRMATION,
        DC_APPLICATION_DRAFT_FLOW.LOC_REJECT_CONFIRMATION
        // should add some flows for requested confirmation
      ]),
      [USER_ROLE.availableWithBank]: new Set([
        DC_APPLICATION_DRAFT_FLOW.AVAILABLE_WITH_BANK_ADVISE,
        DC_APPLICATION_DRAFT_FLOW.BANK_REJECT
      ]),
      [USER_ROLE.advisingBank]: new Set([
        DC_APPLICATION_DRAFT_FLOW.ADVISING_BANK_ADVISE,
        DC_APPLICATION_DRAFT_FLOW.BANK_REJECT
      ])
    };

    if (data.issuanceStatus === LC_STATUS.issuance_cancelled) {
      return 'cancelled';
    }

    const nextResponse = LcStatusUtils.getNextResponse({ _data: data });
    const canPartyRespond = LcStatusUtils.hasPartyAction(nextResponse);
    const userDraftFlow = draftFlow[this.role.user];

    switch (this.role.user) {
      case USER_ROLE.applicant:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (
          !flow &&
          this.role.isMaker &&
          data.status === 'REJECTED_AND_PENDING_APPLICANT_UPDATE'
        ) {
          form = 'applicantApprove';
        } else if (!flow && this.role.isMaker && data.status === 'REJECTED') {
          form = 'applicantReview';
        } else if (
          !flow &&
          this.role.isMaker &&
          data.status === ENDORSED_BY_BENEFICIARY
        ) {
          form = 'applicantApprove';
        }
        break;
      case USER_ROLE.beneficiary:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (
          !flow &&
          this.role.isMaker &&
          data.status === 'PENDING_BENEFICIARY_REVIEW'
        ) {
          form = 'beneficiaryApprove';
        }
        break;
      case USER_ROLE.issuingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (
          !flow &&
          this.role.isMaker &&
          data.status === 'PENDING_ISSUER_REVIEW'
        ) {
          if (data.waiver) {
            form = 'issuingBankIssue_flexibleWorkflowView';
          } else {
            form = 'issuingBankIssue';
          }
        }
        break;
      case USER_ROLE.confirmingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (
          !flow &&
          this.role.isMaker &&
          data.confirmation === false &&
          data.confirmationRequested === true
        ) {
          form = AMENDMENT_STATUS.RESPOND_REQUESTED_CONFIRMATION.formName;
        } else if (!flow && canPartyRespond && this.role.isMaker) {
          form = 'confirmingBankConfirm';
        }
        break;
      case USER_ROLE.availableWithBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (!flow && canPartyRespond && this.role.isMaker) {
          form = 'availableWithBankAdvise';
        }
        break;
      case USER_ROLE.advisingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        } else if (!flow && this.role.isMaker) {
          if (
            this.role.identity === get(data, 'props.parties.advisingBank') &&
            this.role.identity === get(data, 'props.parties.confirmingBank') &&
            ['WITH', 'MAY_ADD'].includes(get(data, 'props.confirmation'))
          ) {
            form = 'advisingBankConfirmAndAdvise';
          } else if (canPartyRespond) {
            form = 'advisingBankAdvise';
          }
        }
        break;
    }

    return form;
  }

  getLcForm(initForm, data, response) {
    let flow = get(response, 'drafts[0].action.flow');
    let validatedBy = get(response, 'drafts[0].action.validatedBy');
    let form = initForm;
    let status = data.status;
    const nextResponseParties =
      LcStatusUtils.getNextResponse({ _data: data })?.identities ?? [];
    const currentIdentity = userService.getIdentity();

    if (status === 'CANCELLED') {
      return 'cancelled';
    }

    if (!nextResponseParties.includes(currentIdentity)) {
      return form;
    }

    switch (this.role.user) {
      case USER_ROLE.applicant:
        if (this.role.isMaker === false) {
          return form;
        }
        form = 'startCreateAmend';
        break;

      case USER_ROLE.beneficiary: {
        if (this.role.isMaker === false) {
          return form;
        }
        const canRequestConfirmation =
          response?._data?.props?.confirmation === 'MAY_ADD' &&
          response?._data?.lcResponse.confirmingParty &&
          data.confirmation === false &&
          data.confirmationRequested === false;

        if (canRequestConfirmation) {
          form = 'beneficiaryRequestConfirmAmendAndDemand';
        } else if (
          data.confirmation === false &&
          data.confirmationRequested === true
        ) {
          form = 'beneficiaryRequestedConfirmation';
        } else {
          form = 'beneficiaryAmendAndDemand';
        }
        break;
      }

      case USER_ROLE.confirmingBank:
      case USER_ROLE.availableWithBank:
      case USER_ROLE.advisingBank:
        return this.getLcApplicationForm(form, data, flow, validatedBy);
    }

    return form;
  }

  getLcDraftForm(initForm, flow, validatedBy) {
    let form = initForm;
    let draftFlow = {
      [USER_ROLE.applicant]: new Set([]),
      [USER_ROLE.beneficiary]: new Set([
        DC_APPLICATION_DRAFT_FLOW.LOC_REQUEST_CONFIRMATION,
        DP_DRAFT_FLOW.BENEFICIARY_SUBMIT
      ]),
      [USER_ROLE.issuingBank]: new Set([DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL]),
      [USER_ROLE.confirmingBank]: new Set([]),
      [USER_ROLE.availableWithBank]: new Set([]),
      [USER_ROLE.advisingBank]: new Set([
        DC_APPLICATION_DRAFT_FLOW.LOC_APPROVE_CONFIRMATION,
        DC_APPLICATION_DRAFT_FLOW.LOC_REJECT_CONFIRMATION
      ])
    };

    if (!this.role.isMaker && !this.role.isChecker && !this.role.isApprover) {
      return '';
    }

    const userDraftFlow = draftFlow[this.role.user];

    switch (this.role.user) {
      case USER_ROLE.applicant:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
      case USER_ROLE.beneficiary:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
      case USER_ROLE.issuingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
      case USER_ROLE.confirmingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
      case USER_ROLE.availableWithBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
      case USER_ROLE.advisingBank:
        if (userDraftFlow.has(flow)) {
          form = this.getDraftFormName(validatedBy);
        }
        break;
    }

    return form;
  }

  getDraftFormName(validatedBy) {
    const maker = get(validatedBy, 'maker');
    const checker = get(validatedBy, 'checker');
    const approvers = get(validatedBy, 'approvers', []);
    const involvedRolesSet = new Set([maker, checker].concat(approvers));
    const canActOnDraft = this.canDraftAction(validatedBy);

    if (!canActOnDraft || involvedRolesSet.has(userService.scopedId)) {
      return 'draftView';
    }

    if (!maker && !checker) {
      if (['applicant'].includes(userService.currentRole)) {
        return 'draftEdit';
      } else {
        return userService.currentRole + 'DraftEdit';
      }
    }
    if (maker && !checker) {
      return 'draftVerify';
    }
    if (maker && checker) {
      return 'draftApprove';
    }
  }

  renderError() {
    let pageError = this.state.pageError || {};

    return (
      <Container className="is-full has-border-horizontal is-background-white">
        <Error type={pageError.error} message={pageError.message} />
      </Container>
    );
  }

  renderSpinner() {
    return (
      <Container className="is-full">
        <div className="dp-side-container is-primary no-print">
          <div className="dp-side is-full"></div>
        </div>
        <Spinner></Spinner>
      </Container>
    );
  }

  render() {
    if (this.state.pageError) {
      return this.renderError();
    }

    if (!this.state.contentFetched) {
      return this.renderSpinner();
    }

    return (
      <LcApplication
        originalData={this.state.originalData}
        loc={get(this.state, '__state__._data')}
        form={this.state.form}
        content={this.state.content}
        origin={this.state.origin}
        files={this.state.files}
        isFlexibleWorkflow={this.state.isFlexibleWorkflow}
        refNo={this.state.refNo}
        linearId={this.state.linearId}
        appLinId={this.props.match.params.id}
        draft={this.state.__draft__}
        draftComments={this.state.draftComments}
        draftActionFlow={this.state.draftActionFlow}
        lcCancellationId={this.state.lcCancellationId?.id}
        interimStatus={this.state.interimStatus}
      />
    );
  }
}

export default withDCAccessCheck()(ViewLc);

import LcApplication from 'Components/LcForm/LcApplication';
import { Col, Container } from 'Layouts';
import { get } from 'lodash';
import { LcPipe } from 'Pipes';
import React from 'react';
import { httpService, Logger } from 'Services';
import autobind from 'src/app/decorators/autobind';
import {
  consolidateInterimStatus,
  hasPendingDPAsyncState,
  hasPendingAmendAsyncState
} from 'src/appv2/utils/api/asyncWorkflow';
import {
  draft,
  draftActionFlow,
  draftIsAmendment,
  draftIsPresentation
} from 'src/appv2/utils/api/draft';
import { currentRoleFromLcParties } from 'src/appv2/utils/api/utils';

import Spinner from '../../components/Common/Spinner';
import { AMENDMENT_STATUS } from '../../constant/DCAmendment';
import { DC_APPLICATION_DRAFT_FLOW } from '../../../appv2/constant/DCApplication';
import { DRAFT_STATUS } from '../../constant/Draft';
import { USER_ROLE } from '../../../appv2/constant/User';
import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { lcService, userService } from '../../services';
import LocAmendUtils from '../../utils/dcAmendment/LocAmendUtils';

class AmendLc extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      formName: '',
      loc: null,
      locAmendMap: {},
      contentFetched: false,
      interimStatus: {
        loc: null,
        locApp: null,
        amendments: null,
        presentations: null
      }
    };
  }

  async getFormContent() {
    const { id: appLinearId } = this.props.match.params;
    let locAmendMap = await httpService.getAllAmendmentsByAppLinearId(
      appLinearId
    );

    const amendmentList = LocAmendUtils.convertLocAmendMapToList(locAmendMap);
    const latestLocAmend = amendmentList[0];

    const [locApp, loc, dps] = await Promise.all([
      httpService.getLcApp(appLinearId).catch(() => ({
        _data: {
          props: latestLocAmend._data.originalProps,
          linearId: latestLocAmend._data.appLinId
        }
      })),
      lcService.getLcByAppLinearId(appLinearId).catch(() => ({
        _data: {
          props: latestLocAmend._data.originalProps,
          appLinId: latestLocAmend._data.appLinId
        }
      })),
      httpService.getDPsByAppLinId(appLinearId).catch(() => [])
    ]);

    const dpsMap = dps.reduce((acc, dp) => {
      const dpLinearId = get(
        dp,
        '_data.linearId.id',
        get(dp, 'drafts[0]._data.linearId.id')
      );
      acc[dpLinearId] = dp;
      return acc;
    }, {});

    locAmendMap = LocAmendUtils.massageLocAmendMap(locApp?._data?.props)(
      locAmendMap
    );

    const userRole = currentRoleFromLcParties(
      userService.getIdentity(),
      locApp?._data?.props?.parties
    );
    userService.setCurrentRole(userRole);

    let hasDPWIPDraft = false;
    if (userRole === USER_ROLE.beneficiary) {
      try {
        await httpService.loadAutosave(appLinearId);
        hasDPWIPDraft = true;
      } catch (err) {
        hasDPWIPDraft = false;
      }
    }

    const interimStatus = consolidateInterimStatus(
      loc,
      locApp,
      amendmentList,
      dps
    );

    this.setState({
      formName: this.getFormName(loc, locAmendMap, locApp),
      locApp,
      loc,
      locAmendMap,
      dpsMap,
      hasDPWIPDraft,
      contentFetched: true,
      interimStatus
    });
  }

  async componentDidMount() {
    try {
      await this.setLCCancellationId();
      await this.getFormContent();
    } catch (e) {
      Logger.error(e);
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.form !== this.props.form && this.state.loc) {
      this.setState({
        formName: this.getFormName(
          this.state.loc,
          this.state.locAmendMap,
          this.state.locApp
        )
      });
    }
  }

  setLCCancellationId = async () => {
    const lcCancellationId = await httpService.canCancelLc(
      this.props.match.params.id
    );
    if (lcCancellationId) {
      await this.setState({ lcCancellationId: lcCancellationId.id });
    }
  };

  getFormName = (loc, locAmendMap, locApp) => {
    if (loc?._data?.status === 'CANCELLED') {
      return 'cancelled';
    }

    let hasFreshDraftAmendment = false;
    let hasActiveAmendment = false;
    if (locAmendMap) {
      const amendmentList = LocAmendUtils.convertLocAmendMapToList(locAmendMap);
      hasFreshDraftAmendment = amendmentList.some(
        LocAmendUtils.isFreshDraftAmendment
      );
      hasActiveAmendment = amendmentList.some(LocAmendUtils.isActive);
    }
    if (this.props.form === AMENDMENT_STATUS.PROPOSAL.formName) {
      switch (userService.currentRole) {
        case USER_ROLE.applicant:
          return AMENDMENT_STATUS.PROPOSAL_APPLICANT.formName;
        case USER_ROLE.beneficiary:
          return AMENDMENT_STATUS.PROPOSAL_BENEFICIARY.formName;
      }
    } else if (userService.isMaker()) {
      switch (userService.currentRole) {
        case USER_ROLE.applicant:
          if (hasFreshDraftAmendment) {
            return '';
          } else {
            return 'startCreateAmend';
          }
        case USER_ROLE.beneficiary:
          if (loc.drafts) {
            const draftName = lcService.getDraftFormName(
              get(loc, 'drafts[0].action.validatedBy')
            );
            return draftName === DRAFT_STATUS.EDIT
              ? 'beneficiaryDraftEdit'
              : draftName;
          } else if (
            locApp?._data?.props?.confirmation === 'MAY_ADD' &&
            locApp?._data?.lcResponse.confirmingParty &&
            loc._data.confirmation === false &&
            loc._data.confirmationRequested === false
          ) {
            if (hasFreshDraftAmendment) {
              return 'beneficiaryDemand';
            } else if (hasActiveAmendment) {
              return 'beneficiaryAmendAndDemand';
            } else {
              return 'beneficiaryRequestConfirmAmendAndDemand';
            }
          } else if (
            loc._data.confirmation === false &&
            loc._data.confirmationRequested === true
          ) {
            return 'beneficiaryRequestedConfirmation';
          } else {
            if (hasFreshDraftAmendment) {
              return 'beneficiaryDemand';
            } else {
              return 'beneficiaryAmendAndDemand';
            }
          }
        case USER_ROLE.issuingBank:
          if (loc.drafts) {
            const draftName = lcService.getDraftFormName(
              get(loc, 'drafts[0].action.validatedBy')
            );
            return draftName === DRAFT_STATUS.EDIT
              ? 'issuingBankDraftEdit'
              : draftName;
          } else if (this.state.lcCancellationId) {
            return 'issuingBankCancelLc';
          }
          break;
        case USER_ROLE.confirmingBank:
          if (loc.drafts) {
            const draftName = lcService.getDraftFormName(
              get(loc, 'drafts[0].action.validatedBy')
            );
            return draftName === DRAFT_STATUS.EDIT
              ? 'confirmingBankDraftEdit'
              : draftName;
          } else if (
            loc._data.confirmation === false &&
            loc._data.confirmationRequested === true
          ) {
            return AMENDMENT_STATUS.RESPOND_REQUESTED_CONFIRMATION.formName;
          }
      }
    } else {
      const draft = get(loc, 'drafts[0]');
      if (draft && draft.action.flow === DC_APPLICATION_DRAFT_FLOW.LOC_CANCEL) {
        return lcService.getDraftFormName(draft.action.validatedBy);
      }
    }
  };

  render() {
    const query = new URLSearchParams(this.props.location.search);
    const initialForm = query.get('form') || 'amendmentOverview';
    const initialCurrentForm = this.props.path.includes('propose')
      ? null
      : initialForm;
    const formData = this.state.contentFetched
      ? {
          ...LcPipe.toForm(this.state.locApp?._data?.props),
          issueDate: this.state.loc._data?.issueDate,
          totalAmountDrawn: this.state.loc._data?.totalAmountDrawn
        }
      : null;
    const { loc, interimStatus } = this.state;
    const currentDraft = draft(loc);
    const shouldIgnoreDraftActionFlow =
      (draftIsPresentation(loc) && hasPendingDPAsyncState(interimStatus)) ||
      (draftIsAmendment(loc) && hasPendingAmendAsyncState(interimStatus));
    const currentDraftActionFlow = shouldIgnoreDraftActionFlow
      ? undefined
      : draftActionFlow(loc);

    return (
      <React.Fragment>
        {this.state.contentFetched ? (
          <LcApplication
            form={this.state.formName}
            initialCurrentForm={initialCurrentForm}
            content={formData}
            origin={formData}
            originalData={this.state.loc._data}
            files={this.state.locApp?._data?.props?.attachments}
            loc={this.state.locApp?._data}
            linearId={
              this.props.match.params.draftId ||
              get(this.state.loc, 'drafts[0].action.id')
            }
            draft={currentDraft}
            draftActionFlow={currentDraftActionFlow}
            appLinId={this.props.match.params.id}
            locAmendMap={this.state.locAmendMap}
            locApp={this.state.locApp}
            dpsMap={this.state.dpsMap}
            hasDPWIPDraft={this.state.hasDPWIPDraft}
            lcCancellationId={this.state.lcCancellationId}
            interimStatus={interimStatus}
          />
        ) : (
          <Container className="is-full">
            <div className="dp-side-container is-primary no-print">
              <div className="dp-side is-full">
                <div className="dp-side-row">&nbsp;</div>
              </div>
            </div>
            <Col>
              <Spinner />
            </Col>
          </Container>
        )}
      </React.Fragment>
    );
  }
}

export default withDCAccessCheck()(autobind(AmendLc));

import { compose } from '@reduxjs/toolkit';
import get from 'lodash/get';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import {
  baseURL,
  dpwip,
  formHeaderService,
  httpService,
  toastService
} from 'Services';
import autobind from 'src/app/decorators/autobind';
import { hasBoleroError } from 'src/appv2/utils/api/vendor/bolero';
import { BoleroErrorMap } from 'src/types';

import LoaderWithError from '../../../../components/Common/LoaderWithError';
import { BOLERO_FORM_STATUS } from '../../../../constant/Bolero';
import { DP_DRAFT_FLOW } from '../../../../constant/DP';
import { USER_ROLE } from '../../../../../appv2/constant/User';
import { BOLPipe } from '../../../../pipes';
import DocumentConditions from '../DocumentConditions';

import BoleroErrorForm from './BoleroErrorForm';
import BoleroNotice from './BoleroNotice';
import BoleroUtils from './boleroUtils';
import BoleroForm from './form/BoleroForm';

class BoleroDPView extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: false,
      error: null,
      options: [],
      selectedBolero: null,
      history: [],
      myRID: '',
      boleroMap: new Map(),
      boleroFormStatus: null,
      validationErrors: {}
    };
  }

  componentDidMount() {
    this.initState();
  }

  async componentDidUpdate(prevProps) {
    if (prevProps.form !== this.props.form) {
      const partyWithBoleroMap = await this.getBoleroParties(
        this.props.form,
        this.props.isPreview,
        this.props.parties,
        this.props.draftFlow
      );
      this.setState(state => ({
        boleroFormStatus: this.getBoleroFormStatus(
          this.props.form,
          this.props.isPreview,
          state.selectedBolero,
          state.myRID,
          this.props.draftFlow
        ),
        parties: partyWithBoleroMap
      }));
    }
  }

  componentWillUnmount() {
    toastService.reset();
  }

  async initState() {
    let error;
    const { form, isPreview, content, parties, draftFlow } = this.props;

    this.setState({ loading: true });

    const myRID = await httpService.getBoleroRID(
      sessionStorage.getItem('identity')
    );
    this.setState({
      myRID
    });

    try {
      let boleroMap = new Map();
      let selectedBolero;

      if (
        content &&
        ((content.detail.documentOriginRID && content.detail.generalID) ||
          content.linearId)
      ) {
        if (content.linearId) {
          const bol = await httpService.getBolWithDraftById(content.linearId);
          const boleroProps = get(bol, '_data.boleroProps');
          selectedBolero = {
            ...BOLPipe.mapBoleroPropsToBoleroFormData(
              boleroProps,
              bol._data.attachments
            ),
            appLinId: bol._data.appLinId
          };
        } else if (
          content.detail.documentOriginRID &&
          content.detail.generalID
        ) {
          const boleroDetail = await httpService.getBoleroById(
            content.detail.documentOriginRID,
            content.detail.generalID
          );
          selectedBolero =
            BOLPipe.mapBoleroDetailToBoleroFormData(boleroDetail);
        }

        if (!selectedBolero) {
          selectedBolero = content;
        } else {
          boleroMap.set(
            `${selectedBolero.detail.documentOriginRID}_${selectedBolero.detail.generalID}`,
            selectedBolero
          );
        }

        if (content.detail.nextTransferType) {
          selectedBolero.detail.nextTransferType =
            content.detail.nextTransferType;
        }
      } else {
        const activeBoleroDetailList = httpService.getBolBBLActive();
        const bolList = httpService.getAllBol();

        (await bolList)
          .filter(bol => bol._data && bol._data.boleroProps !== null)
          .forEach(bol => {
            const boleroProps = bol._data.boleroProps;
            const attachments = bol._data.attachments;
            boleroMap.set(
              `${boleroProps.docId.originatorRID.toLowerCase()}_${boleroProps.docId.generalDocID.toLowerCase()}`,
              {
                ...BOLPipe.mapBoleroPropsToBoleroFormData(
                  boleroProps,
                  attachments
                ),
                appLinId: bol._data.appLinId
              }
            );
          });
        (await activeBoleroDetailList).forEach(boleroDetail => {
          boleroMap.set(
            `${boleroDetail.documentOriginRID.toLowerCase()}_${boleroDetail.generalID.toLowerCase()}`,
            BOLPipe.mapBoleroDetailToBoleroFormData(boleroDetail)
          );
        });
      }

      this.setState(
        {
          loading: false,
          boleroMap,
          selectedBolero,
          boleroFormStatus: this.getBoleroFormStatus(
            form,
            isPreview,
            selectedBolero,
            myRID,
            draftFlow
          )
        },
        () => {
          if (
            selectedBolero &&
            !get(selectedBolero, 'detail.attachments.length')
          ) {
            this.getBolBBLAttachment(selectedBolero);
          }
        }
      );
    } catch (e) {
      console.error(e);
      error = e;
    }

    if (parties) {
      const partyWithBoleroMap = await this.getBoleroParties(
        form,
        isPreview,
        parties,
        draftFlow
      );
      this.setState({
        parties: partyWithBoleroMap
      });
    }

    if (content && content.linearId) {
      const history = await httpService.getBolHistory(content.linearId);
      this.setState({
        history:
          history &&
          history
            .sort((pre, next) => pre.recordedDate - next.recordedDate)
            .reverse()
      });
    }

    this.setState({
      loading: false,
      error
    });
  }

  getBoleroFormStatus(form, isPreview, selectedBolero, myRID, draftFlow) {
    if (
      isPreview ||
      [
        BOLERO_FORM_STATUS.draftView,
        BOLERO_FORM_STATUS.draftVerify,
        BOLERO_FORM_STATUS.draftApprove,
        BOLERO_FORM_STATUS.draftEdit
      ].includes(form)
    ) {
      if (form === BOLERO_FORM_STATUS.close) {
        return BOLERO_FORM_STATUS.DP_VIEW;
      }
      if (selectedBolero && BoleroUtils.canTransfer(selectedBolero, myRID)) {
        if (
          draftFlow ===
            DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC ||
          draftFlow === DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS
        ) {
          return BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT;
        } else if (draftFlow === DP_DRAFT_FLOW.ISSUING_BANK_CLOSE) {
          return BOLERO_FORM_STATUS.DP_VIEW;
        } else {
          return BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT;
        }
      } else {
        return BOLERO_FORM_STATUS.DP_SELECT_BOLERO;
      }
    }

    switch (form) {
      case BOLERO_FORM_STATUS.view:
      case BOLERO_FORM_STATUS.approve_actionView:
      case BOLERO_FORM_STATUS.release_actionView:
      case BOLERO_FORM_STATUS.return_actionView:
      case BOLERO_FORM_STATUS.advise_actionView:
        if (selectedBolero && BoleroUtils.isHolder(selectedBolero, myRID)) {
          return BOLERO_FORM_STATUS.DP_HOLDER_VIEW;
        } else {
          return BOLERO_FORM_STATUS.DP_VIEW;
        }
      case BOLERO_FORM_STATUS.approve:
      case BOLERO_FORM_STATUS.return:
        if (selectedBolero && BoleroUtils.canTransfer(selectedBolero, myRID)) {
          return BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT;
        } else if (
          selectedBolero &&
          BoleroUtils.isHolder(selectedBolero, myRID)
        ) {
          return BOLERO_FORM_STATUS.DP_HOLDER_VIEW;
        } else {
          return BOLERO_FORM_STATUS.DP_VIEW;
        }
      case BOLERO_FORM_STATUS.release:
      case BOLERO_FORM_STATUS.advise:
        if (selectedBolero && BoleroUtils.canTransfer(selectedBolero, myRID)) {
          return BOLERO_FORM_STATUS.DP_TRANSFER_TO_APPLICANT_INPUT;
        } else if (
          selectedBolero &&
          BoleroUtils.isHolder(selectedBolero, myRID)
        ) {
          return BOLERO_FORM_STATUS.DP_HOLDER_VIEW;
        } else {
          return BOLERO_FORM_STATUS.DP_VIEW;
        }
      case BOLERO_FORM_STATUS.close:
        return BOLERO_FORM_STATUS.DP_VIEW;
      default:
        if (selectedBolero && BoleroUtils.canTransfer(selectedBolero, myRID)) {
          return BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT;
        } else {
          return BOLERO_FORM_STATUS.DP_SELECT_BOLERO;
        }
    }
  }

  async getBoleroParties(form, isPreview, partyMap, draftFlow) {
    const partyWithBoleroMap = new Map();
    const findBoleroRIDPromise = async (key, identity) => {
      try {
        await httpService.getBoleroRID(identity);
        partyWithBoleroMap.set(key, identity);
      } catch (e) {
        console.error(`${identity} doesn't have rID.`);
      }
    };

    let partyIdentityMap = new Map();
    if (
      isPreview ||
      [
        BOLERO_FORM_STATUS.draftView,
        BOLERO_FORM_STATUS.draftVerify,
        BOLERO_FORM_STATUS.draftApprove
      ].includes(form)
    ) {
      // special case: the following draft flow's args don't provide applicant identity as to-order party
      // need to feed applicant identity for display purpose
      // In other cases, party's identity is provided in draft flow's args, no need to feed
      if (
        draftFlow ===
          DP_DRAFT_FLOW.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC ||
        draftFlow === DP_DRAFT_FLOW.ISSUING_BANK_RELEASE_DOCUMENTS
      ) {
        partyIdentityMap.set(USER_ROLE.applicant, partyMap.applicant);
      }
    }
    switch (form) {
      case BOLERO_FORM_STATUS.edit:
      case BOLERO_FORM_STATUS.revise:
      case BOLERO_FORM_STATUS.approve:
      case BOLERO_FORM_STATUS.draftEdit:
        partyIdentityMap.set(USER_ROLE.applicant, partyMap.applicant);
        partyIdentityMap.set(USER_ROLE.beneficiary, partyMap.beneficiary);
        partyIdentityMap.set(USER_ROLE.issuingBank, partyMap.issuer);
        if (partyMap.presentTo) {
          partyIdentityMap.set(USER_ROLE.nominatedBank, partyMap.presentTo);
        }
        break;
      case BOLERO_FORM_STATUS.release:
      case BOLERO_FORM_STATUS.advise:
        partyIdentityMap.set(USER_ROLE.applicant, partyMap.applicant);
        break;
      case BOLERO_FORM_STATUS.return:
        partyIdentityMap.set(USER_ROLE.beneficiary, partyMap.beneficiary);
        if (Array.isArray(partyMap.nominatedBanks)) {
          partyMap.nominatedBanks.forEach((bankIdentity, index) => {
            partyIdentityMap.set(
              `${USER_ROLE.nominatedBank}_${index}`,
              bankIdentity
            );
          });
        }
        break;
    }
    await Promise.all(
      [...partyIdentityMap.entries()].map(([key, identity]) =>
        findBoleroRIDPromise(key, identity)
      )
    );
    return partyWithBoleroMap;
  }

  async getBolBBLAttachment(selectedBolero) {
    if (!selectedBolero) {
      return;
    }

    this.setState({ loading: true });
    try {
      const { documentOriginRID, generalID, version } = selectedBolero.detail;

      const res = await httpService.getBolBBLAttachment(
        documentOriginRID,
        generalID,
        version
      );
      let urlParams = `?docIdRID=${documentOriginRID}&docIdGeneralId=${generalID}`;
      if (version && typeof version === 'string') {
        urlParams += `&version=${version}`;
      }

      this.setState(() => ({
        selectedBolero: {
          ...selectedBolero,
          detail: {
            ...selectedBolero.detail,
            attachments: [
              {
                name:
                  get(selectedBolero, 'detail.bolero.attachmentName') ||
                  'Bolero document',
                binaryData: res,
                fileUrl: baseURL + '/bol/bolero/bbl/attachment' + urlParams
              }
            ]
          }
        }
      }));
    } catch (e) {
      this.setState({ error: e });
    }

    this.setState({ loading: false });
  }

  handleBoleroFormChange(event) {
    if (event.fieldName === 'bolero') {
      const selectedBolero = event.value;
      const boleroFormStatus = BoleroUtils.canTransfer(
        selectedBolero,
        this.state.myRID
      )
        ? BOLERO_FORM_STATUS.DP_TRANSFERABLE_BOLERO_INPUT
        : BOLERO_FORM_STATUS.DP_SELECT_BOLERO;
      this.setState(
        {
          selectedBolero,
          boleroFormStatus
        },
        () => this.getBolBBLAttachment(selectedBolero)
      );
    } else if (event.fieldName === 'nextTransferType') {
      this.setState(state => ({
        selectedBolero: {
          ...state.selectedBolero,
          detail: {
            ...state.selectedBolero.detail,
            nextTransferType: event.value
          }
        }
      }));
    }
  }

  clickSave(event) {
    const { t } = this.props;
    event.preventDefault();
    if (!this.state.selectedBolero) {
      return;
    }

    const { isValid, errors } = BoleroUtils.validate(
      this.state.selectedBolero,
      this.state.myRID
    );
    if (!isValid) {
      this.props.onError(t('common.error.completeAllRequiredFields'));
      this.setState({ validationErrors: errors });
    } else {
      this.props.onChange(this.state.selectedBolero, true);
      this.setState({ validationErrors: {} });
    }
  }

  async saveDraft() {
    const { t } = this.props;
    let response = await dpwip.saveDraft('billOfLading', {
      ...this.state.selectedBolero,
      __name__: 'bolero'
    });

    switch (response.type) {
      case 'SUCCESS':
        toastService.success(t('common.text.draftSaved'), [
          { text: t('common.button.ok'), callback: toastService.hide }
        ]);
        break;
      case 'ERROR':
        toastService.danger(t('common.text.failToSaveDraft'), [
          { text: t('common.button.ok'), callback: toastService.hide }
        ]);
        break;
    }
  }

  async discardDraft() {
    const { t } = this.props;
    let response = await dpwip.deleteDraft();

    switch (response.type) {
      case 'SUCCESS':
        toastService.success(t('common.text.draftDeleted'), [
          { text: t('common.button.ok'), callback: toastService.hide }
        ]);
        break;
      case 'ERROR':
        toastService.danger(t('common.text.failToDeleteDraft'), [
          { text: t('common.button.ok'), callback: toastService.hide }
        ]);
        break;
    }
  }

  withRedirect(fn, path) {
    return async () => {
      await fn();
      this.props.history.push(path);
    };
  }

  getBoleroDetailViewPath(selectedBolero, bolLinearId) {
    if (!selectedBolero) {
      return '/ui/bolero';
    }

    const params = new URLSearchParams();
    params.append('documentOriginRID', selectedBolero.detail.documentOriginRID);
    params.append('generalID', selectedBolero.detail.generalID);
    if (bolLinearId) {
      params.append('bolLinearId', bolLinearId);
    }
    return `/ui/bolero/detail?${params.toString()}`;
  }

  render() {
    const { isPreview, content, disabled, role, description, t } = this.props;
    const {
      loading,
      error,
      boleroMap,
      selectedBolero,
      history,
      myRID,
      boleroFormStatus,
      parties
    } = this.state;
    const latestHistory = history.length && history[0];
    const bolLinearId = content && content.linearId;
    const canTransfer = BoleroUtils.canTransfer(selectedBolero, myRID);

    if (!isPreview) {
      formHeaderService.setTitle(
        t('features.DP.components.Bolero.BoleroDPView.boleroDocument')
      );
      formHeaderService.toggleDraft(!disabled, {
        onDraftSave: this.saveDraft.bind(this),
        onDraftDelete: this.discardDraft.bind(this)
      });
    }

    return (
      <LoaderWithError isLoading={loading} error={error}>
        <DocumentConditions conditions={description} />

        <BoleroNotice history={history} myRID={myRID} />

        <BoleroForm
          currentStatus={boleroFormStatus}
          role={role}
          boleroList={[...boleroMap.values()].filter(
            bolero => !bolero.appLinId
          )}
          parties={parties}
          formData={selectedBolero || {}}
          onChange={this.handleBoleroFormChange}
          disabled={disabled}
          saveDraft={this.withRedirect(
            this.saveDraft,
            this.getBoleroDetailViewPath(selectedBolero, bolLinearId)
          )}
          discardDraft={this.withRedirect(
            this.discardDraft,
            this.getBoleroDetailViewPath(selectedBolero, bolLinearId)
          )}
          errors={this.state.validationErrors}
        />

        {!disabled && canTransfer && (
          <div className="lc-form-footer">
            <div className="vt-col is-12">
              <button
                data-testid="saveAndNext"
                className="vt-btn is-primary"
                onClick={this.clickSave}
              >
                {t('common.button.saveAndNext')}
              </button>
            </div>
          </div>
        )}

        {[BoleroErrorMap.TIMEDOUT, BoleroErrorMap.OTHER].includes(
          hasBoleroError(latestHistory)
        ) && (
          <BoleroErrorForm
            latestHistory={latestHistory}
            stateId={content && content.stateId}
          />
        )}
      </LoaderWithError>
    );
  }
}

export default compose(
  withRouter,
  withTranslation('', { withRef: true }),
  autobind
)(BoleroDPView);

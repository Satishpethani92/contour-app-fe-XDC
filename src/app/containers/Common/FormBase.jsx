import Spinner from 'Components/Common/Spinner';
import { FormHeader } from 'src/appv2/components/Custom/FormHeader';
import Header from 'src/appv2/components/Custom/Header';
import { Col, Container, Row } from 'Layouts';
import { get, has } from 'lodash';
import React from 'react';
import SVG from 'react-inlinesvg';
import Sticky from 'react-sticky-fill';
import {
  classNames,
  commentService,
  dpsService,
  formHeaderService,
  userService
} from 'Services';
import styled from 'styled-components';
import { format } from 'Wrappers/datefns';
import { Alert } from '@contour/ui-templates/components';
import { getAppDateTime } from 'src/appv2/utils/moment';
import {
  hasPendingAmendAsyncState,
  hasPendingDPAsyncState
} from 'src/appv2/utils/api/asyncWorkflow';
import {
  draft,
  draftIsAmendment,
  draftIsPresentation
} from 'src/appv2/utils/api/draft';

import Accordion from '../../components/Common/Accordion';
import { isFeatureAvailable } from '../../components/Common/BackwardCompatible';
import BaseHint, {
  Header as BaseHintHeader
} from '../../components/Common/BaseHint';
import NotificationBasic from '../../components/Common/notification/NotificationBasic';
import LcForm from '../../components/LcForm';
import PDFUpload from '../../components/LcForm/PDFUpload';
import { BOLERO_FORM_STATUS } from '../../constant/Bolero';
import { LC_STATUS } from '../../../appv2/constant/DCApplication';
import { DP_STATUS } from '../../constant/DP';
import { DRAFT_STATUS } from '../../constant/Draft';
import { ESS_DOCS_FORM_STATUS } from '../../constant/EssDocs';
import { USER_ROLE } from '../../../appv2/constant/User';
import DCApplicationHint from '../../features/DCApplication/components/DCApplicationHint';
import DCOverview from '../../features/DCApplication/DCOverview';
import BoleroDPView from '../../features/DP/components/Bolero/BoleroDPView';
import DPHint from '../../features/DP/components/DPHint';
import EssDocsUtils from '../../features/DP/components/EssDocs/EssDocsUtils';
import EssDocs from '../../features/DP/components/EssDocs/index';
import InstructionToAdviser from '../../features/DP/components/InstructionToAdviser';
import Invoice from '../../features/DP/components/Invoice';
import NegotiationTerms from '../../features/DP/components/NegotiationTerms';
import NoticeOfDiscrepancies from '../../features/DP/components/NoticeOfDiscrepancies';
import OtherTransportDoc from '../../features/DP/components/OtherTransportDoc';
import DPOverview from '../../features/DP/components/Overview';
import RemittanceInstructions from '../../features/DP/components/RemittanceInstructions';
import { FeatureVersionType } from '../../../appv2/featureVersion';
import DPUtils from '../../utils/DPUtils';
import { DOCUMENT_TYPE } from 'src/app/constant/DocumentType';
import { orderBy } from 'lodash';
import { ContractVersionProvider } from 'src/appv2/components/ContractVersionProvider';
import LcPropsUtils from 'src/appv2/utils/LcPropsUtils';

import ExportLOCArchive from 'src/app/features/DCApplication/ExportLOCArchive';
import { Box } from '@contour/ui-templates/components';
/**
 * @class
 * @description
 *  Form base for both DC section and DP section,
 *  this is for the consistency of UI pattern
 */
export class FormBase extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      createMessage: false,
      interimStatus: {
        loc: null,
        locApp: null,
        locAmendList: [],
        availableDPs: []
      },
      interimAmendmentStatus: {},
      interimPresentationStatus: {}
    };
    this.userRole = userService.currentRole;
    this.userType = userService.userType;
  }

  onValueChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  getFormsTitle = key => {
    switch (key) {
      case 'essDocs':
        return 'features.DP.EssDocs.header.documentFromEssDocs';
      case 'invoices':
      case 'invoice':
        return 'common.label.invoice';
      case 'bolero':
        return 'common.label.boleroTransportDocument';
      case 'otherTransportDoc':
        return 'common.label.transportDoc';
      case 'certificateOfOrigin':
        return 'common.label.certificateOfOrigin';
      case 'packingList':
        return 'common.label.packingList';
      case 'otherDocs':
      case 'otherDoc':
        return 'common.label.otherDoc';
      case 'exportDCInstructions':
        return 'common.label.coverLetterByBeneficiary';
      case 'remittanceInstrByConfirmingBank':
        return 'common.label.coverLetterByConfirmingBank';
      case 'remittanceInstrByNominatedBank':
        return 'common.label.coverLetterByNominatedBank';
      case 'remittanceInstrByPresentingBank':
        return 'common.label.coverLetterByPresentingBank';
      // legacy forms
      case 'noticeOfDiscrepanciesByNominatedBank':
        return 'Notice of Discrepancies by Nominated bank';
      case 'noticeOfDiscrepanciesByConfirmingBank':
        return 'Notice of Discrepancies by Requested confirmation party';
      case 'noticeOfDiscrepanciesByIssuer':
        return 'Notice of Discrepancies by Issuing bank';
      case 'adviceOfRefusalByNominatedBank':
        return 'Advice of Refusal by Nominated bank';
      case 'adviceOfRefusalByConfirmingBank':
        return 'Advice of Refusal by Requested confirmation party';
      case 'adviceOfRefusalByIssuingBank':
        return 'Advice of Refusal by Issuing bank';
      default:
        return key;
    }
  };

  getParties = () => {
    return get(
      this.getDoc(),
      'dp._data.loc._data.props.parties',
      get(this.getDoc(), 'lc._data.props.parties'),
      {}
    );
  };

  amIinvolvedInDC = () => {
    const identity = userService.identity;
    const parties = this.getParties();

    for (let key in parties) {
      if (parties[key] && parties[key] === identity) {
        return true;
      }
    }

    return false;
  };

  hasAdvisedDC = () => {
    const userRoles = LcPropsUtils.getRolesByPartyFromLcParties(
      userService.getIdentity(),
      this.getParties()
    );
    const advised = this.getDoc()?.dp?._data?.loc?._data?.advised;
    return !!userRoles && userRoles.some(role => !!advised?.[role]);
  };

  renderInterimStatusAlert = asyncState => {
    const { t } = this.props;
    return asyncState?.pending ? (
      <Alert
        type="warning"
        message={t('common.text.warning.pendingSend', {
          time: getAppDateTime(asyncState?.recordedAt)
        })}
        margin={{ bottom: 'medium' }}
      />
    ) : null;
  };

  // To be override by derived class, passthrough (ie null) otherwise
  getInterimStatusInfo = () => null;

  // Not used by LcApplication (derived class)
  // Specific to DemandPresentationBase (derived class, sibling of LcApplication), therefore specific to DP related view it seems
  renderContainer(container) {
    const { t, bnoAlertMessage } = this.props;
    const contractVersion =
      this.state.contractVersion ??
      this.state.__doc__?.dp?._data?.contractVersion;
    if (this.state.pageError) return this.renderError();
    if (this.state.contentFetched === false) return this.renderSpinner();
    const dpIdList = get(
      this.state.latestLc,
      '__doc__.lc._data.presentations',
      []
    ).map(linearIdObj => linearIdObj.id);
    const isNotP2P = !['p2pmessage', 'p2pdpmessage'].includes(
      this.state.currentForm
    );

    const dpList = this.state.dps ? Object.values(this.state.dps) : [];

    // To check if all the elements of dpList has sequenceNumber as versions before 7.0 doesn't have this field.
    const hasSequenceNumber = dpList.every(dp => dp.sequenceNumber);

    // Side menu sorted based on the sequence number for > 7.0 versions
    const dpSideMenuListItemsSeqNumber = () => {
      const dpsSortedBySequenceNumber = orderBy(
        dpList,
        ['sequenceNumber'],
        ['desc']
      );

      return dpsSortedBySequenceNumber.map(dp => {
        return (
          <ul className="dp-side-options" key={dp.dpLinearId}>
            {this.generateDPSideMenuItems(dp, dp.sequenceNumber)}
          </ul>
        );
      });
    };

    // Fallback logic for the versions before 7.0 which don't have sequence number
    const getDPSideMenuListItems = () => {
      return (
        this.state.dps &&
        dpIdList
          .concat(
            Object.keys(this.state.dps).filter(key => !dpIdList.includes(key))
          )
          .map((key, index) => {
            return this.state.dps[key] ? (
              <ul className="dp-side-options" key={key}>
                {this.generateDPSideMenuItems(this.state.dps[key], index + 1)}
              </ul>
            ) : null;
          })
          .reverse()
      );
    };

    const WithdrawnHint = (
      <WarningHintWrapper>
        <BaseHint
          message="features.Common.FormBase.text.noLongerTakeActionOnDP"
          params={{
            dcRef: this.props.match.params.lcAppId?.split('-')[0],
            lastUpdatedTime: format(
              this.state.__doc__?.dp?.presentationDate,
              'yy/MM/dd'
            ),
            timezone: format(new Date(), 'z')
          }}
          withPreHeader={false}
          showCloseButton={false}
        />
      </WarningHintWrapper>
    );

    const asyncState = this.getInterimStatusInfo();

    return (
      <ContractVersionProvider version={contractVersion}>
        <Container className="is-full">
          <div className="dp-side-container is-primary no-print">
            <Box margin={{ vertical: 'xlarge' }}>
              {this.state.lcAppLinId && (
                <ExportLOCArchive id={this.state.lcAppLinId} />
              )}
            </Box>
            <div className="dp-side is-full">
              {
                <div className="dp-side-row">
                  <ul className="dp-side-options">
                    {this.generateDCSideMenuItems()}
                  </ul>
                </div>
              }
              <div className="dp-side-row">
                {hasSequenceNumber
                  ? dpSideMenuListItemsSeqNumber()
                  : getDPSideMenuListItems()}
              </div>
              {Array.isArray(this.state.locAmendList) &&
                this.state.locAmendList.length > 0 && (
                  <div className="dp-side-row">
                    <ul className="dp-side-options">
                      {this.renderSidemenuItem([
                        {
                          status: [
                            t(
                              'components.LcForm.LcApplication.label.amendments'
                            )
                          ],
                          active: false,
                          warn: false,
                          callback: () =>
                            this.props.history.push(
                              `/ui/requests/lc-amend/${this.state.lcAppLinId}`
                            )
                        }
                      ])}
                    </ul>
                  </div>
                )}
            </div>
          </div>
          <Col>
            <Container className="is-vertical is-default-background d-block">
              <Header />
              <Row className="has-padding-horizontal">
                <FormHeader title="Review DC" isPrintable={false}></FormHeader>
                <>
                  {bnoAlertMessage && (
                    <Alert
                      message={bnoAlertMessage}
                      margin={{ bottom: 'small' }}
                    />
                  )}
                  {asyncState && this.renderInterimStatusAlert(asyncState)}
                  {this.state.isWithdrawn && WithdrawnHint}
                  {isNotP2P && this.renderNotifications()}
                  {this.renderCurrentForm()}
                </>
              </Row>
              {isNotP2P && container}
            </Container>
          </Col>
        </Container>
      </ContractVersionProvider>
    );
  }

  /**
   * Render sidemenu item for new Design
   *  type ItemOption {
   *      type: 'dc' || 'dp',
   *      status: string,
   *      date:   string | Moment | integer,
   *      active: boolean,
   *      warn: boolean | string,
   *      callback: Function
   *  }
   *  type SubitemOption {
   *      condition: boolean,         <- This one determine if to render
   *      text:   string,
   *
   *      active: boolean,
   *      silent: boolean,            <- This represents "Being Skipped"
   *      checked:boolean,
   *      warn:   boolean,
   *
   *      callback:   Function
   *  }
   */
  renderSidemenuItem(
    itemOptionList,
    subitemOptionList = [],
    extraSubitemOptionList = []
  ) {
    const renderSubItem = (subitemOption, index) => {
      let subitemCallback = () => {};
      let subitemClassname =
        'dp-side-option-subitem' +
        (subitemOption.active ? ' is-active ' : '') +
        (subitemOption.checked ? ' is-ok ' : '') +
        (subitemOption.warn ? ' is-warning ' : '') +
        (subitemOption.editable ? ' is-editable ' : '');
      let id = subitemOption.id ? { id: subitemOption.id } : {};

      if (
        subitemOption.callback &&
        typeof subitemOption.callback === 'function'
      ) {
        subitemCallback = subitemOption.callback;
      }

      return (
        <div
          key={index}
          className={subitemClassname}
          onClick={subitemCallback}
          data-index={index}
          data-testid={subitemOption.id}
          {...id}
        >
          {typeof subitemOption.text === 'string' && (
            <div className="dp-side-option-label">{subitemOption.text}</div>
          )}
          {subitemOption.text instanceof Array && (
            <div className="dp-side-option-label">
              {subitemOption.text.map((text, index) => {
                return <div key={index}>{text}</div>;
              })}
            </div>
          )}
          {subitemOption.warn && (
            <div className="dp-side-icon is-warning">
              <SVG
                src="/assets/svgs/alert-circled.svg"
                className="icon ion-alert-circled"
              ></SVG>
            </div>
          )}
          {subitemOption.checked && (
            <div className="dp-side-icon is-success">
              <SVG
                src="/assets/svgs/checkmark-circled.svg"
                className="icon ion-checkmark-circled"
              ></SVG>
            </div>
          )}
        </div>
      );
    };

    return itemOptionList.map((itemOption, index) => {
      return (
        <li className="dp-side-option" key={index}>
          <div
            className={classNames({
              'dp-side-option-body': true,
              'is-active': itemOption.active
            })}
          >
            <div
              className={`dp-side-option-item is-primary ${
                itemOption.active ? ' is-active' : ''
              }`}
              onClick={
                itemOption.callback && typeof itemOption.callback === 'function'
                  ? itemOption.callback
                  : () => {}
              }
            >
              {typeof itemOption.status === 'string' && (
                <span>{itemOption.status}</span>
              )}
              {itemOption.status instanceof Array &&
                itemOption.status.map((text, index) => {
                  if (index === 0) {
                    return (
                      <div data-testid={text} key={index}>
                        {text}
                      </div>
                    );
                  }
                  return (
                    <div key={index}>
                      <small>{text}</small>
                    </div>
                  );
                })}
            </div>
            <div className="dp-side-suboption">
              {itemOption.active &&
                subitemOptionList
                  .filter(subitemOption => {
                    if (subitemOption.condition) {
                      return subitemOption;
                    }
                  })
                  .map(renderSubItem)}
            </div>
            <div className="dp-side-extra-suboption">
              {itemOption.active &&
                extraSubitemOptionList.length > 0 &&
                extraSubitemOptionList
                  .filter(extraSubitemOption => {
                    if (extraSubitemOption.condition) {
                      return extraSubitemOption;
                    }
                  })
                  .map(renderSubItem)}
            </div>
          </div>
        </li>
      );
    });
  }

  renderCurrentForm() {
    const t = this.props.t;
    const openCommentPanel = () => {
      let value = this.state.draftComment;
      commentService.show({
        value,
        onChange: event => {
          value = event.target.value;
        },
        onConfirm: () => {
          this.setState({
            draftComment: value
          });
        }
      });
    };

    const clearComment = () => {
      this.setState(
        {
          draftComment: null
        },
        commentService.hide
      );
    };

    if (this.state.currentForm === 'dppreview') {
      if (this.state.dps && this.state.dpLinearId) {
        const dp = this.state.dps[this.state.dpLinearId];
        if (dp) {
          const forms = this.getDPPreviewForms(dp);
          const page = [];

          Object.keys(forms).forEach((formName, index) => {
            if (forms[formName]) {
              page.push(
                <Accordion header={this.getFormsTitle(formName)}>
                  <div className="lc-form-section-body has-padding-horizontal">
                    {this.renderForm(formName, index, false)}
                  </div>
                </Accordion>
              );
            }
          });

          if (
            !(
              this.state.isSurrenderEssDocsFlow ||
              this.state.isRevertEndorsementEssDocsFlow
            )
          ) {
            page.push(
              <div className="no-print">
                <Accordion header={'common.label.internalComments'}>
                  <div className="lc-form-section-body has-padding-horizontal">
                    <div className="lc-form-row">
                      <div className="vt-col is-12">
                        <label className="lc-form-label">
                          {t('common.text.visibleInternalComments')}
                        </label>
                        {Array.isArray(this.state.draftComments) &&
                          this.state.draftComments
                            .filter(draftComment => !!draftComment?.comment)
                            .map((draftComment, index) => {
                              return (
                                <div
                                  className="trail-internal-comment"
                                  key={index}
                                >
                                  <div className="trail-internal-comment-head">
                                    <strong>
                                      <span>
                                        {draftComment.userDisplayedName}
                                      </span>
                                    </strong>
                                    <span className="time">
                                      {format(
                                        new Date(draftComment.created),
                                        'yyyy/MM/dd hh:mm:ss'
                                      )}
                                    </span>
                                  </div>
                                  <div className="trail-internal-comment-body">
                                    {draftComment.comment}
                                  </div>
                                </div>
                              );
                            })}
                        <div className="is-print-lc-form-input is-print-format">
                          {this.state.draftComment}
                        </div>
                      </div>
                    </div>
                    <div className="lc-form-row">
                      <div className="vt-col is-12">
                        {this.state.draftComment ? (
                          <React.Fragment>
                            <button
                              className="vt-btn is-link"
                              data-testid="editcomment"
                              onClick={openCommentPanel}
                            >
                              {t('common.button.editComment')}
                            </button>
                            <button
                              className="vt-btn is-link"
                              data-testid="removecomment"
                              onClick={clearComment}
                            >
                              {t('common.button.removeComment')}
                            </button>
                          </React.Fragment>
                        ) : (
                          <button
                            className="vt-btn is-link"
                            data-testid="addcomment"
                            onClick={openCommentPanel}
                          >
                            {t('common.button.addComment')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </Accordion>
              </div>
            );
          }

          return page;
        } else {
          return null;
        }
      }
      return null;
    }

    if (
      ['lc', 'dcoverview', 'audit', 'p2pmessage', 'p2pdpmessage'].includes(
        this.state.currentForm
      )
    ) {
      return this.renderForm(this.state.currentForm);
    }

    return (
      <section className="lc-form-section">
        <div className="lc-form-section-body">
          {this.renderForm(this.state.currentForm)}
        </div>
      </section>
    );
  }

  isTransferFormAvailable = () => {
    return isFeatureAvailable(
      FeatureVersionType.TRANSFER_FORM,
      this.state.contractVersion
    );
  };

  isInvoiceV2 = () => {
    return isFeatureAvailable(
      FeatureVersionType.INVOICE_V2,
      this.state.contractVersion
    );
  };
  discrepancyChange = () => {
    //Fix discrepancyChange not exist
  };

  renderForm(formName, index, shouldResetFormTitle = true) {
    const { t } = this.props;
    const isPreview = this.state.currentForm === 'dppreview';
    const lcApp = get(this.state, 'latestLc.__doc__.lc');
    const lcAppDraft = draft(lcApp);
    const dcOverviewFormState = lcAppDraft
      ? dpsService.getDraftFormName(get(lcAppDraft, 'action.validatedBy'))
      : this.state.form;
    const formNameKey = `${formName}_form`;
    const issuanceStatus =
      get(this.state.latestLc, '__doc__.lc._data.status') === 'CANCELLED'
        ? LC_STATUS.issuance_cancelled
        : LC_STATUS.issuance_advisedByAdvisingBank; // dummy end issuance state
    const draftId = get(lcAppDraft, 'action.id');
    const draftActionFlow = get(lcAppDraft, 'action.flow');
    const isActionConfirmed =
      this.state.form !== 'draftEdit' ? this.state.commentAndConfirm : true;
    const isEditModeWorkFlow =
      !isPreview &&
      (['', 'draftEdit', 'approve'].includes(this.state.form) ||
        this.state.isReleaseFlow ||
        this.state.isReturnFlow) &&
      isActionConfirmed;
    const isTransferFormAvailable = this.isTransferFormAvailable();
    const isTransferFormEditable =
      isTransferFormAvailable && isEditModeWorkFlow;
    const isInvoiceV2 = this.isInvoiceV2();
    const isInvoiceModeOfTranferEditable = isInvoiceV2 && isEditModeWorkFlow;

    const { interimStatus } = this.state;
    const shouldIgnoreDraftflow =
      (draftIsPresentation(lcApp) && hasPendingDPAsyncState(interimStatus)) ||
      (draftIsAmendment(lcApp) && hasPendingAmendAsyncState(interimStatus));

    const DCHint = (
      <DCApplicationHint
        locData={{
          props: this.state.lc
        }}
        draftActionFlow={!shouldIgnoreDraftflow && draftActionFlow}
        form={this.state.dcForm}
        draft={lcAppDraft}
        issuanceStatus={issuanceStatus}
      />
    );

    switch (formName) {
      case 'dcoverview': {
        return (
          <>
            {DCHint}
            {this.state.hasDPDraft && (
              <BaseHint message={'common.hint.presentationInProgress'} />
            )}
            <DCOverview
              key={formNameKey}
              form={dcOverviewFormState}
              appLinId={this.state.lcAppLinId}
              lc={get(this.state, 'latestLc.lc')}
              facts={get(this.state, 'latestLc.__doc__.lc._data.facts', {})}
              dps={this.state.dps}
              shouldResetFormTitle={shouldResetFormTitle}
            />
          </>
        );
      }
      case 'lc': {
        return (
          <>
            {DCHint}
            {this.state.hasDPDraft && (
              <BaseHint message={'common.hint.presentationInProgress'} />
            )}
            <LcForm
              draftId={draftId}
              draft={lcAppDraft}
              draftActionFlow={draftActionFlow}
              appLinId={this.state.lcAppLinId}
              form="DemandPresentation"
              content={get(this.state, 'latestLc.lc')}
              currentFiles={this.state.latestLc?.files}
              originalData={this.state.originalData}
            />
          </>
        );
      }

      case 'audit': {
        // let isAmountDrawnEnabled = this.userRole === "beneficiary";
        // isAmountDrawnEnabled = isAmountDrawnEnabled && ((this.state.documentsSource !== "ESSDOCS") && ["view", "draftVerify", "draftApprove"].includes(this.state.form) === false);
        // isAmountDrawnEnabled = isAmountDrawnEnabled && ((this.state.documentsSource));

        const draftActionFlow =
          get(this.state.draft, 'action.flow') ||
          get(this.state.draft, 'flowName');
        const rawDP = get(this.state.__doc__, 'dp');
        const dpRole = DPUtils.getCurrentRoleFromDP(
          rawDP,
          userService.getIdentity()
        );
        const isPresentingBank = dpRole === USER_ROLE.presentingBank;
        const isNominatedBank = dpRole === USER_ROLE.nominatedBank;

        const isPresentingBankFieldDisabled = !(
          isPresentingBank &&
          rawDP._data.presentedThrough === userService.identity &&
          ['', 'approve', 'revise', 'draftEdit'].includes(this.state.form)
        );

        const isNominatedBankFieldDisabled = !(
          isNominatedBank &&
          rawDP._data.presentedThrough !== userService.identity &&
          ['', 'approve', 'revise', 'draftEdit'].includes(this.state.form)
        );

        return (
          <>
            <DPHint
              status={
                this.state.isDraft ? this.state.form : this.state.dpStatus
              }
              draftActionFlow={draftActionFlow}
              dp={rawDP}
            />
            {this.state.documentsSource === 'ESSDOCS' &&
              !userService.hasEssDocsAccount() && (
                <BaseHint message={'common.Hint.text.noAccountAssociated'} />
              )}
            <DPOverview
              ref={r => (this.currentDocument = r)}
              name="DPOverview"
              isPresentingBank={isPresentingBank}
              isNominatedBank={isNominatedBank}
              key={`${this.state.dpLinearId}_DPOverview`}
              dp={this.state}
              form={this.state.form}
              userRole={this.userRole}
              history={this.state.audits}
              isInvoiceV2={isInvoiceV2}
              contractVersion={this.state.contractVersion}
              value={{
                maturityDate: this.state.maturityDate,
                amountDrawn: this.state.amountDrawn,
                nomBankLCRef: this.state.nomBankLCRef,
                presentToBank: this.state.presentTo,
                presentingBankDCRef: this.state.presentingBankLCRef,
                presentingBankAddress: this.state.presentedThroughAddress,
                nominatedBankAddress: this.state.nominatedBankAddress
              }}
              onDocumentsSourceChange={this.changeDocumentsSource}
              onMaturityDateChange={this.changeMaturityDate}
              onDrawnAmountChange={this.changeDrawnAmount}
              onPresentToChange={this.changePresentTo}
              onPresentThroughChange={this.changePresentThrough}
              onNomBankDCRefChange={this.changeNomBankDCRef}
              onNominatedBankAddressChange={this.onNominatedBankAddressChange}
              onPresentingDCRefChange={this.changePresentingBankDCRef}
              onPresentingBankAddressChange={this.onPresentingBankAddressChange}
              onError={this.onError.bind(this)}
              disabled={{
                maturityDate: !(
                  this.userRole === USER_ROLE.issuingBank &&
                  this.state.dpStatus === DP_STATUS.ISSUING_BANK_ACCEPTED &&
                  ['advise_actionView', 'draftEdit'].includes(this.state.form)
                ),
                amountDrawn:
                  this.userRole !== USER_ROLE.beneficiary ||
                  ['', 'revise', 'draftEdit'].includes(this.state.form) ===
                    false,
                nomBankLCRef:
                  isNominatedBankFieldDisabled || this.hasAdvisedDC(),
                nominatedBankAddress:
                  isNominatedBankFieldDisabled || this.hasAdvisedDC(),
                presentingBankDCRef:
                  isPresentingBankFieldDisabled || this.hasAdvisedDC(),
                presentingBankAddress:
                  isPresentingBankFieldDisabled || this.amIinvolvedInDC(),
                presentTo: !(
                  [USER_ROLE.beneficiary, 'adviser'].includes(this.userType) &&
                  ['', 'approve', 'revise', 'draftEdit'].includes(
                    this.state.form
                  )
                ),
                presentThrough:
                  this.userType !== USER_ROLE.beneficiary ||
                  ['', 'revise', 'draftEdit'].includes(this.state.form) ===
                    false
              }}
            ></DPOverview>
          </>
        );
      }
      case 'noticeOfDiscrepanciesByIssuer': {
        let isEnabled = this.role === 'issuingBank';
        isEnabled =
          isEnabled &&
          has(
            this.state,
            'additionalDocuments.noticeOfDiscrepanciesByIssuer'
          ) &&
          ['view', 'draftVerify', 'draftApprove'].includes(this.state.form) ===
            false;

        return (
          <NoticeOfDiscrepancies
            key={
              has(
                this.state,
                'additionalDocuments.noticeOfDiscrepanciesByIssuer'
              ) && this.state.currentForm !== this.state.previousForm
                ? formNameKey
                : null
            }
            disabled={!isEnabled || isPreview}
            value={this.state.noticeOfDiscrepanciesByIssuer}
            onChange={this.changeNoticeOfDiscrepanciesInput}
          ></NoticeOfDiscrepancies>
        );
      }
      case 'noticeOfDiscrepanciesByNominatedBank': {
        let isEnabled = this.role === 'nominatedBank';
        isEnabled =
          isEnabled &&
          has(
            this.state,
            'additionalDocuments.noticeOfDiscrepanciesByNominatedBank'
          ) &&
          ['draftVerify', 'draftApprove'].includes(this.state.form) === false;

        return (
          <NoticeOfDiscrepancies
            key={
              has(
                this.state,
                'additionalDocuments.noticeOfDiscrepanciesByNominatedBank'
              ) && this.state.currentForm !== this.state.previousForm
                ? formNameKey
                : null
            }
            disabled={!isEnabled || isPreview}
            value={this.state.noticeOfDiscrepanciesByNominatedBank}
            onChange={this.changeNoticeOfDiscrepanciesInput}
          ></NoticeOfDiscrepancies>
        );
      }
      case 'noticeOfDiscrepanciesByConfirmingBank': {
        let isEnabled = this.role === 'confirmingBank';
        isEnabled =
          isEnabled &&
          has(
            this.state,
            'additionalDocuments.noticeOfDiscrepanciesByConfirmingBank'
          ) &&
          ['draftVerify', 'draftApprove'].includes(this.state.form) === false;

        return (
          <NoticeOfDiscrepancies
            key={
              has(
                this.state,
                'additionalDocuments.noticeOfDiscrepanciesByConfirmingBank'
              ) && this.state.currentForm !== this.state.previousForm
                ? formNameKey
                : null
            }
            disabled={!isEnabled || isPreview}
            value={this.state.noticeOfDiscrepanciesByConfirmingBank}
            onChange={this.changeNoticeOfDiscrepanciesInput}
          ></NoticeOfDiscrepancies>
        );
      }
      case 'essDocs': {
        const userRole =
          DPUtils.getCurrentRoleFromDP(
            get(this.state.__doc__, 'dp'),
            userService.identity
          ) || USER_ROLE.beneficiary;
        const parties = this.getParties();
        let forwardParties;
        switch (userRole) {
          case USER_ROLE.beneficiary:
            forwardParties = {
              [USER_ROLE.nominatedBank]: this.state.presentTo,
              [USER_ROLE.issuingBank]: parties.issuer,
              [USER_ROLE.applicant]: parties.applicant
            };
            if (parties.confirmingBank) {
              forwardParties[USER_ROLE.confirmingBank] = parties.confirmingBank;
            }
            break;
          case USER_ROLE.nominatedBank:
            forwardParties = {
              [USER_ROLE.issuingBank]: parties.issuer,
              [USER_ROLE.applicant]: parties.applicant
            };
            if (parties.confirmingBank) {
              forwardParties[USER_ROLE.confirmingBank] = parties.confirmingBank;
            }
            break;
          case USER_ROLE.confirmingBank:
            forwardParties = {
              [USER_ROLE.issuingBank]: parties.issuer,
              [USER_ROLE.applicant]: parties.applicant
            };
            break;
          case USER_ROLE.issuingBank:
            forwardParties = {
              [USER_ROLE.applicant]: parties.applicant
            };
            break;
          default:
            forwardParties = {};
        }

        const isDisabled =
          isPreview ||
          [
            DRAFT_STATUS.VIEW,
            DRAFT_STATUS.APPROVE,
            DRAFT_STATUS.VERIFY,
            'waive',
            'close',
            'essDocs_revertEndorsement_actionView'
          ].includes(this.state.form) ||
          (this.state.form === 'view' &&
            !(userRole === USER_ROLE.applicant && userService.isMaker())) ||
          (this.state.form === 'approve' && userRole === USER_ROLE.applicant) ||
          (this.state.form === 'approve_actionView' &&
            !this.state.isReturnFlow) ||
          (['release_actionView', 'advise_actionView'].includes(
            this.state.form
          ) &&
            !this.state.isReleaseFlow) ||
          this.state.isEssDocsFormDisabled;

        const formStatus = this.state.isReturnFlow
          ? EssDocsUtils.isHolder(get(this.state.essDocs, 'formData'))
            ? ESS_DOCS_FORM_STATUS.essDocs_return
            : ESS_DOCS_FORM_STATUS.essDocs_view
          : get(this.state.essDocs, 'formStatus');

        return (
          <EssDocs
            key={formNameKey}
            originalFormData={get(this.state.essDocs, 'formData')}
            originalFormStatus={formStatus}
            userRole={userRole}
            lc={this.state.lc}
            forwardParties={forwardParties}
            disabled={isDisabled}
            isPreview={isPreview}
            onChange={this.changeESet}
            onSurrender={this.enableSurrenderEssDocsFlow}
            shouldResetFormTitle={shouldResetFormTitle}
            essDocsDraft={this.state.essDocs?.draft}
          />
        );
      }

      // used in input preview
      case 'invoices': {
        const form =
          this.role === 'beneficiary'
            ? !this.state.form
              ? 'edit'
              : this.state.form
            : 'view';
        const isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        const invoiceProps = get(this.state, 'invoice.props', []);

        return invoiceProps.map((invoiceProp, index) => {
          return (
            <div id={`invoice${index}`} key={`${formNameKey}_${index}`}>
              <Invoice
                form={form}
                ref={r => (this.currentDocument = r)}
                name="invoice"
                disabled={!isEnabled || isPreview}
                description={
                  !isPreview && this.getDocumentDescription('INVOICE')
                }
                linearId={get(this.state.invoice, 'linearId.id')}
                content={this.state.invoice}
                origin={this.state.originalInvoice}
                index={index}
                changeInvoiceIndex={this.changeInvoiceIndex}
                onChange={this.changeInvoiceInput}
                onError={this.onError.bind(this)}
                discrepancies={this.state.discrepancies.filter(
                  x => x.kind === 'INVOICE'
                )}
                discrepancyChange={event =>
                  this.discrepancyChange(event, 'INVOICE')
                }
                shouldResetFormTitle={shouldResetFormTitle}
                isInvoiceV2={isInvoiceV2}
                canPartyEditTransferForm={this.state.canPartyEditTransferForm}
                isTransferFormEditable={isInvoiceModeOfTranferEditable}
              />
              <div className="has-margin-vertical has-border-bottom" />
            </div>
          );
        });
      }
      case 'invoice': {
        const form =
          this.role === 'beneficiary'
            ? !this.state.form
              ? 'edit'
              : this.state.form
            : 'view';
        const isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;

        return (
          <Invoice
            key={formNameKey}
            form={form}
            ref={r => (this.currentDocument = r)}
            name="invoice"
            disabled={!isEnabled || isPreview}
            description={!isPreview && this.getDocumentDescription('INVOICE')}
            linearId={get(this.state.invoice, 'linearId.id')}
            content={this.state.invoice}
            origin={this.state.originalInvoice}
            index={this.state.invoiceIndex}
            onChange={this.changeInvoiceInput}
            changeInvoiceIndex={this.changeInvoiceIndex}
            onError={this.onError.bind(this)}
            discrepancies={this.state.discrepancies.filter(
              x => x.kind === 'INVOICE'
            )}
            discrepancyChange={event =>
              this.discrepancyChange(event, 'INVOICE')
            }
            shouldResetFormTitle={shouldResetFormTitle}
            isInvoiceV2={isInvoiceV2}
            canPartyEditTransferForm={this.state.canPartyEditTransferForm}
            isTransferFormEditable={isInvoiceModeOfTranferEditable}
          />
        );
      }
      case 'bolero': {
        let form = BOLERO_FORM_STATUS.view;
        let isBoleroInPreview = false;
        if (isPreview) {
          isBoleroInPreview = true;
        } else if (
          [
            BOLERO_FORM_STATUS.draftView,
            BOLERO_FORM_STATUS.draftVerify,
            BOLERO_FORM_STATUS.draftApprove
          ].includes(this.state.form)
        ) {
          isBoleroInPreview = true;
        } else if (!this.state.form && this.role === USER_ROLE.beneficiary) {
          form = BOLERO_FORM_STATUS.edit;
        } else {
          form = this.state.form;
        }

        const parties = {
          ...this.getParties(),
          presentTo: this.state.presentTo
        };
        const isDisabled =
          isBoleroInPreview || form === BOLERO_FORM_STATUS.view;

        return (
          <BoleroDPView
            key={formNameKey}
            name="bolero"
            description={
              !isPreview &&
              this.getDocumentDescription('TRANSPORT_DOCUMENT_BOLERO')
            }
            form={form}
            isPreview={isBoleroInPreview}
            role={this.role}
            disabled={isDisabled}
            wrappedComponentRef={r => {
              this.currentDocument = r;
            }}
            content={this.state.bolero}
            origin={this.state.originalBolero}
            parties={parties}
            draftFlow={get(this.state.draft, 'action.flow')}
            onChange={this.changeInput}
            onError={this.onError.bind(this)}
          />
        );
      }
      case 'otherTransportDoc': {
        const form =
          this.role === 'beneficiary'
            ? !this.state.form
              ? 'edit'
              : this.state.form
            : 'view';
        const isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        let content = this.state.otherTransportDoc;
        if (!content) {
          content = {
            portLoading: get(
              this.state.dps,
              `${this.state.dpLinearId}.lc.portLoading`,
              null
            ),
            portDischarge: get(
              this.state.dps,
              `${this.state.dpLinearId}.lc.portDischarge`,
              null
            )
          };
        }
        // To support the < 7.0.0 version DC as the essDocs tagged as enum (BE) and not under other documents.
        const documentType = this.state.documentMap?.get(
          DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS
        )
          ? DOCUMENT_TYPE.TRANSPORT_DOCUMENT_ESSDOCS
          : DOCUMENT_TYPE.TRANSPORT_DOCUMENT_OTHER;
        return (
          <OtherTransportDoc
            key={formNameKey}
            name="otherTransportDoc"
            description={
              !isPreview && this.getDocumentDescription(documentType)
            }
            form={form}
            disabled={!isEnabled || isPreview}
            ref={r => (this.currentDocument = r)}
            content={content}
            origin={this.state.originalOtherTransportDoc}
            onChange={this.changeInput}
            discrepancies={this.state.discrepancies.filter(
              x => x.kind === documentType
            )}
            onError={this.onError.bind(this)}
            discrepancyChange={event =>
              this.discrepancyChange(event, documentType)
            }
            shouldResetFormTitle={shouldResetFormTitle}
            canPartyEditTransferForm={this.state.canPartyEditTransferForm}
            isTransferFormAvailable={isTransferFormAvailable}
            isTransferFormEditable={isTransferFormEditable}
          />
        );
      }
      case 'certificateOfOrigin': {
        let isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        if (shouldResetFormTitle) {
          formHeaderService.setTitle(t('common.label.certificateOfOrigin'));
        }

        return (
          <PDFUpload
            ref={r => (this.currentDocument = r)}
            name="certificateOfOrigin"
            description={
              !isPreview && this.getDocumentDescription('CERTIFICATE_OF_ORIGIN')
            }
            kind="CERTIFICATE_OF_ORIGIN"
            key={
              this.state.currentForm !== this.state.previousForm
                ? formNameKey
                : null
            }
            allowOffline={true}
            label="Certification of origin"
            value={this.state.certificateOfOrigin}
            disabled={!isEnabled || isPreview}
            minLength={1}
            onChange={this.changeInput}
            onError={this.onError.bind(this)}
            discrepancies={this.state.discrepancies.filter(
              x => x.kind === 'CERTIFICATE_OF_ORIGIN'
            )}
            discrepancyChange={event =>
              this.discrepancyChange(event, 'CERTIFICATE_OF_ORIGIN')
            }
            canPartyEditTransferForm={this.state.canPartyEditTransferForm}
            isTransferFormEditable={isTransferFormEditable}
            isTransferFormAvailable={isTransferFormAvailable}
            canRemove
          />
        );
      }
      case 'packingList': {
        let isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        if (shouldResetFormTitle) {
          formHeaderService.setTitle(t('common.label.packingList'));
        }

        return (
          <PDFUpload
            key={formNameKey}
            ref={r => (this.currentDocument = r)}
            name="packingList"
            description={
              !isPreview && this.getDocumentDescription('PACKING_LIST')
            }
            kind="PACKING_LIST"
            allowOffline={true}
            label="Packing list"
            value={this.state.packingList}
            disabled={!isEnabled || isPreview}
            minLength={1}
            onChange={this.changeInput}
            onError={this.onError.bind(this)}
            discrepancies={this.state.discrepancies.filter(
              x => x.kind === 'PACKING_LIST'
            )}
            discrepancyChange={event =>
              this.discrepancyChange(event, 'PACKING_LIST')
            }
            canPartyEditTransferForm={this.state.canPartyEditTransferForm}
            isTransferFormAvailable={isTransferFormAvailable}
            isTransferFormEditable={isTransferFormEditable}
            canRemove
          />
        );
      }
      // shown in preview
      case 'otherDocs': {
        const isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        const otherDocumentsRequired = get(
          this.state,
          'lc.otherDocumentsRequired',
          []
        );
        if (shouldResetFormTitle) {
          formHeaderService.setTitle(t('common.label.otherDoc'));
        }

        return otherDocumentsRequired.map(otherDocument => {
          const documentType =
            get(otherDocument, 'documentType') || 'Other Document';
          const otherDocs = (this.state.otherDocs || {})[documentType];
          const id = documentType.replace(/\s/g, '');

          return (
            <div key={id} id={`otherDoc_${id}`} className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">{documentType}</div>
                <PDFUpload
                  label={documentType}
                  name={documentType}
                  description={
                    !isPreview && this.getDocumentDescription(documentType)
                  }
                  subtype={documentType}
                  discrepancies={this.state.discrepancies.filter(
                    x => x.kind === 'OTHER' && x.subtype === documentType
                  )}
                  discrepancyChange={event =>
                    this.discrepancyChange(event, 'OTHER', documentType)
                  }
                  kind="OTHER"
                  ref={r => (this.currentDocument = r)}
                  allowOffline={true}
                  disabled={!isEnabled || isPreview}
                  minLength={1}
                  value={otherDocs}
                  onChange={this.changeOtherDocInput}
                  onError={this.onError.bind(this)}
                  canPartyEditTransferForm={this.state.canPartyEditTransferForm}
                  isTransferFormAvailable={isTransferFormAvailable}
                  isTransferFormEditable={isTransferFormEditable}
                ></PDFUpload>
              </div>
            </div>
          );
        });
      }
      case 'otherDoc': {
        const isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;
        const otherDocs = (this.state.otherDocs || {})[
          this.state.clickedOtherDocsSubtype
        ];
        if (shouldResetFormTitle) {
          formHeaderService.setTitle(this.state.clickedOtherDocsSubtype);
        }

        return (
          <PDFUpload
            key={this.props.location.hash}
            label={this.state.clickedOtherDocsSubtype}
            name={this.state.clickedOtherDocsSubtype}
            description={
              !isPreview &&
              this.getDocumentDescription(this.state.clickedOtherDocsSubtype)
            }
            discrepancies={this.state.discrepancies.filter(
              x =>
                x.kind === 'OTHER' &&
                x.subtype === this.state.clickedOtherDocsSubtype
            )}
            discrepancyChange={event =>
              this.discrepancyChange(
                event,
                'OTHER',
                this.state.clickedOtherDocsSubtype
              )
            }
            subtype={this.state.clickedOtherDocsSubtype}
            kind="OTHER"
            ref={r => (this.currentDocument = r)}
            allowOffline={true}
            disabled={!isEnabled || isPreview}
            minLength={1}
            value={otherDocs}
            onChange={this.changeOtherDocInput}
            onError={this.onError.bind(this)}
            canPartyEditTransferForm={this.state.canPartyEditTransferForm}
            isTransferFormAvailable={isTransferFormAvailable}
            isTransferFormEditable={isTransferFormEditable}
            canRemove
          />
        );
      }
      case 'exportDCInstructions': {
        let isEnabled =
          this.role === 'beneficiary' &&
          ['', 'revise', 'draftEdit'].indexOf(this.state.form) !== -1;

        return (
          <>
            {this.role !== 'beneficiary' && this.state.form !== 'view' && (
              <BaseHint
                message={
                  'features.Common.FormBase.hint.text.letterWillNotBeForwardedToNextParty'
                }
                showCloseButton={false}
              />
            )}
            <InstructionToAdviser
              key={formNameKey}
              ref={r => (this.currentDocument = r)}
              name="exportDCInstructions"
              disabled={!isEnabled || isPreview}
              value={this.state.exportDCInstructions}
              onChange={this.changeInstructionsToNominatedBank}
              onError={this.onError.bind(this)}
              shouldResetFormTitle={shouldResetFormTitle}
            />
          </>
        );
      }
      case 'negotiationTerms': {
        let isEnabled =
          this.userType === 'adviser' &&
          ['approve', 'draftEdit'].indexOf(this.state.form) !== -1;
        const ourInstruction = get(
          this.state,
          'exportDCInstructions.ourInstructions.instruction'
        );
        if (
          [
            'NEGOTIATION_UNDER_DC',
            'NEGOTIATION_AFTER_ISSUER_ACCEPTANCE'
          ].includes(ourInstruction) === false
        ) {
          isEnabled = false;
        }

        return (
          <NegotiationTerms
            key={formNameKey}
            disabled={!isEnabled || isPreview}
            value={this.state.negotiationTerms}
            onChange={this.changeNegotiationTerms}
          ></NegotiationTerms>
        );
      }

      case 'remittanceInstrByConfirmingBank': {
        let isEnabled =
          userService.userType === 'adviser' &&
          ['approve', 'draftEdit'].indexOf(this.state.form) !== -1;
        isEnabled =
          isEnabled &&
          userService.identity === this.getParties().confirmingBank;
        const changeRemittanceInstructions = this.changeRemittanceInstructions
          ? this.changeRemittanceInstructions.bind(
              this,
              'remittanceInstrByConfirmingBank'
            )
          : () => {};

        return (
          <>
            {userService.identity !== this.getParties().confirmingBank &&
              this.state.form !== 'view' && (
                <BaseHint
                  message={
                    'features.Common.FormBase.hint.text.letterWillNotBeForwardedToNextParty'
                  }
                  showCloseButton={false}
                />
              )}
            <RemittanceInstructions
              title={t('common.label.coverLetterByConfirmingBank')}
              key={formNameKey}
              disabled={!isEnabled || isPreview}
              lc={this.state.lc}
              value={this.state.remittanceInstrByConfirmingBank}
              onError={this.onError.bind(this)}
              onChange={changeRemittanceInstructions}
              shouldResetFormTitle={shouldResetFormTitle}
            />
          </>
        );
      }
      case 'remittanceInstrByNominatedBank': {
        const isEnabled =
          userService.userType === 'adviser' &&
          ['approve', 'draftEdit'].indexOf(this.state.form) !== -1 &&
          DPUtils.hasPartyAction(get(this.getDoc(), 'dp'));
        const changeRemittanceInstructions = this.changeRemittanceInstructions
          ? this.changeRemittanceInstructions.bind(
              this,
              'remittanceInstrByNominatedBank'
            )
          : () => {};
        return (
          <>
            {userService.identity !==
              get(this.getDoc(), 'dp._data.intendedRecipientOfBeneficiary') &&
              this.state.form !== 'view' && (
                <BaseHint
                  message={
                    'features.Common.FormBase.hint.text.letterWillNotBeForwardedToNextParty'
                  }
                  showCloseButton={false}
                />
              )}
            <RemittanceInstructions
              title={t('common.label.coverLetterByNominatedBank')}
              key={formNameKey}
              disabled={!isEnabled || isPreview}
              lc={this.state.lc}
              value={this.state.remittanceInstrByNominatedBank}
              onError={this.onError.bind(this)}
              onChange={changeRemittanceInstructions}
              shouldResetFormTitle={shouldResetFormTitle}
            />
          </>
        );
      }
      case 'remittanceInstrByPresentingBank': {
        let isEnabled =
          userService.userType === 'adviser' &&
          ['approve', 'draftEdit'].indexOf(this.state.form) !== -1;
        isEnabled =
          isEnabled &&
          userService.identity ===
            get(this.getDoc(), 'dp._data.presentedThrough');
        const changeRemittanceInstructions = this.changeRemittanceInstructions
          ? this.changeRemittanceInstructions.bind(
              this,
              'remittanceInstrByPresentingBank'
            )
          : () => {};

        return (
          <>
            {userService.identity !==
              get(this.getDoc(), 'dp._data.presentedThrough') &&
              this.state.form !== 'view' && (
                <BaseHint
                  message={
                    'features.Common.FormBase.hint.text.letterWillNotBeForwardedToNextParty'
                  }
                  showCloseButton={false}
                />
              )}
            <RemittanceInstructions
              title={t('common.label.coverLetterByPresentingBank')}
              key={formNameKey}
              disabled={!isEnabled || isPreview}
              lc={this.state.lc}
              value={this.state.remittanceInstrByPresentingBank}
              onError={this.onError.bind(this)}
              onChange={changeRemittanceInstructions}
              shouldResetFormTitle={shouldResetFormTitle}
            />
          </>
        );
      }

      default:
        return null;
    }
  }

  renderActionButton(actionButtonOptionList) {
    const { bnoCacheExpired } = this.props;
    const buttons = actionButtonOptionList
      .filter(
        actionButtonOption =>
          actionButtonOption.condition === undefined ||
          !!actionButtonOption.condition
      ) // sometime too lazy to put condition: true everywhere
      .map((actionButtonOption, index) => {
        let button = (
          <button
            className={classNames({
              'vt-btn': true,
              'is-primary': actionButtonOption.primary,
              'is-danger': !!actionButtonOption.danger
            })}
            data-testid={actionButtonOption.text}
            key={index}
            disabled={bnoCacheExpired || actionButtonOption.disabled}
            onClick={
              actionButtonOption.callback &&
              typeof actionButtonOption.callback === 'function'
                ? actionButtonOption.callback
                : () => {}
            }
            type="button"
          >
            {actionButtonOption.text}
          </button>
        );

        if (actionButtonOption.notice) {
          return (
            <div className="has-btn-notice" key={index}>
              {button}
              <span className="vt-btn-notice">
                <SVG
                  src="/assets/svgs/information-circled.svg"
                  className="icon ion-information-circled"
                ></SVG>
                <span>&nbsp;{actionButtonOption.notice}</span>
              </span>
            </div>
          );
        } else {
          return button;
        }
      });

    return buttons;
  }

  renderSpinner() {
    return (
      <Container className="is-full">
        <div className="dp-side-container is-primary no-print">
          <div className="dp-side is-full"></div>
        </div>
        <Spinner />
      </Container>
    );
  }

  renderError() {
    let pageError = this.state.pageError || {};
    const t = this.props.t;
    return (
      <Container className="is-full">
        <div className="dp-side-container is-primary no-print">
          <div className="dp-side is-full" />
        </div>
        <div className="has-padding">
          <NotificationBasic type="danger" className="no-print">
            {t(pageError.message)}
          </NotificationBasic>
        </div>
      </Container>
    );
  }

  renderNotifications() {
    const t = this.props.t;
    return (
      <React.Fragment>
        {!!get(this.state, 'errors.length') && (
          <Sticky>
            <div className="dp-notification-container">
              <NotificationBasic type="danger" className="no-print">
                {this.state.errors.map((error, index) => (
                  <div key={index}>{t(error.message)}</div>
                ))}
              </NotificationBasic>
            </div>
          </Sticky>
        )}
      </React.Fragment>
    );
  }
}

export const WarningHintWrapper = styled.div`
  ${BaseHintHeader} {
    border-left: 8px solid #f26363;
    background-color: #fbcfcf;
    box-shadow: none;
    font-weight: bold;
  }
`;

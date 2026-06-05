import { compose } from '@reduxjs/toolkit';
import Currency from 'Components/Common/Currency';
import Tolerance from 'Components/Common/Tolerance';
import { get } from 'lodash';
import { nameParser } from 'Pipes';
import React from 'react';
import { withTranslation } from 'react-i18next';
import { withRouter } from 'react-router-dom';
import { formHeaderService } from 'Services';
import styled from 'styled-components';
import { $expose } from 'Tools';
import { format } from 'Wrappers/datefns';

import Accordion from '../../../components/Common/Accordion';
import Card from '../../../components/Common/Card';
import {
  dateStringToLocalDateTime,
  timestampToDateStringWithTimezone
} from '../../../wrappers/datefns';

import CancellationNotification from './CancellationNotification';
import DCApplicationAuditLog from './DCApplicationAuditLog';

import { getLocTotalAmountDrawnById } from 'src/appv2/services';

class DCOverview extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      canCancelLc: false,
      threadId: null,
      loading: false,
      amounts: null
    };
    $expose('dcOverview', this);
  }
  async componentDidMount() {
    const response = await this.fetchTotalAmountDrawn();
    if (response.totalAmountDrawn && response.originalAmount) {
      const amounts = this.calculateAmounts(response);
      this.setState({ amounts: amounts });
    }
  }

  async fetchTotalAmountDrawn() {
    const appLinearId = this.props.appLinId;
    return await getLocTotalAmountDrawnById(appLinearId);
  }

  calculateAmounts(totalAmountDrawnState) {
    const lc = this.props.lc;
    const amount = get(totalAmountDrawnState, 'originalAmount') || '';
    let currency = amount.split(' ')[1] || null;
    let drawn = get(totalAmountDrawnState, 'totalAmountDrawn.committed');
    let totalAmount = parseFloat(amount.replace(/[\sA-Z]/g, ''));
    let drawnAmount = drawn ? parseFloat(drawn.split(' ')[0]) : 0;
    let maximumAmount =
      totalAmount + (totalAmount * (lc?.tolerance?.[0] ?? 0)) / 100;
    let leftAmount =
      drawnAmount >= maximumAmount ? 0 : maximumAmount - drawnAmount;
    let overdrawnAmount =
      drawnAmount > maximumAmount ? drawnAmount - maximumAmount : 0;

    return {
      total: `${totalAmount} ${currency}`,
      drawn: `${drawnAmount} ${currency}`,
      left: `${leftAmount} ${currency}`,
      overdrawn: `${overdrawnAmount} ${currency}`,
      overdrawnPercentage: `${((overdrawnAmount * 100) / maximumAmount).toFixed(
        2
      )}%`,
      isOverdrawn: !!overdrawnAmount,
      currency
    };
  }

  render() {
    const { t, lc, form } = this.props;
    const issueDate = lc?.issueDate
      ? timestampToDateStringWithTimezone(
          lc.issueDate,
          lc?.timezoneId,
          'yy/MM/dd'
        )
      : null;
    const amounts = this.state.amounts;
    const partyNames = get(lc, 'parties', {});
    const partyAddresses = get(lc, 'partyAddresses', {});

    if (this.props.shouldResetFormTitle) {
      formHeaderService.setTitle(t('common.label.overview'), false);
    }

    const isLcCancelled = form === 'cancelled' && lc.issueDate != null;

    return (
      <React.Fragment>
        {isLcCancelled && (
          <CancellationNotification
            cancelledAt={this.props.facts.lastChangedTime}
            dps={this.props.dps}
            issuedLCRef={get(this.props.lc, 'issuedLCRef')}
          />
        )}
        <StyledCard>
          <Accordion header={'common.label.summary'}>
            <SectionBody>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.issuedDate')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={issueDate}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.amount')}
                    </label>
                    <Currency value={amounts?.total} disabled={true} />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.suffix', {
                        value: t('common.LcForm.label.tolerance'),
                        suffix: t('common.label.optional')
                      })}
                    </label>
                    <Tolerance value={lc.tolerance} disabled={true} />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.expiryDate')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={format(
                        dateStringToLocalDateTime(lc.expiryDate),
                        'yy/MM/dd'
                      )}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('features.DCApplication.DCOverview.label.amountDrawn')}
                    </label>
                    <Currency value={amounts?.drawn} disabled={true} />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t(
                        'features.DCApplication.DCOverview.label.amountAvailableForDrawing'
                      )}
                    </label>
                    <Currency value={amounts?.left} disabled={true} />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t(
                        'features.DCApplication.DCOverview.label.amountInExcessOfDCValue'
                      )}
                    </label>
                    <Currency
                      changed={amounts?.isOverdrawn}
                      value={amounts?.overdrawn}
                      disabled={true}
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t(
                        'features.DCApplication.DCOverview.label.presentInExcessOfDCValue'
                      )}
                    </label>
                    <input
                      type="text"
                      className={
                        'lc-form-input' +
                        (amounts?.isOverdrawn ? ' is-changed' : '')
                      }
                      disabled={true}
                      value={amounts?.overdrawnPercentage}
                    />
                  </div>
                </div>
              </SectionBodyRow>
            </SectionBody>
          </Accordion>

          <Accordion header={'common.label.corporatesAndBanks'}>
            <SectionBody>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.applicant')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={nameParser.beautify(partyNames.applicant)}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.applicantAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.applicant}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.beneficiary')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={nameParser.beautify(partyNames.beneficiary)}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.beneficiaryAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.beneficiary}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.issuingBank')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={nameParser.beautify(partyNames.issuer)}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.issuingBankAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.issuer}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.issuedDcReference')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input bold"
                      value={lc.issuedLCRef}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.confirmingBank')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={nameParser.beautify(partyNames.confirmingBank)}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.confirmingBankAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.confirmingBank}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.confirmingBankDcReference')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={lc.confirmedLCRef}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.nominatedBank')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={
                        partyNames.availableWithBank === undefined
                          ? ''
                          : nameParser.beautify(partyNames.availableWithBank) ||
                            t('common.label.anyBank')
                      }
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.nominatedBankAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.availableWithBank}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.nominatedBankDcReference')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={lc.availableWithLCRef}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
              <SectionBodyRow>
                <div className="lc-form-row">
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.advisingBank')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={nameParser.beautify(partyNames.advisingBank)}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.advisingBankAddress')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={partyAddresses.advisingBank}
                      disabled
                    />
                  </div>
                  <div className="vt-col is-4">
                    <label className="lc-form-label">
                      {t('common.label.advisedDcReference')}
                    </label>
                    <input
                      type="text"
                      className="lc-form-input"
                      value={lc.advisedLCRef}
                      disabled
                    />
                  </div>
                </div>
              </SectionBodyRow>
            </SectionBody>
          </Accordion>

          <Accordion header={'common.label.auditLog'}>
            <DCApplicationAuditLog
              appLinearId={this.props.appLinId}
              locLinearIdList={this.props.locLinearIdList}
            />
          </Accordion>
        </StyledCard>
      </React.Fragment>
    );
  }
}

const StyledCard = styled(Card)`
  padding: 16px;
`;

const SectionBody = styled.div`
  padding-top: 16px;
`;

const SectionBodyRow = styled.div`
  padding: 0 32px;
  margin-bottom: 12px;
  //border-bottom: solid #eee 2px;
`;

export default compose(withRouter, withTranslation())(DCOverview);

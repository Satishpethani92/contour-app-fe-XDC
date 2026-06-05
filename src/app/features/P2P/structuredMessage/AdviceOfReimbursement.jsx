import Currency from 'Components/Common/Currency';
import Textbox from 'Components/Common/Textbox';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import { P2PConversion } from 'Convert';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import { $expose } from 'Tools';

import i18n from '../../../i18n';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString
} from '../../../wrappers/datefns';
import DPFormBase from '../../DP/components/DPFormBase';

class AdviceOfReimbursement extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = this.initState();

    $expose('adviceOfReimbursement', this);
  }

  initState() {
    return {
      data: {
        totalAmountClaimed: '0 USD',
        amountReimbursed: '0 USD',
        date: dateTimeToDateString(new Date()),
        senderCorrespondent: '',
        receiverCorrespondent: '',
        beneficiaryBank: '',
        senderToReceiverInformation: '',
        additionalInformation: '',
        senderToReceiverCode: null
      }
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.data !== this.props.data) {
      if (nextProps.data === null) {
        this.setState(this.initState());
      } else {
        this.setState({
          data: nextProps.data
        });
      }
    }
  }

  componentDidMount() {
    if (this.props.data) {
      this.setState({
        data: this.props.data
      });
    }
  }

  onValueChange = (name, value) => {
    this.props.onValueChange({
      ...this.state.data,
      [name]: value
    });
  };

  onTotalAmountClaimedChange = value => {
    this.props.onValueChange({
      ...this.state.data,
      totalAmountClaimed: value,
      amountReimbursed: P2PConversion.replaceCurrency(
        value,
        this.state.data.amountReimbursed
      )
    });
  };

  onSenderToReceiverCodeChange = value => {
    if (value) {
      this.onValueChange('senderToReceiverCode', 'RCB');
    } else {
      this.onValueChange('senderToReceiverCode', null);
    }
  };

  render() {
    const { t, disabled } = this.props;
    const readOnly = !!this.props.readOnly;

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.totalAmountClaimed'
                )}
              </div>
              <Currency
                disabled={disabled}
                value={this.state.data.totalAmountClaimed}
                onChange={e => this.onTotalAmountClaimedChange(e.target.value)}
              ></Currency>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AdviceOfReimbursement.label.amountReimbursedOrPaid'
                )}
              </div>
              <Currency
                disabled={{ currency: true, amount: disabled }}
                value={this.state.data.amountReimbursed}
                onChange={e =>
                  this.onValueChange('amountReimbursed', e.target.value)
                }
              ></Currency>
            </div>
            <div className="vt-col is-6" data-testid="date">
              <div className="lc-form-label">{t('common.label.date')}</div>
              <DatePicker
                disabled={disabled}
                customInput={<CustomDatePicker />}
                tabIndex={-1}
                dateFormat="yy/MM/dd"
                selected={dateStringToLocalDateTime(this.state.data.date)}
                minDate={new Date()}
                onChange={date =>
                  this.onValueChange('date', dateTimeToDateString(date))
                }
              ></DatePicker>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.sendersCorrespondent'
                )}
              </div>
              <Textbox
                data-testid="senderCorrespondent"
                className="lc-form-input row-5"
                disabled={disabled}
                type="text"
                value={this.state.data.senderCorrespondent}
                onChange={e =>
                  this.onValueChange('senderCorrespondent', e.target.value)
                }
                maxLength="175"
                maxRows={5}
              />
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.receiversCorrespondent'
                )}
              </div>
              <Textbox
                data-testid="receiverCorrespondent"
                className="lc-form-input row-5"
                disabled={disabled}
                type="text"
                value={this.state.data.receiverCorrespondent}
                onChange={e =>
                  this.onValueChange('receiverCorrespondent', e.target.value)
                }
                maxLength="175"
                maxRows={5}
              />
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.beneficiaryBank'
                )}
              </div>
              <Textbox
                data-testid="beneficiaryBank"
                className="lc-form-input row-5"
                disabled={disabled}
                type="text"
                value={this.state.data.beneficiaryBank}
                onChange={e =>
                  this.onValueChange('beneficiaryBank', e.target.value)
                }
                maxLength="175"
                maxRows={5}
              />
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.senderToReceiverInformation'
                )}
              </div>
              <label className="message-option">
                <input
                  className="lc-form-checkbox"
                  type="checkbox"
                  onChange={e =>
                    this.onSenderToReceiverCodeChange(e.target.checked)
                  }
                  checked={this.state.data.senderToReceiverCode === 'RCB'}
                />
                {t(
                  'features.P2P.components.structuredMessage.label.receiversCorrespondentBank'
                )}
              </label>
              <Textbox
                data-testid="senderToReceiverInformation"
                className="lc-form-input row-6"
                disabled={disabled}
                type="text"
                value={this.state.data.senderToReceiverInformation}
                onChange={e =>
                  this.onValueChange(
                    'senderToReceiverInformation',
                    e.target.value
                  )
                }
                maxLength="210"
                maxRows={6}
              />
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.additionalInformation'
                )}
              </div>
              <Textbox
                data-testid="additionalInformation"
                name="additionalInformation"
                className="lc-form-input row-35"
                type="text"
                value={this.state.data.additionalInformation}
                onChange={e =>
                  this.onValueChange('additionalInformation', e.target.value)
                }
                maxLength="1750"
                maxRows={9}
                readOnly={readOnly}
                disabled={disabled}
              />
            </div>
          </div>
          {/** end of row */}
        </form>
      </React.Fragment>
    );
  }
}

export default withTranslation()(AdviceOfReimbursement);

export const validateAdviceOfReimbursement = formData => {
  const data = formData ? { ...formData, ...formData.props } : {};
  const {
    totalAmountClaimed = '',
    amountReimbursed = '',
    recipients = []
  } = data;
  const errors = [];

  if (recipients.length < 1) {
    errors.push({
      fieldKey: 'recipients',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t('common.label.participants')
      })
    });
  }
  if (!amountStringToNumber(totalAmountClaimed)) {
    errors.push({
      fieldKey: 'totalAmountClaimed',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.label.totalAmountClaimed'
        )
      })
    });
  }
  if (!amountStringToNumber(amountReimbursed)) {
    errors.push({
      fieldKey: 'amountReimbursed',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.AdviceOfReimbursement.label.amountReimbursedOrPaid'
        )
      })
    });
  }

  return errors;
};

const amountStringToNumber = string => parseFloat(string.split(' ')[0]);

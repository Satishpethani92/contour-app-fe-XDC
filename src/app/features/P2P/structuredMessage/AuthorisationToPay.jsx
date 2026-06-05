import Currency from 'Components/Common/Currency';
import Textbox from 'Components/Common/Textbox';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import { P2PConversion } from 'Convert';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import styled from 'styled-components';

import i18n from '../../../i18n';
import {
  dateStringToLocalDateTime,
  dateTimeToDateString
} from '../../../wrappers/datefns';
import DPFormBase from '../../DP/components/DPFormBase';

const RadioOptionWrapper = styled.div`
  display: flex;
  line-height: 1.43;

  &:not(:last-child) {
    margin-bottom: 10px;
  }

  input[type='radio'] {
    margin-right: 10px;
  }
`;

const identificationOptions = [
  {
    value: 'ACCEPT',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.accept'
  },
  {
    value: 'DEBIT',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.debit'
  },
  {
    value: 'NEGOTIATE',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.negotiate'
  },
  {
    value: 'REIMBURSE',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.reimburse'
  },
  {
    value: 'REMITTED',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.remitted'
  },
  {
    value: 'SEE79Z',
    label:
      'features.P2P.components.structuredMessage.AuthorisationToPay.identificationOptions.option.SEE79Z'
  }
];

const codeOptions = [
  {
    value: 'AGENT',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.agent'
  },
  {
    value: 'COMM',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.comm'
  },
  {
    value: 'CORCOM',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.corcom'
  },
  {
    value: 'DISC',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.disc'
  },
  {
    value: 'INSUR',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.insur'
  },
  {
    value: 'POST',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.post'
  },
  {
    value: 'STAMP',
    label: 'features.P2P.components.structuredMessage.codeOptions.option.stamp'
  },
  {
    value: 'TELECHAR',
    label:
      'features.P2P.components.structuredMessage.codeOptions.option.telechar'
  },
  {
    value: 'WAREHOUS',
    label:
      'features.P2P.components.structuredMessage.codeOptions.option.warehous'
  } // WAREHOUS is really a code, not spelling mistake,
];

class AuthorisationToPay extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.initState()
    };
  }

  initState() {
    return {
      data: {
        furtherIdentification: '',
        dateOfAdviceOfDiscrepancy: dateTimeToDateString(new Date()),
        totalAmountAdvised: '0 USD',
        chargedDeducted: false,
        amount: '0 USD',
        code: [],
        details: '',
        netAmountDate: dateTimeToDateString(new Date()),
        netAmount: '0 USD',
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

  onTotalAmountAdvisedChange = value => {
    this.props.onValueChange({
      ...this.state.data,
      totalAmountAdvised: value,
      amount: P2PConversion.replaceCurrency(value, this.state.data.amount),
      netAmount: P2PConversion.replaceCurrency(value, this.state.data.netAmount)
    });
  };

  onChargedDeductedChange = checked => {
    let data = {
      ...this.state.data,
      chargedDeducted: checked
    };
    if (!checked) {
      data = {
        ...data,
        amount: P2PConversion.replaceCurrency(
          this.state.data.totalAmountAdvised,
          '0 USD'
        ),
        code: [],
        details: ''
      };
    }
    this.props.onValueChange(data);
  };

  onCodeChange = (checked, value) => {
    let code = [...this.state.data.code];
    if (checked) {
      code.push(value);
    } else {
      code = code.filter(item => item !== value);
    }
    this.props.onValueChange({
      ...this.state.data,
      code
    });
  };

  renderIdentification = disabled => {
    return identificationOptions.map(item => {
      return (
        <RadioOptionWrapper className="vt-col" key={item.value}>
          <input
            disabled={disabled}
            type="radio"
            name="identification"
            data-testid={`checkbox_${item.value}`}
            value={item.value}
            checked={this.state.data.furtherIdentification === item.value}
            onChange={e =>
              this.onValueChange('furtherIdentification', e.target.value)
            }
          />
          <div>{this.props.t(item.label)}</div>
        </RadioOptionWrapper>
      );
    });
  };

  renderCode = disabled => {
    return codeOptions.map(item => {
      return (
        <div key={item.label} className="vt-col">
          <label className="message-option">
            <input
              disabled={disabled}
              className="lc-form-checkbox"
              type="checkbox"
              data-testid={`checkbox_${item.value}`}
              checked={this.state.data.code.includes(item.value)}
              onChange={e => this.onCodeChange(e.target.checked, item.value)}
            />
            <span>{this.props.t(item.label)}</span>
          </label>
        </div>
      );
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
    const { t, disabled, readOnly } = this.props;

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <div className="vt-col is-12" data-testid="furtherIdentification">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AuthorisationToPay.label.furtherIdentification'
                )}
              </div>
              <div>{this.renderIdentification(disabled)}</div>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div
              className="vt-col is-6"
              data-testid="dateOfAdviceOfDiscrepancy"
            >
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AuthorisationToPay.label.dateOfDiscrepancy'
                )}
              </div>
              <DatePicker
                disabled={disabled}
                customInput={<CustomDatePicker />}
                tabIndex={-1}
                dateFormat="yy/MM/dd"
                selected={dateStringToLocalDateTime(
                  this.state.data.dateOfAdviceOfDiscrepancy
                )}
                onChange={date =>
                  this.onValueChange(
                    'dateOfAdviceOfDiscrepancy',
                    dateTimeToDateString(date)
                  )
                }
              ></DatePicker>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-6" data-testid="totalAmountAdvised">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AuthorisationToPay.label.totalAmountAdvised'
                )}
              </div>
              <Currency
                disabled={disabled}
                value={this.state.data.totalAmountAdvised}
                onChange={e => this.onTotalAmountAdvisedChange(e.target.value)}
              ></Currency>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="message-divider"></div>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <label className="message-option">
                <input
                  className="lc-form-checkbox"
                  type="checkbox"
                  data-testid="chargesToBeDeducted"
                  checked={this.state.data.chargedDeducted}
                  disabled={disabled}
                  onChange={e => this.onChargedDeductedChange(e.target.checked)}
                />
                {t(
                  'features.P2P.components.structuredMessage.label.chargesToBeDeducted'
                )}
              </label>
            </div>
          </div>
          {/** end of row */}

          <div className="message-form-indent">
            <div className="lc-form-row">
              <div className="vt-col is-6">
                <div className="lc-form-label">{t('common.label.amount')}</div>
                <Currency
                  disabled={{
                    currency: true,
                    amount: disabled || !this.state.data.chargedDeducted
                  }}
                  value={this.state.data.amount}
                  onChange={e => this.onValueChange('amount', e.target.value)}
                ></Currency>
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12" data-testid="chargesCode">
                <div className="lc-form-label">
                  {t(
                    'features.P2P.components.structuredMessage.label.chargesCode'
                  )}
                </div>
                {this.renderCode(disabled || !this.state.data.chargedDeducted)}
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">{t('common.label.details')}</div>
                <Textbox
                  data-testid="chargesDeductedDetails"
                  className="lc-form-input"
                  disabled={disabled || !this.state.data.chargedDeducted}
                  type="text"
                  value={this.state.data.details}
                  onChange={e => this.onValueChange('details', e.target.value)}
                  maxLength="210"
                ></Textbox>
              </div>
            </div>
            {/** end of row */}
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="message-divider"></div>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.AuthorisationToPay.label.netAmount'
                )}
              </div>
              <Currency
                disabled={{ currency: true, amount: disabled }}
                value={this.state.data.netAmount}
                onChange={e => this.onValueChange('netAmount', e.target.value)}
              ></Currency>
            </div>
            <div className="vt-col is-6" data-testid="netAmountDate">
              <div className="lc-form-label">{t('common.label.date')}</div>
              <DatePicker
                disabled={disabled}
                customInput={<CustomDatePicker />}
                tabIndex={-1}
                dateFormat="yy/MM/dd"
                selected={dateStringToLocalDateTime(
                  this.state.data.netAmountDate
                )}
                minDate={new Date()}
                onChange={date =>
                  this.onValueChange(
                    'netAmountDate',
                    dateTimeToDateString(date)
                  )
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
                readOnly={readOnly}
                type="text"
                value={this.state.data.additionalInformation}
                onChange={e =>
                  this.onValueChange('additionalInformation', e.target.value)
                }
                maxLength="1750"
                maxRows={9}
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

export default withTranslation()(AuthorisationToPay);

export const validateAuthorisationToPayForm = formData => {
  const data = formData ? { ...formData, ...formData.props } : {};
  const {
    furtherIdentification,
    totalAmountAdvised = '',
    chargedDeducted,
    code = [],
    amount = '',
    netAmount = '',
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
  if (
    !identificationOptions
      .map(option => option.value)
      .includes(furtherIdentification)
  ) {
    errors.push({
      fieldKey: 'furtherIdentification',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.AuthorisationToPay.label.furtherIdentification'
        )
      })
    });
  }
  if (chargedDeducted) {
    if (!amountStringToNumber(amount)) {
      errors.push({
        fieldKey: 'amount',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t('common.label.amount')
        })
      });
    }
    if (code.length === 0) {
      errors.push({
        fieldKey: 'code',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t(
            'features.P2P.components.structuredMessage.label.chargesCode'
          )
        })
      });
    }
  }
  if (
    amountStringToNumber(totalAmountAdvised) > 0 &&
    amountStringToNumber(amount) > 0 &&
    !amountStringToNumber(netAmount)
  ) {
    errors.push({
      fieldKey: 'netAmount',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.AuthorisationToPay.label.netAmount'
        )
      })
    });
  }

  return errors;
};

const amountStringToNumber = string => parseFloat(string.split(' ')[0]);

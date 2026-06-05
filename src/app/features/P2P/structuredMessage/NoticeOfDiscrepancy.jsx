import Currency from 'Components/Common/Currency';
import Textbox from 'Components/Common/Textbox';
import { P2PConversion } from 'Convert';
import React from 'react';
import { withTranslation } from 'react-i18next';

import i18n from '../../../i18n';
import DPFormBase from '../../DP/components/DPFormBase';

const chargesDeductedCodeOptions = [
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
  }
];

const chargesAddedCodeOptions = [
  {
    value: 'ACCPTCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.accptcom'
  },
  {
    value: 'ADVCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.advcom'
  },
  {
    value: 'AMNDCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.amndcom'
  },
  {
    value: 'CONFCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.confcom'
  },
  {
    value: 'CORCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.corcom'
  },
  {
    value: 'DEFCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.defcom'
  },
  {
    value: 'DSCRPCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.dscrpcom'
  },
  {
    value: 'HANDLCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.handlcom'
  },
  {
    value: 'INTEREST',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.interest'
  },
  {
    value: 'MISC',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.misc'
  },
  {
    value: 'NEGCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.negcom'
  },
  {
    value: 'NOTFCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.notfcom'
  },
  {
    value: 'PAYCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.paycom'
  },
  {
    value: 'POST',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.post'
  },
  {
    value: 'PREADCOM',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.preadcom'
  },
  {
    value: 'SEE72Z',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.SEE72Z'
  },
  {
    value: 'SEE77',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.SEE77'
  },
  {
    value: 'STAMP',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.stamp'
  },
  {
    value: 'TELECHAR',
    label:
      'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.chargesAddedCodeOptions.option.telechar'
  }
];

class NoticeOfDiscrepancy extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      ...this.initState()
    };
  }

  initState() {
    return {
      data: {
        principalAmountClaimed: '0 USD',
        additionalAmountClaimed: '0 USD',
        chargesDeducted: false,
        amountDeducted: '0 USD',
        codeDeducted: [],
        detailsDeducted: '',
        chargesAdded: false,
        amountAdded: '0 USD',
        codeAdded: [],
        detailsAdded: '',
        totalAmount: '0 USD',
        accountWithBank: '',
        senderToReceiverInformation: '',
        body: ''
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

  onPrincipalAmountClaimedChange = value => {
    this.props.onValueChange({
      ...this.state.data,
      principalAmountClaimed: value,
      additionalAmountClaimed: P2PConversion.replaceCurrency(
        value,
        this.state.data.additionalAmountClaimed
      ),
      amountDeducted: P2PConversion.replaceCurrency(
        value,
        this.state.data.amountDeducted
      ),
      amountAdded: P2PConversion.replaceCurrency(
        value,
        this.state.data.amountAdded
      ),
      totalAmount: P2PConversion.replaceCurrency(
        value,
        this.state.data.totalAmount
      )
    });
  };

  onChargesDeductedChange = checked => {
    let data = {
      ...this.state.data,
      chargesDeducted: checked
    };
    if (!checked) {
      data = {
        ...data,
        amountDeducted: P2PConversion.replaceCurrency(
          this.state.data.principalAmountClaimed,
          '0 USD'
        ),
        codeDeducted: [],
        detailsDeducted: ''
      };
    }
    this.props.onValueChange(data);
  };

  onChargesAddedChange = checked => {
    let data = {
      ...this.state.data,
      chargesAdded: checked
    };
    if (!checked) {
      data = {
        ...data,
        amountAdded: P2PConversion.replaceCurrency(
          this.state.data.principalAmountClaimed,
          '0 USD'
        ),
        codeAdded: [],
        detailsAdded: ''
      };
    }
    this.props.onValueChange(data);
  };

  onCodeChange = (codeName, checked, value) => {
    let code = [...this.state.data[codeName]];
    if (checked) {
      code.push(value);
    } else {
      code = code.filter(item => item !== value);
    }
    this.props.onValueChange({
      ...this.state.data,
      [codeName]: code
    });
  };

  renderCode = (codeName, codeOptions, disabled) => {
    return codeOptions.map(item => {
      return (
        <div key={item.label} className="vt-col">
          <label className="message-option">
            <input
              data-testid={item.value}
              disabled={disabled}
              className="lc-form-checkbox"
              type="checkbox"
              checked={this.state.data[codeName].includes(item.value)}
              onChange={e =>
                this.onCodeChange(codeName, e.target.checked, item.value)
              }
            />
            {this.props.t(item.label)}
          </label>
        </div>
      );
    });
  };

  render() {
    const { t, disabled, readOnly } = this.props;

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.principalAmount'
                )}
              </div>
              <Currency
                data-testid={'principalAmount'}
                disabled={disabled}
                value={this.state.data.principalAmountClaimed}
                onChange={e =>
                  this.onPrincipalAmountClaimedChange(e.target.value)
                }
              ></Currency>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.additionalAmount'
                )}
              </div>
              <Currency
                data-testid={'additionalAmount'}
                disabled={{ currency: true, amount: disabled }}
                value={this.state.data.additionalAmountClaimed}
                onChange={e =>
                  this.onValueChange('additionalAmountClaimed', e.target.value)
                }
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
                  data-testid={'chargesDeducted'}
                  className="lc-form-checkbox"
                  type="checkbox"
                  checked={this.state.data.chargesDeducted}
                  disabled={disabled}
                  onChange={e => this.onChargesDeductedChange(e.target.checked)}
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
                    amount: disabled || !this.state.data.chargesDeducted
                  }}
                  value={this.state.data.amountDeducted}
                  onChange={e =>
                    this.onValueChange('amountDeducted', e.target.value)
                  }
                ></Currency>
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">
                  {t(
                    'features.P2P.components.structuredMessage.label.chargesCode'
                  )}
                </div>
                {this.renderCode(
                  'codeDeducted',
                  chargesDeductedCodeOptions,
                  disabled || !this.state.data.chargesDeducted
                )}
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">{t('common.label.details')}</div>
                <Textbox
                  data-testid="chargesDeductedDetails"
                  className="lc-form-input"
                  disabled={disabled || !this.state.data.chargesDeducted}
                  type="text"
                  value={this.state.data.detailsDeducted}
                  onChange={e =>
                    this.onValueChange('detailsDeducted', e.target.value)
                  }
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
            <div className="vt-col is-12">
              <label className="message-option">
                <input
                  data-testid={'chargesAdded'}
                  className="lc-form-checkbox"
                  type="checkbox"
                  checked={this.state.data.chargesAdded}
                  disabled={disabled}
                  onChange={e => this.onChargesAddedChange(e.target.checked)}
                />
                {t(
                  'features.P2P.components.structuredMessage.label.chargesToBeAdded'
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
                    amount: disabled || !this.state.data.chargesAdded
                  }}
                  value={this.state.data.amountAdded}
                  onChange={e =>
                    this.onValueChange('amountAdded', e.target.value)
                  }
                ></Currency>
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">
                  {t(
                    'features.P2P.components.structuredMessage.label.chargesCode'
                  )}
                </div>
                {this.renderCode(
                  'codeAdded',
                  chargesAddedCodeOptions,
                  disabled || !this.state.data.chargesAdded
                )}
              </div>
            </div>
            {/** end of row */}

            <div className="lc-form-row">
              <div className="vt-col is-12">
                <div className="lc-form-label">{t('common.label.details')}</div>
                <Textbox
                  data-testid="chargesAddedDetails"
                  className="lc-form-input"
                  disabled={disabled || !this.state.data.chargesAdded}
                  type="text"
                  value={this.state.data.detailsAdded}
                  onChange={e =>
                    this.onValueChange('detailsAdded', e.target.value)
                  }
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
                  'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.totalAmountToBePaid'
                )}
              </div>
              <Currency
                data-testId={'totalAmount'}
                disabled={{ currency: true, amount: disabled }}
                value={this.state.data.totalAmount}
                onChange={e =>
                  this.onValueChange('totalAmount', e.target.value)
                }
              ></Currency>
            </div>
          </div>
          {/** end of row */}

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.label.accountWithBank'
                )}
              </div>
              <Textbox
                data-testid="accountWithBank"
                className="lc-form-input row-5"
                disabled={disabled}
                type="text"
                value={this.state.data.accountWithBank}
                onChange={e =>
                  this.onValueChange('accountWithBank', e.target.value)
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
              <Textbox
                data-testid="senderToReceiver"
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
                  'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.noticeOfDiscrepancies'
                )}
              </div>
              <Textbox
                data-testid="noticeOfDiscrepancies"
                name="additionalInformation"
                className="lc-form-input row-70"
                readOnly={readOnly}
                type="text"
                value={this.state.data.body}
                onChange={e => this.onValueChange('body', e.target.value)}
                maxLength="3500"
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

export default withTranslation()(NoticeOfDiscrepancy);

export const validateNoticeOfDiscrepancy = formData => {
  const data = formData ? { ...formData, ...formData.props } : {};
  const {
    principalAmountClaimed = '',
    additionalAmountClaimed = '',
    chargesDeducted,
    amountDeducted = '',
    codeDeducted = [],
    chargesAdded,
    amountAdded = '',
    codeAdded = [],
    totalAmount = '',
    body,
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
  if (!amountStringToNumber(principalAmountClaimed)) {
    errors.push({
      fieldKey: 'principalAmountClaimed',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.label.principalAmount'
        )
      })
    });
  }

  if (chargesDeducted) {
    if (!amountStringToNumber(amountDeducted)) {
      errors.push({
        fieldKey: 'amountDeducted',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t(
            'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.amountToBeDeducted'
          )
        })
      });
    }
    if (codeDeducted.length === 0) {
      errors.push({
        fieldKey: 'codeDeducted',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t(
            'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.chargesCodeToBeDeducted'
          )
        })
      });
    }
  }

  if (chargesAdded) {
    if (!amountStringToNumber(amountAdded)) {
      errors.push({
        fieldKey: 'amountAdded',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t(
            'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.amountToBeAdded'
          )
        })
      });
    }
    if (codeAdded.length === 0) {
      errors.push({
        fieldKey: 'codeAdded',
        message: i18n.t('common.error.fieldIsRequired', {
          field: i18n.t(
            'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.chargesCodeToBeAdded'
          )
        })
      });
    }
  }

  if (
    (amountStringToNumber(additionalAmountClaimed) > 0 ||
      amountStringToNumber(amountDeducted) > 0 ||
      amountStringToNumber(amountAdded) > 0) &&
    !amountStringToNumber(totalAmount)
  ) {
    errors.push({
      fieldKey: 'totalAmount',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.totalAmountToBePaid'
        )
      })
    });
  }

  if (!body) {
    errors.push({
      fieldKey: 'body',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.NoticeOfDiscrepancy.label.noticeOfDiscrepancies'
        )
      })
    });
  }

  return errors;
};

const amountStringToNumber = string => parseFloat(string.split(' ')[0]);

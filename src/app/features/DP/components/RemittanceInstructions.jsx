import Currency from 'Components/Common/Currency';
import Textbox from 'Components/Common/Textbox';
import CustomDatePicker from 'src/appv2/components/Custom/CustomDatePicker';
import { get, isNil } from 'lodash';
import React from 'react';
import DatePicker from 'react-datepicker';
import { withTranslation } from 'react-i18next';
import { formHeaderService } from 'Services';
import { $expose } from 'Tools';

import FieldHintIcon from '../../../components/Common/FieldHintIcon';
import {
  dateTimeToLocalTimestamp,
  localTimestampToLocalDateTime
} from '../../../wrappers/datefns';

import DPFormBase from './DPFormBase';

const CurrencyRegExp = /^\d{1,}(\.\d{1,2})?\s[A-Z]{3}$/;
const ChargesDeductedCodeOptions = [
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
const ChargesAddedCodeOptions = [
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
const InformationCodeOptions = [
  {
    value: 'RCB',
    label:
      'features.P2P.components.structuredMessage.label.receiversCorrespondentBank'
  }
];
class RemittanceInstructions extends DPFormBase {
  constructor(props) {
    super(props);
    this.state = {
      editable: false,
      currency: 'USD',

      ...this.massageData(this.props),

      pattern: {
        'principalAmountClaimed.amount': {
          optional: false,
          rule: CurrencyRegExp,
          hints: null,
          label: 'Principal Amount Claimed'
        },
        additionalAmountClaimed: {
          optional: true,
          rule: CurrencyRegExp,
          hints: null,
          label: 'Additional Amount Claimed'
        },
        'totalAmountClaimed.amount': {
          optional: false,
          rule: CurrencyRegExp,
          hints: null,
          label: 'Total Amount Claimed'
        }
      },
      missingItems: []
    };

    $expose('remittanceInstructions', this);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.value) {
      this.setState({
        ...this.massageData(nextProps)
      });
    }
  }

  massageData = props => {
    const value = get(props, 'value') || {};
    const chargesDeductedCodes = new Set(
      get(value, 'chargesDeducted.code', [])
    );
    const chargesAddedCodes = new Set(get(value, 'chargesAdded.code', []));
    const informationCodes = new Set(get(value, 'informationCode', []));
    const chargesDeducted = !isNil(get(value, 'chargesDeducted'));
    const chargesAdded = !isNil(get(value, 'chargesAdded'));
    const bankType = isNil(get(value, 'reimbursingBank'))
      ? 'accountWithBank'
      : 'reimbursingBank';
    const additionalInfo = isNil(get(value, 'senderToReceiverInformation'))
      ? 'additionalInformation'
      : 'senderToReceiverInformation';

    const newState = {
      chargesDeductedCodes,
      chargesAddedCodes,
      chargesDeducted,
      chargesAdded,
      informationCodes,
      bankType,
      additionalInfo,
      data: {
        principalAmountClaimed: get(value, 'principalAmountClaimed', {
          amount: '',
          date: null
        }),
        additionalAmountClaimed: get(value, 'additionalAmountClaimed'),
        chargesDeducted: get(value, 'chargesDeducted', {
          amount: get(this.props, 'chargesDeducted.amount', null),
          code: [],
          details: null
        }),
        chargesAdded: get(value, 'chargesAdded', {
          amount: get(this.props, 'chargesAdded.amount', null),
          code: [],
          details: null
        }),
        totalAmountClaimed: get(value, 'totalAmountClaimed', {
          amount: '',
          date: null
        }),
        reimbursingBank: get(value, 'reimbursingBank', null),
        accountWithBank: get(value, 'accountWithBank', null),
        beneficiaryBank: get(value, 'beneficiaryBank', null),
        senderToReceiverInformation: get(
          value,
          'senderToReceiverInformation',
          null
        ),
        additionalInformation: get(value, 'additionalInformation', null),
        informationCode: get(value, 'informationCode', [])
      }
    };

    if (get(newState.data, 'principalAmountClaimed.amount')) {
      newState.currency =
        get(newState.data, 'principalAmountClaimed.amount').split(' ')[1] ||
        'USD';
    }

    return newState;
  };

  validateFormInput = () => {
    const { pattern, data } = this.state;
    const missingItems = Object.keys(pattern).reduce((accu, curr) => {
      const patternOption = pattern[curr];
      if (!patternOption.optional) {
        const amount = get(data, curr, '')?.toString() || '';
        const [value] = amount.split(' ');
        if (!patternOption.rule.test(amount) || value === '0') {
          accu.push(curr);
        }
      }
      return accu;
    }, []);

    // cross validation
    if (missingItems.length < 1) {
      if (this.state.chargesAdded && !this.state.data.chargesAdded.amount) {
        missingItems.push('chargesAdded.amount');
      }
      if (
        this.state.chargesDeducted &&
        !this.state.data.chargesDeducted.amount
      ) {
        missingItems.push('chargesDeducted.amount');
      }
    }
    this.setState({ missingItems });
    return missingItems;
  };

  save = () => {
    const { t } = this.props;
    if (this.validateFormInput().length < 1) {
      let data = this.state.data;

      if (this.state.chargesDeducted) {
        data.chargesDeducted.code = Array.from(this.state.chargesDeductedCodes);
      } else {
        data.chargesDeducted = null;
      }

      if (this.state.chargesAdded) {
        data.chargesAdded.code = Array.from(this.state.chargesAddedCodes);
      } else {
        data.chargesAdded = null;
      }

      if (this.state.bankType === 'reimbursingBank') {
        data.accountWithBank = null;
      } else {
        data.reimbursingBank = null;
      }
      if (this.state.additionalInfo === 'additionalInformation') {
        data.senderToReceiverInformation = null;
      } else {
        data.additionalInformation = null;
      }

      data.informationCode = Array.from(this.state.informationCodes);

      this.props.onChange(data, false);
    } else {
      for (let key in this.state.pattern) {
        const pattern = get(this.state.pattern, key);
        if (pattern.hints) {
          this.props.onError(pattern.hints);
          return void 0;
        }
      }
      this.props.onError(t('common.error.incompleteCoverLetter'));
    }
  };

  onSetChange = (setName, event) => {
    if (event.target.checked) {
      this.state[setName].add(event.target.name);
    } else {
      this.state[setName].delete(event.target.name);
    }
  };

  render() {
    const { t } = this.props;

    if (this.props.shouldResetFormTitle) {
      formHeaderService.setTitle(this.props.title);
    }

    return (
      <React.Fragment>
        <form>
          {/* MADATORY FIELDS */}
          <div className="lc-form-row">
            <div className="vt-col is-4">
              <label className="lc-form-label">
                {t('common.label.principalAmount')}
                {this.state.missingItems.includes(
                  'principalAmountClaimed.amount'
                ) && <FieldHintIcon type="danger" />}
              </label>
              <Currency
                error={{
                  amount: this.state.missingItems.includes(
                    'principalAmountClaimed.amount'
                  )
                }}
                name="principalAmountClaimed"
                disabled={{
                  currency: this.props.disabled,
                  amount: this.props.disabled
                }}
                value={get(this.state, 'data.principalAmountClaimed.amount')}
                onChange={event => {
                  this.onDataChange('principalAmountClaimed.amount', event);
                  this.onStateChange(
                    'currency',
                    get(event, 'target.value', '').split(' ')[1]
                  );
                }}
              ></Currency>
            </div>
            <div className="vt-col is-4">
              <label className="lc-form-label">{t('common.label.date')}</label>
              <DatePicker
                disabled={this.props.disabled}
                customInput={<CustomDatePicker />}
                tabIndex={1}
                dateFormat="yy/MM/dd"
                placeholder="YY/MM/DD"
                selected={localTimestampToLocalDateTime(
                  this.state.data?.principalAmountClaimed?.date
                )}
                onChange={data =>
                  this.onStateChange(
                    'data.principalAmountClaimed.date',
                    dateTimeToLocalTimestamp(data)
                  )
                }
              ></DatePicker>
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col is-4">
              <label className="lc-form-label">
                {t('common.label.additionalAmount')}
              </label>
              <Currency
                name="additionalAmountClaimed"
                currency={
                  get(this.state, 'data.additionalAmountClaimed', '')?.split(
                    ' '
                  )[1] || this.state.currency
                }
                disabled={this.props.disabled}
                value={get(this.state, 'data.additionalAmountClaimed')}
                onChange={this.onDataChange.bind(
                  this,
                  'additionalAmountClaimed'
                )}
              ></Currency>
            </div>
          </div>

          <hr className="mt-20" />

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <table className="is-fullwidth">
                <tbody>
                  <tr>
                    <td>
                      <input
                        onChange={event =>
                          this.onStateChange(
                            'chargesDeducted',
                            event.target.checked
                          )
                        }
                        disabled={this.props.disabled}
                        checked={this.state.chargesDeducted}
                        defaultChecked={this.state.chargesDeducted}
                        type="checkbox"
                        className="has-margin-right"
                        name="chargesToBeDeducted"
                        id="chargesToBeDeducted"
                      ></input>
                    </td>
                    <td>
                      <label htmlFor="chargesToBeDeducted">
                        {t('common.label.chargedToBeDeducted')}
                      </label>
                    </td>
                  </tr>
                  <tr>
                    <td></td>
                    <td className="is-fullwidth">
                      <div className="lc-form-row">
                        <div className="vt-col is-4">
                          <label className="lc-form-label">
                            {t('common.label.amount')}
                            {this.state.missingItems.includes(
                              'chargesDeducted.amount'
                            ) && <FieldHintIcon type="danger" />}
                          </label>
                          <Currency
                            error={{
                              amount: this.state.missingItems.includes(
                                'chargesDeducted.amount'
                              )
                            }}
                            currency={
                              get(
                                this.state,
                                'data.chargesDeducted.amount',
                                ''
                              )?.split(' ')[1] || this.state.currency
                            }
                            value={get(
                              this.state,
                              'data.chargesDeducted.amount'
                            )}
                            disabled={
                              !this.state.chargesDeducted || this.state.disabled
                            }
                            onChange={this.onDataChange.bind(
                              this,
                              'chargesDeducted.amount'
                            )}
                          ></Currency>
                        </div>
                      </div>
                      <div className="lc-form-row">
                        <div className="vt-col is-8">
                          <label className="lc-form-label">
                            {t('common.label.chargesCode')}
                          </label>
                          <div
                            onChange={event =>
                              this.onSetChange('chargesDeductedCodes', event)
                            }
                          >
                            {ChargesDeductedCodeOptions.map(option => {
                              const code = option.value;
                              const id = 'chargesToBeDeducted' + code;
                              return (
                                <label
                                  key={id}
                                  htmlFor={id}
                                  className="vt-checkbox"
                                >
                                  <input
                                    type="checkbox"
                                    name={code}
                                    id={id}
                                    data-category="chargesDeducted"
                                    defaultChecked={this.state.chargesDeductedCodes.has(
                                      code
                                    )}
                                    disabled={
                                      !this.state.chargesDeducted ||
                                      this.state.disabled
                                    }
                                  />
                                  <span className="is-text-sm">
                                    {' '}
                                    {t(option.label)}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="lc-form-row pl-32">
            <div className="vt-col is-8">
              <label className="lc-form-label">
                {t('common.label.details')}
              </label>
              <Textbox
                data-testid="chargesDeductedDetails"
                disabled={!this.state.chargesDeducted || this.state.disabled}
                className="vt-input"
                name="chargesDeductedDetail"
                value={get(this.state, 'data.chargesDeducted.details')}
                onChange={this.onDataChange.bind(
                  this,
                  'chargesDeducted.details'
                )}
              ></Textbox>
            </div>
          </div>

          <hr className="mt-20" />

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <table className="is-fullwidth">
                <tbody>
                  <tr>
                    <td>
                      <input
                        onChange={event =>
                          this.onStateChange(
                            'chargesAdded',
                            event.target.checked
                          )
                        }
                        disabled={this.props.disabled}
                        checked={this.state.chargesAdded}
                        defaultChecked={this.state.chargesAdded}
                        type="checkbox"
                        className="has-margin-right"
                        name="chargesToBeAdded"
                        id="chargesToBeAdded"
                      ></input>
                    </td>
                    <td>
                      <label htmlFor="chargesToBeAdded">
                        {t('common.label.chargesToBeAdded')}
                      </label>
                    </td>
                  </tr>
                  <tr>
                    <td></td>
                    <td className="is-fullwidth">
                      <div className="lc-form-row">
                        <div className="vt-col is-4">
                          <label className="lc-form-label">
                            {t('common.label.amount')}
                            {this.state.missingItems.includes(
                              'chargesAdded.amount'
                            ) && <FieldHintIcon type="danger" />}
                          </label>
                          <Currency
                            error={{
                              amount: this.state.missingItems.includes(
                                'chargesAdded.amount'
                              )
                            }}
                            currency={
                              get(
                                this.state,
                                'data.chargesAdded.amount',
                                ''
                              )?.split(' ')[1] || this.state.currency
                            }
                            value={get(this.state, 'data.chargesAdded.amount')}
                            disabled={
                              !this.state.chargesAdded || this.state.disabled
                            }
                            onChange={this.onDataChange.bind(
                              this,
                              'chargesAdded.amount'
                            )}
                          ></Currency>
                        </div>
                      </div>
                      <div className="lc-form-row">
                        <div className="vt-col is-8">
                          <label className="lc-form-label">
                            {t('common.label.chargesCode')}
                          </label>
                          <div
                            onChange={event =>
                              this.onSetChange('chargesAddedCodes', event)
                            }
                          >
                            {ChargesAddedCodeOptions.map((option, index) => {
                              const code = option.value;
                              const id = 'chargesToBeAdded' + code;
                              return (
                                <label
                                  key={id}
                                  htmlFor={id}
                                  className="vt-checkbox"
                                >
                                  <input
                                    type="checkbox"
                                    key={index}
                                    name={code}
                                    id={id}
                                    data-category="chargesAdded"
                                    defaultChecked={this.state.chargesAddedCodes.has(
                                      code
                                    )}
                                    disabled={
                                      !this.state.chargesAdded ||
                                      this.state.disabled
                                    }
                                  />
                                  <span className="is-text-sm">
                                    {' '}
                                    {t(option.label)}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lc-form-row pl-32">
            <div className="vt-col is-8">
              <label className="lc-form-label">
                {t('common.label.details')}
              </label>
              <Textbox
                data-testid="chargesDeductedDetail"
                className="vt-input"
                name="chargesDeductedDetail"
                disabled={!this.state.chargesAdded || this.state.disabled}
                value={get(this.state, 'data.chargesAdded.details')}
                onChange={this.onDataChange.bind(this, 'chargesAdded.details')}
              ></Textbox>
            </div>
          </div>

          <hr className="mt-20" />
          <div className="lc-form-row">
            <div className="vt-col is-4">
              <label className="lc-form-label">
                {t('common.label.totalAmount')}
                {this.state.missingItems.includes(
                  'totalAmountClaimed.amount'
                ) && <FieldHintIcon type="danger" />}
              </label>
              <Currency
                error={{
                  amount: this.state.missingItems.includes(
                    'totalAmountClaimed.amount'
                  )
                }}
                name="totalAmountClaimed"
                currency={
                  get(this.state, 'data.totalAmountClaimed.amount', '')?.split(
                    ' '
                  )[1] || this.state.currency
                }
                disabled={this.props.disabled}
                value={get(this.state, 'data.totalAmountClaimed.amount')}
                onChange={this.onDataChange.bind(
                  this,
                  'totalAmountClaimed.amount'
                )}
              ></Currency>
            </div>
            <div className="vt-col is-4">
              <label className="lc-form-label">{t('common.label.date')}</label>
              <DatePicker
                disabled={this.props.disabled}
                customInput={<CustomDatePicker />}
                tabIndex={1}
                dateFormat="yy/MM/dd"
                placeholder="YY/MM/DD"
                selected={localTimestampToLocalDateTime(
                  this.state.data?.totalAmountClaimed?.date
                )}
                onChange={date =>
                  this.onStateChange(
                    'data.totalAmountClaimed.date',
                    dateTimeToLocalTimestamp(date)
                  )
                }
              ></DatePicker>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label htmlFor="" className="lc-form-label">
                {t(
                  'features.DP.components.RemittanceInstructions.label.beneficiaryBankOptional'
                )}
              </label>
              <Textbox
                type="text"
                className="lc-form-input"
                name="beneficiaryBank"
                disabled={this.props.disabled}
                value={this.state.data.beneficiaryBank}
                onChange={this.onDataChange.bind(this, 'beneficiaryBank')}
              />
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label htmlFor="" className="lc-form-label">
                {t(
                  'features.DP.components.RemittanceInstructions.label.reimbursingBankDetails'
                )}
              </label>
              <div
                onChange={event =>
                  this.onStateChange('bankType', event.target.value)
                }
              >
                <label htmlFor="reimbursingBank" className="vt-checkbox">
                  <input
                    type="radio"
                    name="bankType"
                    value="reimbursingBank"
                    id="reimbursingBank"
                    disabled={this.props.disabled}
                    checked={this.state.bankType === 'reimbursingBank'}
                  />
                  <span className="is-text-sm">
                    {t(
                      'features.DP.components.RemittanceInstructions.label.reimbursingBank'
                    )}
                  </span>
                </label>
                <label htmlFor="accountWithBank" className="vt-checkbox">
                  <input
                    type="radio"
                    name="bankType"
                    value="accountWithBank"
                    id="accountWithBank"
                    disabled={this.props.disabled}
                    checked={this.state.bankType === 'accountWithBank'}
                  />
                  <span className="is-text-sm">
                    {t(
                      'features.DP.components.RemittanceInstructions.label.accountWithBank'
                    )}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t('common.label.details')}
              </label>
              <Textbox
                data-testid="accountWithBankDetails"
                type="text"
                className="vt-input"
                name="accountWithBank"
                disabled={this.props.disabled}
                value={
                  this.state.bankType === 'reimbursingBank'
                    ? this.state.data.reimbursingBank
                    : this.state.data.accountWithBank
                }
                onChange={this.onDataChange.bind(this, this.state.bankType)}
              ></Textbox>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label htmlFor="" className="lc-form-label">
                {t(
                  'features.DP.components.RemittanceInstructions.label.additionalInformation'
                )}
              </label>
              <div
                onChange={event =>
                  this.onStateChange('additionalInfo', event.target.value)
                }
              >
                <label
                  htmlFor="senderToReceiverInformation"
                  className="vt-checkbox"
                >
                  <input
                    type="radio"
                    name="additionalInfo"
                    value="senderToReceiverInformation"
                    id="senderToReceiverInformation"
                    disabled={this.props.disabled}
                    checked={
                      this.state.additionalInfo ===
                      'senderToReceiverInformation'
                    }
                  />
                  <span className="is-text-sm">
                    {t(
                      'features.DP.components.RemittanceInstructions.text.senderToReceiverInformation'
                    )}
                  </span>
                </label>
                <label htmlFor="additionalInformation" className="vt-checkbox">
                  <input
                    type="radio"
                    name="additionalInfo"
                    value="additionalInformation"
                    id="additionalInformation"
                    disabled={this.props.disabled}
                    checked={
                      this.state.additionalInfo === 'additionalInformation'
                    }
                  />
                  <span className="is-text-sm">
                    {t(
                      'features.DP.components.RemittanceInstructions.label.narrative'
                    )}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-12">
              <label className="lc-form-label">
                {t('features.DP.components.RemittanceInstructions.label.code')}
              </label>
              <div
                onChange={event => this.onSetChange('informationCodes', event)}
              >
                {InformationCodeOptions.map(option => {
                  const code = option.value;
                  const id = 'informationCodes' + code;
                  return (
                    <label key={id} htmlFor={id} className="vt-checkbox">
                      <input
                        type="checkbox"
                        name={code}
                        id={id}
                        data-category="chargesDeducted"
                        defaultChecked={this.state.informationCodes.has(code)}
                        disabled={this.props.disabled}
                      />
                      <span className="is-text-sm"> {t(option.label)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lc-form-row">
            <div className="vt-col is-6">
              <label className="lc-form-label">
                {t('common.label.details')}
              </label>
              <Textbox
                data-testid="additionalInformationDetails"
                name="additionalInfo"
                id="additionalInfo"
                className="vt-input"
                disabled={this.props.disabled}
                value={
                  this.state.additionalInfo === 'senderToReceiverInformation'
                    ? this.state.data.senderToReceiverInformation
                    : this.state.data.additionalInformation
                }
                onChange={this.onDataChange.bind(
                  this,
                  this.state.additionalInfo
                )}
              ></Textbox>
            </div>
          </div>

          {!this.props.disabled && (
            <div className="lc-form-footer">
              <div className="vt-col is-12">
                <button
                  data-testid="save"
                  type="button"
                  className="vt-btn is-primary"
                  onClick={this.save}
                >
                  {t('common.button.saveAndNext')}
                </button>
              </div>
            </div>
          )}
        </form>
      </React.Fragment>
    );
  }
}

RemittanceInstructions.defaultProps = {
  shouldResetFormTitle: true
};

export default withTranslation()(RemittanceInstructions);

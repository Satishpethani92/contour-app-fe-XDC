import Currency from 'Components/Common/Currency';
import React from 'react';
import { withTranslation } from 'react-i18next';
import SVG from 'react-inlinesvg';
import TextareaAutosize from 'react-textarea-autosize';
import ReactTooltip from 'react-tooltip';
import { CURRENCIES } from 'Services';
import autobind from 'src/app/decorators/autobind';

import Textbox from '../../../components/Common/Textbox';
import i18n from '../../../i18n';
import { FieldTitleItem } from '../../DP/components/Elements';

class BillInstructions extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      form: this.props.form,
      itemsRequired: ['settlementMethod', 'amount', 'accountToDebit'],
      ...this.initState(),
      currencyOptions: CURRENCIES,
      missingItems: [],
      editable: true
    };
  }

  initState() {
    return {
      billInstructions: {
        settlementMethod: this.props.t(
          'features.P2P.components.structuredMessage.BillInstructions.label.settlementByPayment'
        ),
        amount: [0, this.props.defaultCurrency].join(' '),
        accountToDebit: '',
        otherInstructions: ''
      }
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.content !== this.props.content) {
      if (nextProps.content === null) {
        this.setState(this.initState());
      } else {
        this.setState({
          billInstructions: nextProps.content
        });
      }
    }
  }

  componentDidMount() {
    if (this.props.content) {
      this.setState({
        billInstructions: this.props.content,
        editable: !['view', 'draftVerify', 'draftApprove'].includes(
          this.props.form
        )
      });
    } else {
      this.onValueChange(
        'settlementMethod',
        this.state.billInstructions.settlementMethod
      );
    }
  }

  getMissingItems() {
    let missingItems = [];
    for (let i = 0; i < this.state.itemsRequired.length; i++) {
      if (!this.state.billInstructions[this.state.itemsRequired[i]])
        missingItems.push(this.state.itemsRequired[i]);
    }
    return missingItems;
  }

  onValueChange = (name, value, regex = null) => {
    if (regex === null || new RegExp(regex).test(value)) {
      if (this.props.onValueChange) {
        this.props.onValueChange({
          ...this.state.billInstructions,
          [name]: value
        });
      } else {
        this.setState({
          billInstructions: {
            ...this.state.billInstructions,
            [name]: value
          }
        });
      }
    }
  };

  clickSave(event) {
    event.preventDefault();
    let missingItems = this.getMissingItems();
    if (!missingItems.length)
      this.props.billInstructionsInput(this.state.billInstructions);
    this.setState({
      missingItems: missingItems
    });
  }

  render() {
    const { t } = this.props;

    return (
      <React.Fragment>
        <form>
          <div className="lc-form-row">
            <div className="vt-col">
              <div className="lc-form-label">
                {t(
                  'features.P2P.components.structuredMessage.BillInstructions.label.settlementMethod'
                )}
              </div>
              <Textbox
                className="lc-form-input"
                data-testid="settlementMethod"
                type="text"
                value={this.state.billInstructions.settlementMethod}
                onChange={e =>
                  this.onValueChange('settlementMethod', e.target.value)
                }
                disabled={!this.state.editable}
              />
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col is-6">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t(
                    'features.P2P.components.structuredMessage.BillInstructions.label.settlementAmount'
                  )}
                </FieldTitleItem>
                {this.state.missingItems.includes('amount') && (
                  <FieldTitleItem>
                    <SVG
                      src="/assets/svgs/android-alert.svg"
                      className="icon ion-android-alert lc-form-invalid-field"
                      data-tip="This field is required."
                    ></SVG>
                    <ReactTooltip place="right" effect="solid" />
                  </FieldTitleItem>
                )}
              </div>
              <Currency
                name="amount"
                disabled={!this.state.editable}
                value={this.state.billInstructions.amount}
                onChange={e =>
                  this.onValueChange(
                    'amount',
                    e.target.value,
                    /^\d{1,}(\.\d{1,2})?\s[A-Z]{3}$/
                  )
                }
              ></Currency>
            </div>
          </div>
          <div className="lc-form-row">
            <div className="vt-col">
              <div className="lc-form-label">
                <FieldTitleItem>
                  {t(
                    'features.P2P.components.structuredMessage.BillInstructions.label.debitAccountOtherInstructions'
                  )}
                </FieldTitleItem>
                {this.state.missingItems.includes('paymentAccount') && (
                  <FieldTitleItem>
                    <SVG
                      src="/assets/svgs/android-alert.svg"
                      className="icon ion-android-alert lc-form-invalid-field"
                      data-tip="This field is required."
                    ></SVG>
                    <ReactTooltip place="right" effect="solid" />
                  </FieldTitleItem>
                )}
              </div>
              <TextareaAutosize
                className="lc-form-input"
                data-testid="accountToDebit"
                value={this.state.billInstructions.accountToDebit}
                disabled={!this.state.editable}
                onChange={e =>
                  this.onValueChange('accountToDebit', e.target.value)
                }
                maxLength={650}
                minRows={3}
              />
            </div>
          </div>
          {this.state.missingItems.length ? (
            <div className="lc-form-error-msg-div">
              <div className="lc-form-error-msg">
                {t('common.error.completeAllRequiredFields')}
              </div>
            </div>
          ) : null}
          {this.props.withButtons && this.state.editable && (
            <div className="lc-form-footer">
              <div className="vt-col is-12">
                <button
                  data-testid="saveAndNext"
                  className="vt-btn is-primary"
                  type="button"
                  onClick={this.clickSave}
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

export default withTranslation()(autobind(BillInstructions));

export const validateBillInstructions = formData => {
  const data = formData ? { ...formData, ...formData.props } : {};
  const {
    settlementMethod = '',
    amount = '',
    accountToDebit = '',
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

  if (!settlementMethod) {
    errors.push({
      fieldKey: 'settlementMethod',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.BillInstructions.label.settlementMethod'
        )
      })
    });
  }

  if (!amountStringToNumber(amount)) {
    errors.push({
      fieldKey: 'amount',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.BillInstructions.label.settlementAmount'
        )
      })
    });
  }

  if (!accountToDebit) {
    errors.push({
      fieldKey: 'accountToDebit',
      message: i18n.t('common.error.fieldIsRequired', {
        field: i18n.t(
          'features.P2P.components.structuredMessage.BillInstructions.label.debitAccountOtherInstructions'
        )
      })
    });
  }

  return errors;
};

const amountStringToNumber = string => parseFloat(string.split(' ')[0]);

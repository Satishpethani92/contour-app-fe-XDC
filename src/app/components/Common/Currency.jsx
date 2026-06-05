import currenciesInfo from 'currency-format';
import { get, isEmpty } from 'lodash';
import React from 'react';
import CurrencyFormat from 'react-currency-format';
import { CURRENCIES } from 'Services';
import styled from 'styled-components';
import Select from 'Wrappers/react-select-v3';

import { GridRow, GridColumn } from '../Grid';

const StyledGridColumn = styled(GridColumn)`
  padding: 0;
`;

const StyledCurrencyFormat = styled(CurrencyFormat)`
  width: 100%;
  text-align: right;
  @media print {
    width: auto;
  }
`;

export const DEFAULT_DECIMAL_SCALE = 2;
export const DEFAULT_AMOUNT_MAX_LENGTH = 18;
const DEFAULT_CURRENCY = 'USD';
const THOUSAND_SEPARATOR = ' ';

// TODO: deprecated. Use Amount.js
/**
 * props: {
 *      name: string
 *      value: string
 *      disabled: boolean | { currency: boolean, amount: boolean }
 *      changed: boolean | { currency: boolean, amount: boolean }
 *      onChange: Function
 *      currency: string = undefined
 *      maxLength: number = undefined
 *      showZero: boolean = false
 * }
 * @public
 * @class
 * @author Jacky Wang
 */
// Note: react-currency-format doesn't have a lot of error checking so it can crash easily
// if we don't send like its expecting to
// however this is the best alternative I've found if we don't want to build one ourselves
// previous react-currency-input had cursor issues on input
export default class Currency extends React.Component {
  constructor(props) {
    super(props);
    this.state = this.getStateFromProps(props);
    this.onAmountChange = this.onAmountChange.bind(this);
    this.onAmountBlur = this.onAmountBlur.bind(this);
    this.onCurrencyChange = this.onCurrencyChange.bind(this);
    this.formattedAmount = null;
  }

  getStateFromProps(props) {
    const { currency, value, maxLength } = props;

    const [valueAmount, valueCurrency] =
      (value && value.split(THOUSAND_SEPARATOR)) ?? [];
    const stateCurrency = currency ?? valueCurrency ?? DEFAULT_CURRENCY;

    return {
      currency: stateCurrency,
      amount: this.displayAmount(valueAmount),
      maxLength: maxLength ?? DEFAULT_AMOUNT_MAX_LENGTH,
      fractionSize:
        currenciesInfo[stateCurrency]?.fractionSize ?? DEFAULT_DECIMAL_SCALE
    };
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.value !== this.props.value) {
      this.setState(this.getStateFromProps(this.props));
    }
    if (this.state.formattedAmount !== prevState.formattedAmount) {
      const event = { target: { value: this.formatAmount() } };
      this.props.onChange(event);
    }
  }

  displayAmount(amount) {
    let amountToDisplay;
    if (isEmpty(amount) && this.props.showZero) {
      amountToDisplay = 0;
    } else {
      amountToDisplay = amount || '';
    }
    return amountToDisplay;
  }

  formatAmount() {
    const { fractionSize, amount, currency } = this.state;
    const amountString = this.displayAmount(amount);
    return amountString !== ''
      ? `${Number(amount).toFixed(fractionSize)} ${currency}`
      : amountString;
  }

  // Two ways binding between amount state and CurrencyFormat.
  onAmountChange(currencyFormat) {
    this.setState({
      amount: currencyFormat.value
    });
  }

  // Propagate value to parent component.
  onAmountBlur() {
    this.setState({
      formattedAmount: this.formatAmount()
    });
  }

  onCurrencyChange(currencyOptionValue) {
    this.setState({
      currency: currencyOptionValue,
      formattedAmount: this.formatAmount()
    });
  }

  render() {
    const currencyDisabled =
      typeof this.props.disabled === 'boolean'
        ? this.props.disabled
        : get(this.props, 'disabled.currency', false);
    const amountDisabled =
      typeof this.props.disabled === 'boolean'
        ? this.props.disabled
        : get(this.props, 'disabled.amount', false);
    const currencyChanged =
      typeof this.props.changed === 'boolean'
        ? this.props.changed
        : get(this.props, 'changed.currency', false);
    const amountChanged =
      typeof this.props.changed === 'boolean'
        ? this.props.changed
        : get(this.props, 'changed.amount', false);

    const dataTestId = this.props['data-testid'];

    return (
      <GridRow
        className={`lc-form-inner-row lc-form-input ${
          currencyChanged ? 'lc-form-select-changed' : ''
        }`}
        data-testid={dataTestId}
      >
        <StyledGridColumn lg={4}>
          <Select
            name="selectedCurrency"
            data-testid="currency"
            disabled={currencyDisabled}
            options={CURRENCIES.map(x => ({ value: x, label: x }))}
            value={this.state.currency}
            isClearable={false}
            backspaceRemovesValue={false}
            onChange={this.onCurrencyChange}
          />
        </StyledGridColumn>
        <StyledGridColumn lg={8}>
          <StyledCurrencyFormat
            data-testid="amount"
            className={`lc-form-input lc-form-amount ${
              amountChanged ? 'is-changed' : ''
            } ${this.props.error.amount ? 'is-error' : ''}`}
            disabled={amountDisabled}
            allowNegative={false}
            thousandSeparator={THOUSAND_SEPARATOR}
            value={this.state.amount}
            decimalScale={this.state.fractionSize}
            maxLength={this.state.maxLength}
            onValueChange={this.onAmountChange}
            onBlur={this.onAmountBlur}
          />
        </StyledGridColumn>
      </GridRow>
    );
  }
}

Currency.defaultProps = {
  error: {
    amount: false
  },
  showZero: false
};

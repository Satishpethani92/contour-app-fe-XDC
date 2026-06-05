import currenciesInfo from 'currency-format';
import React, { Component } from 'react';
import { withTranslation } from 'react-i18next';
import { NumericFormat } from 'react-number-format';
import autobind from 'src/app/decorators/autobind';
import styled from 'styled-components';

import BaseSelect from './BaseSelect';
import Label from './Label';

const currenciesOptions = Object.keys(currenciesInfo).map(ccy => ({
  value: ccy,
  label: ccy
}));

class Amount extends Component {
  handleCurrencyChange(value) {
    this.props.onChange({
      ...this.props.value,
      currency: value
    });
  }

  handleAmountChange(value) {
    this.props.onChange({
      ...this.props.value,
      amount: value.floatValue
    });
  }

  render() {
    const {
      metaData,
      value = { currency: null, amount: '' },
      disabled,
      t
    } = this.props;
    const currencyLabel = t('components.Form.common.Amount.label.currency', {
      label: t(metaData.label)
    });
    const amountLabel = t('components.Form.common.Amount.label.amount', {
      label: t(metaData.label)
    });

    return (
      <div className="is-flex">
        <CurrencySelectContainer data-testid={currencyLabel}>
          <Label htmlFor={`${metaData.name}-currency`} isHidden>
            {currencyLabel}
          </Label>
          <BaseSelect
            {...this.props}
            id={`${metaData.name}-currency`}
            value={value.currency}
            onChange={this.handleCurrencyChange}
            options={currenciesOptions}
            disabled={disabled || metaData.currencyDisabled}
          />
        </CurrencySelectContainer>
        <div data-testid={amountLabel} className="is-flex-1">
          <Label htmlFor={`${metaData.name}-amount`} isHidden>
            {amountLabel}
          </Label>
          <StyledNumberFormat
            id={`${metaData.name}-amount`}
            className="lc-form-input text-right"
            value={value.amount}
            onValueChange={this.handleAmountChange}
            disabled={disabled}
            placeholder={metaData.placeholder}
            thousandSeparator=" "
            decimalScale={2}
            fixedDecimalScale
            allowNegative={false}
          />
        </div>
      </div>
    );
  }
}

const StyledNumberFormat = styled(NumericFormat)`
  width: 100%;
`;

const CurrencySelectContainer = styled.div`
  width: 120px;
`;

export default withTranslation()(autobind(Amount));

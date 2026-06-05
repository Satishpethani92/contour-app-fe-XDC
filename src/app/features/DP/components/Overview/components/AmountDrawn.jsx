import currenciesInfo from 'currency-format';
import React from 'react';
import CurrencyFormat from 'react-currency-format';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { DEFAULT_DECIMAL_SCALE } from '../../../../../components/Common/Currency';

import { FieldData } from './Elements';

const StyledCurrencyFormat = styled(CurrencyFormat)`
  border-bottom: 0 !important;
`;

const AmountDrawn = ({ value, shouldShowPlaceholder, disableAmount }) => {
  const { t } = useTranslation();
  if (value && !shouldShowPlaceholder) {
    const [amount, currency] = value.split(' '); // value format: '10000.00 USD'
    const currencyInfo = currenciesInfo[currency];
    const decimalScale = currencyInfo
      ? currencyInfo.fractionSize
      : DEFAULT_DECIMAL_SCALE;

    return (
      <FieldData disableMarginTop={!disableAmount} data-testid="amountDrawn">
        {currency}{' '}
        <StyledCurrencyFormat
          name="amountDrawn"
          type="text"
          value={amount}
          thousandSeparator=" "
          decimalScale={decimalScale}
          fixedDecimalScale
          disabled
        />
      </FieldData>
    );
  } else {
    return (
      <FieldData isPlaceholder>{t('common.label.toBeGenerated')}</FieldData>
    );
  }
};

export default AmountDrawn;

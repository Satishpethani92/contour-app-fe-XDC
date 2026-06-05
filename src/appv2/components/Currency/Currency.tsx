import React from 'react';
import { useMemo } from 'react';
import { NumericFormat, numericFormatter } from 'react-number-format';
import { Text, TextProps } from '@contour/ui-templates/components';
import NoValue from 'src/appv2/components/NoValue';
import TextWithDiff from 'src/appv2/components/TextWithDiff';
import { parseToValue, CurrencyValue, getPrefixFormat } from './util';
import { getCurrencyFraction } from './currencies';

type CurrencyProps = TextProps & {
  value?: CurrencyValue | null;
  valueDefault?: CurrencyValue | null;
  tracked?: boolean | null;
};

const Currency = ({
  value,
  valueDefault,
  tracked,
  ...textProps
}: CurrencyProps) => {
  const [amount, code] = useMemo(() => parseToValue(value ?? null), [value]);
  const decimalScale = getCurrencyFraction(code);

  const formatProps = useMemo(
    () => ({
      prefix: code ? getPrefixFormat(code) : '',
      decimalScale: decimalScale,
      fixedDecimalScale: true,
      thousandSeparator: true
    }),
    [code, decimalScale]
  );

  const formattedValueDefault = useMemo(() => {
    const defaultAmount = parseToValue(valueDefault ?? null)[0]?.toString();
    const defaultCode = parseToValue(valueDefault ?? null)[1]?.toString();
    return defaultAmount !== undefined
      ? numericFormatter(defaultAmount, {
          ...formatProps,
          prefix: `${defaultCode} `
        })
      : defaultAmount;
  }, [formatProps, valueDefault]);
  if (!value && valueDefault === undefined) {
    return <NoValue {...textProps} />;
  }

  return (
    <Text {...textProps}>
      <NumericFormat
        {...formatProps}
        value={amount}
        displayType="text"
        renderText={
          tracked
            ? formattedValue => (
                <TextWithDiff
                  source={formattedValueDefault}
                  target={formattedValue}
                />
              )
            : undefined
        }
      />
    </Text>
  );
};

Currency.defaultProps = {
  value: ''
};

export default Currency;

import React, { useContext, useEffect, useMemo, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { Blank } from '@contour/ui-templates/icons';
import { Box, FormContext } from '@contour/ui-templates/components';
import Currency, {
  currencies,
  CurrencyCodeType,
  getCurrencyFraction,
  parseToCurrency,
  parseToValue
} from 'src/appv2/components/Currency';
import { FormFieldMetadata } from '../types';
import { TextInput, TextInputProps } from './TextInput';
import { Select } from './Select';
import { isEmpty } from 'src/appv2/utils/validation';

export type CurrencyInputProps = TextInputProps &
  Pick<FormFieldMetadata, 'valueDefault' | 'tracked'> & {
    code?: CurrencyCodeType;
    resetCodeOnEmptyAmount?: boolean;
  };

type CurrencyInputInnerProps = CurrencyInputProps & {
  value: any;
  onValueChange: (value: string | null) => void;
};

// TODO: incomplete, use MaskedInput.
const CurrencyInputInner: React.FC<CurrencyInputInnerProps> = ({
  code: codeProp,
  value,
  readOnly,
  onChange,
  onValueChange,
  placeholder,
  maxLength,
  config,
  resetCodeOnEmptyAmount = true
}: CurrencyInputInnerProps) => {
  const [amount, codeString] = useMemo(
    () => parseToValue(value || undefined),
    [value]
  );
  const code = useMemo(() => codeProp ?? codeString, [codeProp, codeString]);
  const fraction = getCurrencyFraction(code);

  const [amountValue, setAmountValue] = useState(amount);
  const [codeValue, setCodeValue] = useState(code);
  const [decimalScale, setDecimalScale] = useState(fraction);

  const getValue = (newCode: CurrencyCodeType, newAmount: number | null) =>
    parseToCurrency(newAmount, newCode);

  const handleChange = (
    newCode: CurrencyCodeType,
    newAmount: number | null
  ) => {
    const v = getValue(newCode, newAmount);
    onValueChange(v);
    if (onChange) onChange(v ?? undefined);
  };

  useEffect(() => {
    if (isEmpty(amount) && !resetCodeOnEmptyAmount) return;
    setCodeValue(code);
  }, [amount, code, resetCodeOnEmptyAmount]);

  useEffect(() => {
    setAmountValue(amount);
  }, [amount]);

  useEffect(() => {
    setDecimalScale(getCurrencyFraction(codeValue));
  }, [codeValue]);

  return (
    <Box direction="row" align="center">
      <Box width={{ max: '125px', min: '125px' }} border="right">
        <Select
          icon={!!codeProp ? <Blank /> : undefined}
          clear={false}
          disabled={!!codeProp}
          options={currencies}
          value={codeValue}
          onChange={
            readOnly
              ? undefined
              : (newCode: any) => {
                  setCodeValue(newCode);
                  handleChange(newCode, amountValue);
                }
          }
        />
      </Box>
      <NumericFormat
        thousandSeparator
        decimalScale={decimalScale}
        allowNegative={false}
        value={amountValue}
        onValueChange={
          readOnly
            ? undefined
            : ({ floatValue }) => {
                setAmountValue(floatValue ?? null);
                handleChange(codeValue, floatValue ?? null);
              }
        }
        customInput={TextInput}
        /* TextInput props */
        textAlign="end"
        focusIndicator={false}
        propagate
        placeholder={placeholder}
        maxLength={maxLength}
        {...config}
      />
    </Box>
  );
};

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  name,
  value: valueProp,
  valueDefault: valueDefaultProp,
  tracked,
  readOnly,
  ...props
}: CurrencyInputProps) => {
  const formContext = useContext(FormContext);

  // Form.useFormInput required componentValue to be undefined for form-controlled.
  const valueString = useMemo(
    () => (typeof valueProp === 'number' ? String(valueProp) : valueProp),
    [valueProp]
  );

  const [value, setValue] = formContext.useFormInput(
    name,
    valueString,
    undefined
  );

  return readOnly ? (
    <Currency value={value} valueDefault={valueDefaultProp} tracked={tracked} />
  ) : (
    <CurrencyInputInner
      name={name}
      value={value}
      onValueChange={it => {
        setValue(it ?? undefined);
      }}
      readOnly={readOnly}
      {...props}
    />
  );
};

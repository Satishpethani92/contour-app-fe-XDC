import {
  CurrencyCode,
  CurrencyCodeType,
  getCurrencyFraction
} from './currencies';
import { Optional } from 'src/appv2/utils/optional';

// Contour currency format xxxxx.xx CUR e.g 12345.00 USD
export type CurrencyValue = string;

export const CURRENCY_SEPARATOR = ' ';

export const parseToValue = (
  valueString: CurrencyValue | null
): [number | null, CurrencyCodeType] => {
  const arr = Optional.ofNullable(valueString ?? null)
    .map<(string | null)[]>(it => it.split(CURRENCY_SEPARATOR))
    .orElse([null, null]);
  const [amountString, codeString] = arr;
  return [
    Optional.ofNullable(amountString)
      .map(parseFloat)
      .filterNot(Number.isNaN)
      .orElseNull(),
    (codeString as CurrencyCodeType) || CurrencyCode.USD
  ];
};

export const parseToCurrency = (
  amount: number | null,
  code: CurrencyCodeType
): CurrencyValue | null => {
  return Optional.ofNullable(amount)
    .map(it => `${it.toFixed(getCurrencyFraction(code))} ${code}`)
    .orElseNull();
};

export const getPrefixFormat = (code: CurrencyCodeType) =>
  `${code}${CURRENCY_SEPARATOR}`;

import React from 'react';
import { Box, Text, TextExtendedProps } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FieldText, StaticText } from 'src/appv2/components/Form';
import {
  replaceBank,
  BankCoverLetter as BankCoverLetterField,
  BankChargesSubField,
  BankCharges,
  BankChargesType,
  getBankI18N
} from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/core';
import { getFormDataSelector } from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/redux';
import { useAppI18nContext } from 'src/appv2/i18n';
import { Nullable } from 'src/types';
import { BankCoverLetterProps } from '../common';

const TransparentText = (props: TextExtendedProps) => {
  const textProps = useMemo(
    () => ({
      style: {
        opacity: 0.4
      },
      color: 'slateGrey',
      ...props
    }),
    [props]
  );
  return <Text {...textProps} />;
};

type ChargesFieldProps = {
  type: BankChargesType;
} & BankCoverLetterProps;

const useChargesIncluded = ({ bank, type }: ChargesFieldProps) => {
  const data = useSelector(getFormDataSelector);
  return useMemo(
    () =>
      (
        data[
          replaceBank(BankCoverLetterField.charges, bank)
        ] as BankChargesType[]
      ).includes(type),
    [bank, data, type]
  );
};

const ReadOnlyAmount = ({ bank, type }: ChargesFieldProps) => {
  const t = useAppI18nContext();
  const data = useSelector(getFormDataSelector);
  const [i18nKey, fieldValue] = useMemo(() => {
    const field = BankChargesSubField.Amount[type];
    return [getBankI18N(field)[0], data[replaceBank(field, bank)]];
  }, [bank, data, type]);
  return <FieldText label={t(i18nKey)} value={fieldValue} />;
};

const ReadOnlyDetails = ({ bank, type }: ChargesFieldProps) => {
  const t = useAppI18nContext();
  const data = useSelector(getFormDataSelector);
  const [i18nKey, fieldValue] = useMemo(() => {
    const field = BankChargesSubField.Detail[type];
    return [getBankI18N(field)[0], data[replaceBank(field, bank)]];
  }, [bank, data, type]);
  return <FieldText label={t(i18nKey)} value={fieldValue} />;
};

const ReadOnlyChargesCode = ({ bank, type }: ChargesFieldProps) => {
  const t = useAppI18nContext();
  const data = useSelector(getFormDataSelector);
  const field = BankChargesSubField.Code[type];
  const label = useMemo(() => t(getBankI18N(field)[0]), [field, t]);
  const codes = useMemo(() => {
    const value = (data[replaceBank(field, bank)] as BankChargesType[]) ?? [];
    return value.length ? (
      value.map(code => <Text key={code}>{t(code)}</Text>)
    ) : (
      <StaticText />
    );
  }, [bank, data, field, t]);

  return <FieldText label={label}>{codes}</FieldText>;
};

const ReadOnlyChargesFields = (props: ChargesFieldProps) => {
  const { type } = props;
  const t = useAppI18nContext();
  const hasCharges = useChargesIncluded(props);
  const title = useMemo(() => {
    const textByChargeType = {
      [BankCharges.Add]: 'toBeAdded',
      [BankCharges.Deduct]: 'toBeDeducted'
    };
    return t(textByChargeType[type]);
  }, [t, type]);

  if (!hasCharges) return null;
  return (
    <Box gap="small">
      <TransparentText>{title}</TransparentText>
      <Box border="left" pad={{ left: 'small' }}>
        <ReadOnlyAmount {...props} />
        <ReadOnlyChargesCode {...props} />
        <ReadOnlyDetails {...props} />
      </Box>
    </Box>
  );
};

export default ({ bank }: BankCoverLetterProps) => {
  const t = useAppI18nContext();
  const data = useSelector(getFormDataSelector);
  const charges = useMemo(() => {
    const chargesValue =
      (data[replaceBank(BankCoverLetterField.charges, bank)] as Nullable<
        string[]
      >) ?? [];
    const hasAdded = chargesValue.includes(BankCharges.Add);
    const hasDeducted = chargesValue.includes(BankCharges.Deduct);
    return {
      hasAdded,
      hasDeducted
    };
  }, [bank, data]);

  if (!(charges.hasAdded || charges.hasDeducted)) return null;
  return (
    <FieldText label={t(getBankI18N(BankCoverLetterField.charges)[0])}>
      <Box gap="small">
        <ReadOnlyChargesFields bank={bank} type={BankCharges.Add} />
        <ReadOnlyChargesFields bank={bank} type={BankCharges.Deduct} />
      </Box>
    </FieldText>
  );
};

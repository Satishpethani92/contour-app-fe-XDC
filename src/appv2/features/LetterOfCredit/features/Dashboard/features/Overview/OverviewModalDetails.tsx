import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Text } from '@contour/ui-templates/components';
import { getOptions, Option } from 'src/appv2/components/Form';
import Currency from 'src/appv2/components/Currency';
import NoValue from 'src/appv2/components/NoValue';
import { nameParser } from 'src/app/pipes';
import { useAppI18nContext } from './i18n';
import { overviewUISelector } from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';

const OverviewMainModalDetails = () => {
  const overviewUI = useSelector(overviewUISelector);
  const { reference, applicant, amount, expiryDate } = overviewUI || {};
  const mt = useAppI18nContext();

  const getOutput = ({ label, value }: Option) => {
    if (value === 'amount') {
      return <Currency value={label} />;
    }
    if (value === 'applicantName') {
      return label ? <Text>{nameParser.beautify(label)}</Text> : <NoValue />;
    }
    return null;
  };

  const details = getOptions({
    issuingBankDcReference: reference,
    applicantName: applicant,
    amount,
    expiryDate
  }).map(option => ({
    ...option,
    output: option.value && getOutput(option)
  }));

  return (
    <>
      {details.map(({ label, value, output }, index) => (
        <Box
          key={value}
          margin={{
            bottom: index + 1 < details.length ? 'large' : 'small',
            horizontal: 'small'
          }}
        >
          <Text size="small" weight={500} color="ironGrey">
            {mt(value)}
          </Text>
          <Box margin={{ top: 'xsmall' }} flex={false}>
            {output || (label ? <Text>{label}</Text> : <NoValue />)}
          </Box>
        </Box>
      ))}
    </>
  );
};

export default OverviewMainModalDetails;

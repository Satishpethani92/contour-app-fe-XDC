import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import InfoTip from 'src/appv2/components/InfoTip';
import {
  formatDateTime,
  DateTimeFormat,
  DateTimeFormatType
} from 'src/appv2/utils/moment';

type DateWithTipProps = {
  value: number | string;
  format?: DateTimeFormatType;
  tip?: string;
};

const DateWithTip = ({
  value,
  format = DateTimeFormat.LongDate,
  tip = undefined
}: DateWithTipProps) => (
  <Box direction="row" gap="xsmall">
    <Text>{formatDateTime(value, format)}</Text>
    {tip && <InfoTip message={tip} />}
  </Box>
);

export default DateWithTip;

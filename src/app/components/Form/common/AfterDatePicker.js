import React from 'react';

// eslint-disable-next-line import/extensions
import datetimeUtils from '../../../utils/guarantee/datetime';

import BaseDatePicker from './BaseDatePicker';

const AfterDatePicker = props => {
  const { metaData, afterDate } = props;
  let newMetaData = metaData;

  // afterDate have higher priority when afterDate is after now
  if (
    afterDate &&
    datetimeUtils
      .dateStringToMoment(afterDate)
      .isAfter(datetimeUtils.getNowInDate())
  ) {
    newMetaData = {
      ...metaData,
      afterDate
    };
  }

  return <BaseDatePicker {...props} metaData={newMetaData} />;
};

export default AfterDatePicker;

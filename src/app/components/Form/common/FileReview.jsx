import React from 'react';

import ReviewFiles from '../../LcForm/ReviewFiles';

const FileReview = props => {
  const { value } = props;

  return <ReviewFiles files={value} expanded={false} />;
};

export default FileReview;

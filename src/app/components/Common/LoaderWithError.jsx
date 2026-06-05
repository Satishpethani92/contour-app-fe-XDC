import React from 'react';

import Loader from './Loader';
import Notification from './notification/Notification';

const LoaderWithError = ({ isLoading, error, children }) => (
  <Loader isLoading={isLoading}>
    {error && (
      <Notification type="danger" className="no-print">
        {error.message || error}
      </Notification>
    )}
    {!error && children}
  </Loader>
);

export default LoaderWithError;

import Spinner from 'Components/Common/Spinner';
import { Container } from 'Layouts';
import React from 'react';

const LoadingSpinnerPage = () => {
  return (
    <Container className="is-full">
      <div className="dp-side-container is-primary no-print">
        <div className="dp-side is-full"></div>
      </div>
      <Spinner />
    </Container>
  );
};

export default LoadingSpinnerPage;

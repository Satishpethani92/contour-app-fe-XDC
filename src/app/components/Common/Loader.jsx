import React from 'react';

import { Container } from '../../layouts';

import Spinner from './Spinner';

const Loader = ({ isLoading, children }) =>
  isLoading ? (
    <Container className="is-full">
      <Spinner />
    </Container>
  ) : (
    children
  );

export default Loader;

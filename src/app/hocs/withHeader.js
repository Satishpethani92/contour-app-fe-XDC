import React from 'react';

import Header from '../../appv2/components/Custom/Header';
import { Col, Container, Row } from '../layouts';

const withHeader = BaseComponent => {
  return function PageWithHeader(props) {
    return (
      <Container className="is-full">
        <Col>
          <Container className="is-vertical is-default-background">
            <Header />
            <Row className="has-padding-horizontal is-full">
              <BaseComponent {...props} />
            </Row>
          </Container>
        </Col>
      </Container>
    );
  };
};

export default withHeader;

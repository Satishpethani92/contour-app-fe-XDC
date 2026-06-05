import React from 'react';
import { Route, Switch, useRouteMatch } from 'react-router-dom';
import styled from 'styled-components';

import NetworkDetailView from './NetworkDetailView';
import NetworkListView from './NetworkListView';

const Network = ({ isCompanySettings }) => {
  const { url } = useRouteMatch();
  return (
    <Wrapper>
      <Switch>
        <Route path={`${url}/:clientId`}>
          <NetworkDetailView isCompanySettings={isCompanySettings} />
        </Route>
        <Route path={url}>
          <NetworkListView isCompanySettings={isCompanySettings} />
        </Route>
      </Switch>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  font-size: 12px;
`;

export default Network;

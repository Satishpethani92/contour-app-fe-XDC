import React from 'react';
import styled from 'styled-components';

import Network from '../../components/Network';

const AccountNetwork = () => {
  return (
    <Wrapper>
      <Network isCompanySettings={false} />
    </Wrapper>
  );
};

const Wrapper = styled.div`
  font-size: 12px;
`;

export default AccountNetwork;

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styled, { css } from 'styled-components';

/**
 * A container that can be toggled to expand and collapse
 * @param header: i18n key of header
 * @param headerParams
 * @param children: body of accordion
 * @param isExpanded: optional, it is the initial state and overrides internal state when it is updated.
 * @param dataTestId
 */
const Accordion = ({
  header,
  subHeader,
  children,
  isExpanded = true,
  headerParams,
  'data-testid': dataTestId
}) => {
  const { t } = useTranslation();
  const [isInternalExpanded, setIsInternalExpanded] = useState(isExpanded);

  useEffect(() => {
    setIsInternalExpanded(isExpanded);
  }, [isExpanded]);

  return (
    <Container data-testid={dataTestId}>
      <HeaderContainer
        onClick={() => setIsInternalExpanded(prevIsExpanded => !prevIsExpanded)}
      >
        <Header>{t(header, headerParams)}</Header>
        <SubHeader>{t(subHeader)}</SubHeader>
      </HeaderContainer>
      <Body isExpanded={isInternalExpanded}>{children}</Body>
    </Container>
  );
};

const Container = styled.div`
  border-radius: 7px;
  margin-bottom: 16px;
  box-shadow: 0 0 5px 0 #d5d5d5;
  background: #ffffff;
  @media print {
    box-shadow: none;
    margin: 0;
  }
`;

const HeaderContainer = styled.div`
  padding: 12px 16px;
  border-radius: 7px;
  box-shadow: inset 0 -2px 0 0 #dddddd;
  cursor: pointer;
  user-select: none;
  :hover {
    color: #000000;
  }
  @media print {
    border-radius: 0;
    box-shadow: none;
    border-bottom: 2px solid #ebedf0;
  }
`;

const Header = styled.div`
  font-size: 16px;
  font-weight: 500;
  @media print {
    font-weight: 700;
    font-size: 18px;
    color: #545454;
  }
`;

const SubHeader = styled.div`
  font-size: 12px;
  font-weight: 400;
  @media print {
    font-weight: 600;
    font-size: 14px;
    color: #757575;
  }
`;

const Body = styled.div`
  padding-bottom: 16px;
  ${props =>
    !props.isExpanded &&
    css`
      display: none;
    `}
`;

export default Accordion;

import styled from 'styled-components';

import SearchInput from '../../../components/Common/SearchInput';

export const Wrapper = styled.div`
  margin: 0 16px 32px;
  padding: 24px;
  border-radius: 9px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
`;

export const StyledSearchInput = styled(SearchInput)`
  flex-basis: 400px;
  padding-left: 16px;
  border-radius: 8px;
  background-color: #f8f8f8;
`;

export const TitleWrapper = styled.div`
  padding: 24px 16px;
  font-weight: bold;
  position: relative;
`;

export const Title = styled.div`
  width: 172px;
  display: inline-block;
`;

export const EmptyRow = styled.div`
  color: #999999;
  text-align: center;
  padding: 16px;
  font-style: italic;
`;

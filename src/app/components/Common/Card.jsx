import styled from 'styled-components';

const Card = styled.div`
  border-radius: 8px;
  box-shadow: 0 0 10px 5px rgba(0, 0, 0, 0.05);
  background-color: #ffffff;
  margin-bottom: 16px;
  @media print {
    box-shadow: none;
    border-radius: 0;
  }
`;

export default Card;

import React from 'react';
import styled from 'styled-components';

const EssDocsDocumentList = props => {
  return (
    <ul>
      {Array.isArray(props.value) &&
        props.value.map((it, index) => (
          <StyledLi key={index}>
            <a
              href={`/api/v1/vendor/essdocs/download/${it.parcelId}/${it.documentId}`}
            >
              {it.name}
            </a>
          </StyledLi>
        ))}
    </ul>
  );
};

const StyledLi = styled.li`
  color: #2f8ceb;
  font-size: 14px;
  line-height: 1.43;
  margin: 20px 0 0 24px;
`;

export default EssDocsDocumentList;

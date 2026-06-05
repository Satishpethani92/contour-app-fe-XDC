import React from 'react';
import styled from 'styled-components';

import FieldHintPopup from '../../../../components/Common/FieldHintPopup';
import FieldChangeEntry from '../../../../components/LcForm/FieldChangeEntry';

const AmendmentReviewFieldHint = ({
  fieldName,
  diffHistoryList,
  toggleFieldHint
}) => {
  return Array.isArray(diffHistoryList) && diffHistoryList.length > 0 ? (
    <FieldHintPopup fieldName={fieldName} toggleFieldHint={toggleFieldHint}>
      {diffHistoryList.map(diffHistory => (
        <Record key={diffHistory.linearId}>
          <StyledMessage>
            {diffHistory.name}: {diffHistory.ownResponse}
          </StyledMessage>
          {diffHistory.diffObjList.map((diffObj, index) => (
            <FieldChangeEntry
              key={index}
              fieldName={fieldName}
              diffObj={diffObj}
            />
          ))}
        </Record>
      ))}
    </FieldHintPopup>
  ) : null;
};

const StyledMessage = styled.div`
  margin: 4px 0;
  line-height: 1.43;
  color: #858585;
  font-style: italic;
`;

const Record = styled.div`
  &:not(:last-child) {
    margin-bottom: 12px;
  }
`;

export default AmendmentReviewFieldHint;

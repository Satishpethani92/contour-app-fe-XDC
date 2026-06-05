import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';

import { GridColumn, GridRow } from '../../../../components/Grid';
import { nameParser } from '../../../../pipes';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';

const AmendmentResponses = ({ dcAmendment }) => {
  const { t } = useTranslation();
  const amendmentResponses = LocAmendUtils.listPartiesResponses(
    dcAmendment,
    true,
    true,
    false
  );

  return (
    <GridRow>
      <StyledGridColumn lg={12}>
        {amendmentResponses.map(([identity, response]) => (
          <p key={identity}>
            {nameParser.beautify(identity)}{' '}
            <LowercaseSpan>
              {t(LocAmendUtils.amendmentResponseListToI18nKeyMap(response))}
            </LowercaseSpan>
          </p>
        ))}
      </StyledGridColumn>
    </GridRow>
  );
};

const StyledGridColumn = styled(GridColumn)`
  padding-bottom: 0;
  font-size: 14px;
  line-height: 1.43;
`;

const LowercaseSpan = styled.span`
  text-transform: lowercase;
`;

export default AmendmentResponses;

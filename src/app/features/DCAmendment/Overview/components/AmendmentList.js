import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  FlagTd,
  StyledTable,
  StyledTd,
  StyledTHead,
  TableContainer
} from '../../../../components/Common/Table';
import LocAmendUtils from '../../../../utils/dcAmendment/LocAmendUtils';

import AmendmentListEntry from './AmendmentListEntry';
import OriginalDCEntry from './OriginalDCEntry';

const AmendmentList = ({
  locApp,
  originalLoc,
  dcAmendmentMap,
  onViewDCAmendmentDetail,
  onViewOriginalDCDetail
}) => {
  const { t } = useTranslation();
  const dcAmendmentList =
    LocAmendUtils.convertLocAmendMapToList(dcAmendmentMap).reverse();
  const length = dcAmendmentList.length;

  return (
    <TableContainer>
      <StyledTable>
        <StyledTHead>
          <tr>
            <FlagTd>&nbsp;</FlagTd>
            <StyledTd width={150}>
              {t(
                'features.DCAmendment.Overview.components.AmendmentList.label.version'
              )}
            </StyledTd>
            <StyledTd width={100} alignCenter>
              {t('common.label.status')}
            </StyledTd>
            <StyledTd>
              {t(
                'features.DCAmendment.Overview.components.AmendmentList.label.actionTaken'
              )}
            </StyledTd>
            <StyledTd width={200}>
              {t(
                'features.DCAmendment.Overview.components.AmendmentList.label.beneficiaryAction'
              )}
            </StyledTd>
          </tr>
        </StyledTHead>
        <tbody>
          {dcAmendmentList.map((dcAmendment, index) => (
            <AmendmentListEntry
              key={LocAmendUtils.getLinearId(dcAmendment)}
              index={length - index}
              dcAmendment={dcAmendment}
              onViewDCAmendmentDetail={onViewDCAmendmentDetail}
            />
          ))}
          <OriginalDCEntry
            locApp={locApp}
            originalLoc={originalLoc}
            onViewOriginalDCDetail={onViewOriginalDCDetail}
          />
        </tbody>
      </StyledTable>
    </TableContainer>
  );
};

export default AmendmentList;

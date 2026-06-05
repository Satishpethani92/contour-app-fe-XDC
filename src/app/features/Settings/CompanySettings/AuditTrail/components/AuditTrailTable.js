import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  EmptyRow,
  StyledTable,
  StyledTd,
  StyledTHead,
  TableContainer,
  TdWithLoading,
  TrWithLoading
} from '../../../../../components/Common/Table';
import { format } from '../../../../../wrappers/datefns';

import AuditTrailRow from './AuditTrailRow';

const AuditTrailTable = ({ isLoading, list, error, handleRefresh }) => {
  const { t } = useTranslation();
  return (
    <TableContainer>
      <StyledTable>
        <StyledTHead>
          <tr>
            <StyledTd width={50} />
            <StyledTd width={180}>
              {t(
                'features.UserManagement.AuditTrail.components.AuditTrailTable.label.dateTime',
                { timezone: format(new Date(), 'xxx') }
              )}
            </StyledTd>
            <StyledTd width={100}>
              {t(
                'features.UserManagement.AuditTrail.components.AuditTrailTable.label.ipAddress'
              )}
            </StyledTd>
            <StyledTd width={350}>{t('common.label.emailId')}</StyledTd>
            <StyledTd width={100}>{t('common.label.action')}</StyledTd>
            <StyledTd width={100}>{t('common.label.status')}</StyledTd>
            <StyledTd width={100} />
          </tr>
        </StyledTHead>
        <tbody>
          {error ? (
            <TrWithLoading isLoading={isLoading} onClick={() => handleRefresh}>
              <TdWithLoading colSpan={7} isLoading={isLoading}>
                <EmptyRow>{t('common.text.retrieveDataFail')}</EmptyRow>
              </TdWithLoading>
            </TrWithLoading>
          ) : list.length > 0 ? (
            list.map((row, index) => (
              <AuditTrailRow
                key={`audit-trail-${index}`}
                isLoading={isLoading}
                row={row}
              />
            ))
          ) : (
            <TrWithLoading isLoading={isLoading}>
              <TdWithLoading colSpan={7} isLoading={isLoading}>
                <EmptyRow italic>
                  {t('common.text.noTypeFound', {
                    type: t('common.label.records')
                  })}
                </EmptyRow>
              </TdWithLoading>
            </TrWithLoading>
          )}
        </tbody>
      </StyledTable>
    </TableContainer>
  );
};

export default AuditTrailTable;

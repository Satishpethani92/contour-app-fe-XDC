import { nameParser } from 'Pipes';
import React from 'react';
import DatePicker from 'react-datepicker';
import { useTranslation } from 'react-i18next';
import { userService } from 'Services';
import Currency from 'src/app/components/Common/Currency';
import styled from 'styled-components';
import { format } from 'Wrappers/datefns';

import CustomDatePicker from '../../../../../../appv2/components/Custom/CustomDatePicker';
import { GridColumn } from '../../../../../components/Grid';
import { USER_ROLE } from '../../../../../../appv2/constant/User';
import {
  localTimestampToLocalDateTime,
  timestampToDateStringWithTimezone
} from '../../../../../wrappers/datefns';

import AmountDrawn from './AmountDrawn';
import { FieldData, FieldTitle, StyledGridRow } from './Elements';

const getPreviousPartyCompleteness = (
  noticesOfCompleteness,
  involvedParties,
  dpChain,
  t
) => {
  if (!noticesOfCompleteness || !dpChain) {
    return '';
  }

  const currentPartyIndex = dpChain.findIndex(
    party => party === userService.identity
  );
  const previousParty =
    currentPartyIndex > 0
      ? involvedParties.find(
          party => party.name === dpChain[currentPartyIndex - 1]
        )
      : null;

  let completeness = '';
  if (previousParty) {
    if (previousParty.role === USER_ROLE.beneficiary) {
      completeness = noticesOfCompleteness.beneficiary;
    } else if (previousParty.role === USER_ROLE.presentingBank) {
      completeness = noticesOfCompleteness.presentedThrough;
    } else if (previousParty.role === USER_ROLE.nominatedBank) {
      completeness = noticesOfCompleteness.nominatedBank;
    } else if (previousParty.role === USER_ROLE.confirmingBank) {
      completeness = noticesOfCompleteness.confirmingBank;
    }
  }

  if (completeness === 'COMPLETE') {
    return t(
      'features.DP.components.Overview.components.Summary.text.presentationCompleted',
      { name: nameParser.beautify(previousParty.name) }
    );
  } else if (completeness === 'BY_MAIL') {
    return t(
      'features.DP.components.Overview.components.Summary.text.noticeCompletenessByMail',
      { name: nameParser.beautify(previousParty.name) }
    );
  }

  return '';
};

const Summary = ({
  presentationDate,
  timezoneId,
  maturityDate,
  isMaturityDateDisabled,
  isDrawingAmountDisabled,
  isInvoiceV2,
  onDateChange,
  onDrawnAmountChange,
  amountDrawn,
  noticesOfCompleteness,
  userRole,
  form,
  involvedParties,
  dpChain,
  dpCurrency
}) => {
  const { t } = useTranslation();
  return (
    <div>
      <StyledGridRow>
        <GridColumn lg={4}>
          <FieldTitle>
            {t(
              'features.DP.components.Overview.components.Summary.label.presentationDate'
            )}
          </FieldTitle>
          <FieldData
            isPlaceholder={!presentationDate}
            data-testid={'Summary_presentationDate'}
          >
            {presentationDate
              ? timestampToDateStringWithTimezone(
                  presentationDate,
                  timezoneId,
                  'yy/MM/dd'
                )
              : t('common.label.toBeGenerated')}
          </FieldData>
        </GridColumn>
        <GridColumn lg={4}>
          <FieldTitle>
            {t(
              'features.DP.components.Overview.components.Summary.label.paymentDueDate'
            )}
          </FieldTitle>
          {!maturityDate && isMaturityDateDisabled ? (
            <FieldData isPlaceholder data-testid={'Summary_maturityDate'}>
              {t(
                'features.DP.components.Overview.components.Summary.label.toBeInput'
              )}
            </FieldData>
          ) : isMaturityDateDisabled ? (
            <FieldData data-testid={'Summary_maturityDate'}>
              {format(localTimestampToLocalDateTime(maturityDate), 'yy/MM/dd')}
            </FieldData>
          ) : (
            <StyledDataPickerContainer>
              <DatePicker
                name="maturityDate"
                disabled={isMaturityDateDisabled}
                selected={localTimestampToLocalDateTime(maturityDate)}
                customInput={<CustomDatePicker />}
                onChange={onDateChange}
                minDate={new Date()}
                dateFormat="yy/MM/dd"
              />
            </StyledDataPickerContainer>
          )}
        </GridColumn>
        <GridColumn lg={3}>
          <FieldTitle>
            {t(
              'features.DP.components.Overview.components.Summary.label.drawingAmount'
            )}
          </FieldTitle>

          {!isInvoiceV2 ? (
            <AmountDrawn
              value={amountDrawn}
              disabledCurrency={true}
              disableAmount={isDrawingAmountDisabled}
              shouldShowPlaceholder={
                userRole === USER_ROLE.beneficiary && form === ''
              }
            />
          ) : (
            <Currency
              disabled={{
                currency: true,
                amount: isDrawingAmountDisabled
              }}
              onChange={onDrawnAmountChange}
              value={amountDrawn}
              currency={dpCurrency}
            />
          )}
        </GridColumn>
      </StyledGridRow>
      <StyledGridRow>
        <GridColumn lg={12}>
          <FieldTitle>
            {t(
              'features.DP.components.Overview.components.Summary.label.noticeOfCompleteness'
            )}
          </FieldTitle>
          <FieldData data-testid={'Summary_noticeOfCompleteness'}>
            {getPreviousPartyCompleteness(
              noticesOfCompleteness,
              involvedParties,
              dpChain,
              t
            ) || '-'}
          </FieldData>
        </GridColumn>
      </StyledGridRow>
    </div>
  );
};

Summary.defaultProps = {
  isMaturityDateDisabled: true,
  isDrawingAmountDisabled: true
};

const StyledDataPickerContainer = styled.div`
  position: relative;

  .react-datepicker-popper {
    width: 100%;
  }
`;

export default Summary;

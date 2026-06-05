import React from 'react';
import { DP_STATUS } from 'src/app/constant/DP';
import { useTranslation } from 'react-i18next';
import { NumericFormat } from 'react-number-format';
import StatusBadge from 'Voltron/ui/components/common/StatusBadge';
import moment from 'moment';
import {
  hasPendingLocOrLocAppAsyncState,
  hasFailedLocOrLocAppAsyncState,
  hasPendingAmendAsyncState,
  hasPendingDPAsyncState
} from 'src/appv2/utils/api/asyncWorkflow';
import { fetchCurrency } from '../../../../app/utils/common';
import {
  translateDpMainStatus,
  translateDpStatusForMultipleRecordsToI18nKey,
  translateDpSubStatus,
  translateLcMainStatus,
  translateLcSubStatus,
  translateLocAmendMainStatus,
  translateLocAmendOverallStatus,
  translateLocAmendStatusForMultipleRecords,
  translateLocAmendSubStatus
} from '../format';

import {
  StyledContourRef,
  StyledNoStatusText,
  StyledSubStatusText,
  StyledSubHeaderText,
  StyledActionDot,
  StyledAmount,
  StyledDisabledText
} from './Styled';
import { Optional } from 'src/appv2/utils/optional';
import { AmendStatus, DcListRow } from '../utils/dcToRow';
import { LcStatus } from '../utils/getLcStatus';
import { CountStatus } from '../utils/countStatus';
import { DpStatus } from 'src/appv2/features/DcList/DpStatus';

const UserActionStatus = () => {
  const { t } = useTranslation();
  return (
    <>
      <StyledActionDot /> {t('common.text.pleaseReview')}
    </>
  );
};

const PendingSendStatus = () => {
  const { t } = useTranslation();
  return (
    <StyledDisabledText>
      {t('common.text.status.pendingSend')}
    </StyledDisabledText>
  );
};

const FailedSendStatus = () => {
  const { t } = useTranslation();
  return <span>{t('common.text.status.failedSend')}</span>;
};

export const GetReferenceNumberFormatted = (row: DcListRow) => {
  return (
    <>
      {row.lcSummary?.lcRef}
      <StyledContourRef>{row.uuid?.split('-')[0]}</StyledContourRef>
    </>
  );
};

export const GetAmountFormatted = (row: DcListRow) => {
  return (
    <StyledAmount>
      <div>
        <NumericFormat
          value={row.lcSummary?.amount}
          displayType={'text'}
          thousandSeparator={true}
        />
      </div>
    </StyledAmount>
  );
};
export const GetAmountHeaderFormatted = () => {
  const { t } = useTranslation();
  return (
    <StyledAmount>
      <div>{t('common.label.amount')}</div>
    </StyledAmount>
  );
};

export const GetCurrencyFormatted = (row: DcListRow) => {
  return <span>{fetchCurrency(row.lcSummary?.amount)}</span>;
};

export const GetBeneficiaryName = (row: DcListRow) => {
  return row.lcSummary?.beneficiary;
};

export const GetApplicantName = (row: DcListRow) => {
  return row.lcSummary?.applicant;
};

export const GetExpiryDateHeaderFormatted = () => {
  const { t } = useTranslation();
  return (
    <span>
      {t('common.label.expiryDateHeader')}{' '}
      <StyledSubHeaderText>{t('common.label.DateFormat')}</StyledSubHeaderText>
    </span>
  );
};

export const GetDCStatusFormatted = (
  row: DcListRow,
  isForDCOverview?: boolean
) => {
  const { t } = useTranslation();
  const lcStatus = (isForDCOverview ? row : row.lcStatus) as LcStatus;
  const { asyncWorkflowStatus } = row;

  if (hasFailedLocOrLocAppAsyncState(asyncWorkflowStatus)) {
    return <FailedSendStatus />;
  }

  if (hasPendingLocOrLocAppAsyncState(asyncWorkflowStatus)) {
    return <PendingSendStatus />;
  }

  return (
    <>
      {t(translateLcMainStatus(lcStatus.mainStatus))}
      <StyledSubStatusText active={lcStatus.hasAction}>
        {lcStatus.hasAction ? (
          <UserActionStatus />
        ) : (
          t(
            translateLcSubStatus(
              lcStatus.hasPartyAction,
              lcStatus.subStatus,
              lcStatus.draftStatus
            ) as string
          )
        )}
      </StyledSubStatusText>
    </>
  );
};

export const GetExpiryDateFormatted = (row: DcListRow) => {
  return row.lcSummary?.expiryDate;
};

export const GetAmendmentStatusFormatted = (row: DcListRow) => {
  const { t } = useTranslation();
  const isPendingSend = hasPendingAmendAsyncState(row.asyncWorkflowStatus);
  const locAmendStatus = row.locAmendStatus as AmendStatus;
  if ((locAmendStatus?.numberOfRecords ?? 0) > 0) {
    const { active, failed } = locAmendStatus?.statusCount as CountStatus;
    return failed > 0 && active === 0 ? (
      <FailedSendStatus />
    ) : isPendingSend ? (
      <PendingSendStatus />
    ) : (
      <>
        <div>
          {active === 1 ? (
            <span>
              {t(
                locAmendStatus.status
                  ? translateLocAmendMainStatus(locAmendStatus.status)
                  : translateLocAmendOverallStatus(
                      locAmendStatus?.completedStatus as string
                    )
              )}
            </span>
          ) : (
            <span>
              {t(
                translateLocAmendStatusForMultipleRecords(
                  locAmendStatus.statusForMultipleRecords as string
                )
              )}{' '}
              {Optional.of(active)
                .filter(it => it > 1)
                .map(it => `(${it})`)
                .orElseNull()}
            </span>
          )}
        </div>
        <StyledSubStatusText active={locAmendStatus.hasAction}>
          {locAmendStatus?.hasAction ? (
            <UserActionStatus />
          ) : (
            t(
              translateLocAmendSubStatus(
                locAmendStatus.hasPartyAction,
                locAmendStatus.status,
                locAmendStatus.draftStatus
              ) as string
            )
          )}
        </StyledSubStatusText>
      </>
    );
  } else {
    return !row.lcSupported ? (
      <StatusBadge
        text={t(
          translateDpMainStatus({ status: DP_STATUS.NO_LONGER_SUPPORTED })
        )}
      />
    ) : (
      <StyledNoStatusText />
    );
  }
};

/*
Todo: Refactor and transfer to appv2/ 
*/
export const GetPresentationStatusFormatted = (row: DcListRow) => {
  const { t } = useTranslation();
  const { readyToPresent, asyncWorkflowStatus, statusNotAvailable } = row;
  const isPendingSend = hasPendingDPAsyncState(asyncWorkflowStatus);
  if (isPendingSend) return <PendingSendStatus />;
  const dpStatus = row.dpStatus as DpStatus;
  if (statusNotAvailable)
    return <StatusBadge text={t(translateDpMainStatus(dpStatus))} />;
  if (dpStatus) {
    const { active } = dpStatus.statusCount as CountStatus;
    return (
      <>
        <div>
          {active === 1 || dpStatus.numberOfRecords === 1 ? (
            <span>{t(translateDpMainStatus(dpStatus))}</span>
          ) : (
            <span>
              {t(
                translateDpStatusForMultipleRecordsToI18nKey(
                  dpStatus.statusForMultipleRecords as string
                )
              )}{' '}
              {Optional.of(active)
                .filter(it => it > 1)
                .map(it => `(${it})`)
                .orElseNull()}
            </span>
          )}
        </div>
        <StyledSubStatusText active={dpStatus.hasAction}>
          {dpStatus.hasAction ? (
            <UserActionStatus />
          ) : (
            t(translateDpSubStatus(dpStatus))
          )}
        </StyledSubStatusText>
      </>
    );
  } else if (!row.lcSupported) {
    return (
      <StatusBadge
        text={t(
          translateDpMainStatus({ status: DP_STATUS.NO_LONGER_SUPPORTED })
        )}
      />
    );
  } else if (readyToPresent) {
    return (
      <StatusBadge
        text={t(translateDpMainStatus({ status: DP_STATUS.READY_TO_PRESENT }))}
      />
    );
  } else {
    return <StyledNoStatusText />;
  }
};

export const getVersionName = (row: DcListRow) => {
  return row?.isOriginalDC
    ? 'features.DCOverview.DCAmendmentsTable.text.originalDC'
    : 'features.DCOverview.DCAmendmentsTable.text.amendment';
};

export const getLastUpdated = (row: DcListRow) => {
  return moment(row?.lastUpdatedTime).format('lll');
};

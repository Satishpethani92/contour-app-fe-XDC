import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Text } from '@contour/ui-templates/components';
import {
  DraftFill,
  OverviewFill,
  PresentationFill
} from '@contour/ui-templates/icons';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import Currency from 'src/appv2/components/Currency';
import NoValue from 'src/appv2/components/NoValue';
import {
  isCancelledSelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { OverviewTableUI } from '../../redux';
import { useAppI18nContext } from './i18n';
import {
  StyledOverviewTableActionText,
  StyledOverviewTableCellName
} from './StyledOverview';
import { OverviewTableList } from './OverviewTable';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';

type OverviewTableCellProps = {
  data: OverviewTableList;
  isPresentation?: boolean;
};

type OverviewTableCellSubProps = {
  data: OverviewTableUI;
};

type OverviewTableCellNameProps = OverviewTableCellProps & {
  onClick: (data: OverviewTableList) => void;
};

export const OverviewTableCellName = ({
  data,
  onClick
}: OverviewTableCellNameProps) => {
  let icon;
  if (data.drafting) {
    icon = <DraftFill color="light-4" />;
    // Use amountDrawn to differentiate presentation.
  } else if (data.amountDrawn) {
    icon = <PresentationFill color="infoBlue" />;
  } else {
    icon = <OverviewFill color="status-warning" />;
  }

  return (
    <Box direction="row">
      {icon}
      <Box margin={{ left: 'xsmall' }}>
        <StyledOverviewTableCellName
          onClick={() => onClick(data)}
          weight="normal"
        >
          <Text color="infoBlue">{data.name}</Text>
        </StyledOverviewTableCellName>
        {data.subname && (
          <Text size="small" color="dark-3">
            {data.subname}
          </Text>
        )}
      </Box>
    </Box>
  );
};

export const OverviewTableCellSubStatus = ({
  data
}: OverviewTableCellSubProps) => {
  const t = useAppI18nContext();
  return !data.request?.pending ? (
    <Box flex={false}>
      {data.hasAction ? (
        <StyledOverviewTableActionText>
          {t('pleaseReview')}
        </StyledOverviewTableActionText>
      ) : data.substatus ? (
        <Text size="small" color="dark-3">
          {t(data.substatus)}
        </Text>
      ) : null}
    </Box>
  ) : null;
};

export const OverviewTableCellStatus = ({
  data,
  isPresentation
}: OverviewTableCellProps) => {
  const isCancelled = useSelector(isCancelledSelector);
  const t = useAppI18nContext();
  const lcVersion = useSelector(versionSelector);

  const hideCancelledForPresentations =
    isVersionCompatible(Feature.DPStatusActiveAfterLcCancelled, lcVersion) &&
    isPresentation;
  if (data.terminated) {
    return <Text>{t('terminated')}</Text>;
  } else if (isCancelled && !hideCancelledForPresentations) {
    return <Text>{t('cancelled')}</Text>;
  } else if (data.request?.failed) {
    return <Text>{t('failedSend')}</Text>;
  } else if (data.request?.pending) {
    return <Text>{t('pendingSend')}</Text>;
  } else {
    return (
      <>
        {t('status', { context: data.status })}
        <OverviewTableCellSubStatus data={data} />
      </>
    );
  }
};

export const OverviewTableCellDate = ({
  data: { lastUpdatedTime }
}: OverviewTableCellProps) =>
  lastUpdatedTime ? (
    <Text>
      {formatDateTime(lastUpdatedTime, DateTimeFormat.LongDateShortTimeWithGMT)}
    </Text>
  ) : (
    <NoValue />
  );

export const OverviewTableCellAmount = ({ data }: OverviewTableCellProps) => (
  <Currency value={data.amountDrawn} />
);

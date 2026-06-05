import React from 'react';
import { useSelector } from 'react-redux';
import { OneTable } from '@contour/ui-templates';
import { Box, Text } from '@contour/ui-templates/components';
import Panel from 'src/appv2/components/Panel';
import { formatDateTime, DateTimeFormat } from 'src/appv2/utils/moment';
import { NodeIdentityActivityHistory } from 'src/types';
import { nodeIdentityEventsSelector } from '../redux';
import { useAppI18nContext } from '../i18n';

export default () => {
  const t = useAppI18nContext();
  const events = useSelector(nodeIdentityEventsSelector);

  return (
    <Panel
      containerProps={{ pad: 'large' }}
      title={t('subscriptionHistory')}
      description={t('subscriptionHistory:help')}
    >
      <OneTable
        columns={[
          {
            label: t('date'),
            format: ({ date }: NodeIdentityActivityHistory) =>
              formatDateTime(date, DateTimeFormat.LongDateShortTime)
          },
          {
            label: t('eventType'),
            format: ({ type }: NodeIdentityActivityHistory) =>
              t('eventType', { context: type })
          }
        ]}
        data={events}
      />
      {!events.length && (
        <Box border="horizontal" pad={{ vertical: 'small' }}>
          <Text textAlign="center">{t('noSubscriptions')}</Text>
        </Box>
      )}
    </Panel>
  );
};

import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  OneFiltersPagination,
  OneLoader,
  OneTable
} from '@contour/ui-templates';
import { Box, Text } from '@contour/ui-templates/components';
import MainTwoColumnLayout from 'src/appv2/layouts/MainTwoColumnLayout';
import AnchorLink from 'src/appv2/components/AnchorLink';
import StatusIndicator from 'src/appv2/components/StatusIndicator';
import Panel from 'src/appv2/components/Panel';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../i18n';
import {
  fetchNodeIdentities,
  nodeIdentitiesUISelector,
  nodeIdentitiesMetaSelector,
  NodeIdentitiesInfoUI
} from '../redux';
import { getNodeDetailsRoute } from '../utils';

export default () => {
  const [dispatch, pending] = useAppDispatch();
  const mt = useAppI18nContext();
  const pagination = useSelector(nodeIdentitiesMetaSelector);
  const nodeIdentities = useSelector(nodeIdentitiesUISelector);
  useEffect(() => {
    dispatch(fetchNodeIdentities.page());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MainTwoColumnLayout title={mt('identities')}>
      {{
        left: (
          <Panel>
            <Box align="end" justify="end" border="bottom" pad="small">
              <OneFiltersPagination
                page={pagination.number}
                step={pagination.size}
                numberItems={pagination.totalElements}
                pageLabel={(start, end, total) =>
                  mt('pagination', {
                    start,
                    end: end || nodeIdentities.length,
                    total
                  })
                }
                onChange={page => dispatch(fetchNodeIdentities.page({ page }))}
              />
            </Box>
            <OneTable
              columns={[
                {
                  label: mt('identityName'),
                  cellProps: { size: '50%' },
                  format: (info: NodeIdentitiesInfoUI) => (
                    <AnchorLink
                      label={info.displayName}
                      to={getNodeDetailsRoute(info)}
                      underline
                    />
                  )
                },
                {
                  label: mt('companyName'),
                  cellProps: { size: '50%' },
                  key: 'legalName'
                },
                {
                  label: mt('status'),
                  format: ({ status }: NodeIdentitiesInfoUI) => (
                    <StatusIndicator type="active" state={status} />
                  )
                }
              ]}
              data={nodeIdentities}
            />
            <OneLoader full loading={pending}>
              {nodeIdentities.length === 0 && (
                <Box pad="small">
                  <Text color="dark-3" textAlign="center" size="small">
                    {mt('noIdentities')}
                  </Text>
                </Box>
              )}
            </OneLoader>
          </Panel>
        )
      }}
    </MainTwoColumnLayout>
  );
};

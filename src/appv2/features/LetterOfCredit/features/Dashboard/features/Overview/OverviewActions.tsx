import React from 'react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { generatePath, useHistory } from 'react-router-dom';
import { Text, Button, Box } from '@contour/ui-templates/components';
import useQuery from 'src/appv2/hooks/useQuery';
import TextWithLinks from 'src/appv2/components/TextWithLinks';
import Panel from 'src/appv2/components/Panel';
import {
  useLocActionable,
  useLocId,
  useLocSupport
} from 'src/appv2/features/LetterOfCredit/hooks';
import { routes as DPRoutes } from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/routes';
import { routes as dcRoutes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes';
import {
  hasPendingLocWorkflowSelector,
  latestUISelector
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { useBNOCacheAlert } from 'src/appv2/modules/app';
import { useAppI18nContext } from './i18n';
import { OverviewTableCellSubStatus } from './OverviewTableCell';
import { isLocApplicationOfApplySelector } from 'src/appv2/features/LetterOfCredit/redux';

const OverviewActions = () => {
  const latestUI = useSelector(latestUISelector);
  const isLocAppOfApply = useSelector(isLocApplicationOfApplySelector);
  const hasPendingLocWorkflow = useSelector(hasPendingLocWorkflowSelector);
  const t = useAppI18nContext();
  const history = useHistory();
  const [typeQuery] = useQuery('type');
  const locId = useLocId();
  const lcSupported = useLocSupport();
  const [bnoIsUnreachable, bnoAlert] = useBNOCacheAlert();

  const {
    presentable,
    presentDrafting,
    amendable,
    amendDrafting,
    requestDrafting
  } = useLocActionable();

  const viewLink = useMemo(
    () =>
      latestUI?.id
        ? {
            pathname: generatePath(dcRoutes.DocumentCreditLatest, {
              id: locId,
              linearId: latestUI?.id
            }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [latestUI?.id, locId, typeQuery]
  );

  const presentLink = useMemo(
    () =>
      presentable
        ? {
            pathname: generatePath(DPRoutes.Create, { id: locId }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [locId, presentable, typeQuery]
  );

  const amendLink = useMemo(
    () =>
      amendable && latestUI?.id
        ? {
            pathname: generatePath(dcRoutes.DocumentCreditAmend, {
              id: locId,
              linearId: latestUI?.id
            }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [amendable, latestUI?.id, locId, typeQuery]
  );

  const message = useMemo(() => {
    if (presentLink || amendLink) {
      if (amendDrafting && presentDrafting) {
        return 'latest.oneDraftMessage';
      }
      if (amendDrafting) {
        return 'latest.oneDraftMessage.amendment';
      }
      if (presentDrafting) {
        return 'latest.oneDraftMessage.presentation';
      }
      if (requestDrafting) {
        return 'latest.pendingConfirmationRequest';
      }
    }
    return undefined;
  }, [presentLink, amendLink, amendDrafting, presentDrafting, requestDrafting]);

  const notAllowedCreate = !lcSupported || hasPendingLocWorkflow;
  const presentDisabled =
    notAllowedCreate || presentDrafting || requestDrafting;
  const amendDisabled = notAllowedCreate || amendDrafting;

  const viewLatestLinkContextForApply = !!(
    !presentLink &&
    !amendLink &&
    isLocAppOfApply
  );
  return latestUI ? (
    <Panel
      message={bnoAlert || (message && t(message))}
      containerProps={{ pad: { horizontal: 'small', top: 'small' } }}
    >
      {{
        left: (
          <Box flex basis="50%" margin={{ bottom: 'small' }}>
            <Box direction="row" gap="xsmall" align="baseline">
              {!viewLatestLinkContextForApply && (
                <TextWithLinks
                  as="div"
                  i18nKey="latest.dcVersion"
                  context={
                    presentLink
                      ? 'beneficiary'
                      : amendLink
                      ? 'applicant'
                      : 'bank'
                  }
                  link1={!isLocAppOfApply ? viewLink : undefined}
                />
              )}

              <OverviewTableCellSubStatus data={latestUI} />
            </Box>
            <Text
              color="dark-3"
              as="div"
              size="small"
              margin={{ top: 'xxsmall' }}
            >
              {t(
                latestUI.isContourApply
                  ? latestUI.index > 0
                    ? 'latest.dcAmendmentIssuedOff'
                    : 'latest.dcIssuedOff'
                  : latestUI.index === 0
                  ? 'latest.dcIssuedOn'
                  : latestUI.lastUpdatedTime
                  ? 'latest.dcAcceptedOn'
                  : 'latest.dcAccepted',
                {
                  version: t('latest.dcVersion', {
                    count: latestUI.index
                  }),
                  datetime: formatDateTime(
                    latestUI.lastUpdatedTime,
                    DateTimeFormat.LongDateShortTimeWithGMT,
                    latestUI.lastUpdatedTimezone ?? undefined
                  ),
                  productName: process.env.PRODUCT_NAME
                }
              )}
            </Text>
          </Box>
        ),
        right: (
          <Box direction="row" gap="small" margin={{ bottom: 'small' }}>
            {amendLink && (
              <Button
                label={t('createAmendment')}
                disabled={bnoIsUnreachable || amendDisabled}
                onClick={() => {
                  history.push(amendLink);
                }}
              />
            )}
            {presentLink && (
              <Button
                primary
                label={t('createPresentation')}
                disabled={bnoIsUnreachable || presentDisabled}
                onClick={() => {
                  history.push(presentLink);
                }}
              />
            )}
          </Box>
        )
      }}
    </Panel>
  ) : null;
};

export default OverviewActions;

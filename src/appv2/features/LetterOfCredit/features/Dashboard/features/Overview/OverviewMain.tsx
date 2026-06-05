import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { OneHeading } from '@contour/ui-templates/one';
import MainDashboardLayout from 'src/appv2/layouts/MainDashboardLayout';
import {
  insertFirstLevelBreadcrumb,
  dashboardBreadcrumsSelector,
  overviewUISelector
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { Product } from 'src/types';
import { useLocSupport } from 'src/appv2/features/LetterOfCredit/hooks';
import { useAppI18nContext } from './i18n';
import OverviewActions from './OverviewActions';
import OverviewPresentations from './OverviewPresentations';
import OverviewAmendments from './OverviewAmendments';
import OverviewMainModalDetails from './OverviewModalDetails';
import ExportToPdf from './components/ExportToPdf';
import { useAppDispatch } from 'src/store';
import { useNavigationalBreadcrumbs } from 'src/appv2/features/LetterOfCredit/features/Dashboard/hooks';

export const DCTYPE_TRANSLATION_MAP = {
  [Product.DC_IMPORT]: 'importDC',
  [Product.DC_EXPORT]: 'exportDC'
} as { [product: string]: string };

const OverviewMain = () => {
  const [dispatch] = useAppDispatch();

  const { reference } = useSelector(overviewUISelector) || {};
  const breadcrumbs = useNavigationalBreadcrumbs(
    useSelector(dashboardBreadcrumsSelector)
  );
  const lcSupported = useLocSupport();
  const mt = useAppI18nContext();

  useEffect(() => {
    if (!!reference) {
      dispatch(insertFirstLevelBreadcrumb({ label: reference }));
    }
  }, [reference, dispatch]);

  const message = !lcSupported
    ? mt('latest.versionNotSupportedMessage', {
        productName: process.env.PRODUCT_NAME
      })
    : undefined;

  return (
    <MainDashboardLayout
      title={{
        left: mt('overview'),
        right: <ExportToPdf />
      }}
      crumbs={breadcrumbs}
      message={message}
    >
      {{
        modalHeader: (
          <OneHeading level={2} margin={{ horizontal: 'small' }}>
            {mt('dcDetails')}
          </OneHeading>
        ),
        modalBody: <OverviewMainModalDetails />,
        content: (
          <>
            <OverviewActions />
            <OverviewPresentations />
            <OverviewAmendments />
          </>
        )
      }}
    </MainDashboardLayout>
  );
};

export default OverviewMain;

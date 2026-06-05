import { userService } from 'Services';

import { PRODUCT } from '../../constant/Product';
import { USER_TYPE, USER_TYPE_ROLE_MAP } from '../../constant/User';
import FeatureToggle from '../../featureToggle';
import { Tab } from './Tab';

export interface GetProductsProps {
  isDCEnabled: boolean;
  canAccessImportDC: boolean;
  canAccessExportDC: boolean;
  canAccessDC: boolean;
}

export const GetProducts = (props: GetProductsProps) => {
  return () => {
    const tabs: Tab[] = [];

    if (props.isDCEnabled) {
      if (userService.isBank()) {
        if (props.canAccessImportDC) {
          tabs.push({
            id: PRODUCT.DC_IMPORT,
            roles: USER_TYPE_ROLE_MAP[USER_TYPE.issuer],
            label: 'common.label.importDC',
            icon: '/assets/svgs/import-dc-default.svg',
            userType: USER_TYPE.issuer,
            path: `/ui/request/lclist?type=${PRODUCT.DC_IMPORT}`
          });
        }
        if (props.canAccessExportDC) {
          tabs.push({
            id: PRODUCT.DC_EXPORT,
            roles: USER_TYPE_ROLE_MAP[USER_TYPE.adviser],
            label: 'common.label.exportDC',
            icon: '/assets/svgs/export-dc-default.svg',
            userType: USER_TYPE.adviser,
            path: `/ui/request/lclist?type=${PRODUCT.DC_EXPORT}`
          });
        }
      } else {
        if (props.canAccessImportDC) {
          tabs.push({
            id: PRODUCT.DC_IMPORT,
            roles: USER_TYPE_ROLE_MAP[USER_TYPE.applicant],
            label: 'common.label.importDC',
            icon: '/assets/svgs/import-dc-default.svg',
            userType: USER_TYPE.applicant,
            path: `/ui/request/lclist?type=${PRODUCT.DC_IMPORT}`
          });
        }
        if (props.canAccessExportDC) {
          tabs.push({
            id: PRODUCT.DC_EXPORT,
            roles: USER_TYPE_ROLE_MAP[USER_TYPE.beneficiary],
            label: 'common.label.exportDC',
            icon: '/assets/svgs/export-dc-default.svg',
            userType: USER_TYPE.beneficiary,
            path: `/ui/request/lclist?type=${PRODUCT.DC_EXPORT}`
          });
        }
      }
    }

    if (props.isDCEnabled && props.canAccessDC && FeatureToggle.BOLERO) {
      tabs.push({
        id: PRODUCT.BOLERO,
        roles: [],
        label: 'common.label.boleroEBL',
        icon: '/assets/svgs/eBL-tab.svg',
        userType: '',
        path: '/ui/bolero'
      });
    }

    return tabs;
  };
};

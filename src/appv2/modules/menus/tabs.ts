import { PRODUCT } from 'src/appv2/constant/Product';

export const MAIN_TAB = {
  DC_IMPORT: {
    name: 'importDC',
    label: 'common.label.importDC',
    icon: '/assets/svgs/import-dc-default.svg',
    path: `/ui/request/lclist?type=${PRODUCT.DC_IMPORT}`
  },
  DC_EXPORT: {
    name: 'exportDC',
    label: 'common.label.exportDC',
    icon: '/assets/svgs/export-dc-default.svg',
    path: `/ui/request/lclist?type=${PRODUCT.DC_EXPORT}`
  },
  BOLERO: {
    name: 'bolero',
    label: 'common.label.boleroEBL',
    icon: '/assets/svgs/eBL-tab.svg',
    path: '/ui/bolero'
  }
};

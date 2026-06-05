import { PRODUCT } from 'src/appv2/constant/Product';

const mapProductKeyToI18nKey = productKey => {
  switch (productKey) {
    case PRODUCT.DC_IMPORT:
      return 'common.label.importDC';
    case PRODUCT.DC_EXPORT:
      return 'common.label.exportDC';
    case PRODUCT.BOLERO:
      return 'common.label.bolero';
    case PRODUCT.ESSDOCS:
      return 'common.label.essDOCS';
    case PRODUCT.GUARANTEE:
      return 'common.label.guarantee';
    default:
      return 'NOT HANDLED YET';
  }
};

const UserRoleUtils = {
  mapProductKeyToI18nKey
};

export default UserRoleUtils;

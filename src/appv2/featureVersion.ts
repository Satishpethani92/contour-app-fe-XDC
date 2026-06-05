// @deprecated
// use src/appv2/utils/version
import {
  Feature,
  FeatureType,
  featureInformation
} from 'src/appv2/utils/version';

export const FeatureVersionType: { [key: string]: FeatureType } = {
  MIX_PAYMENTS: Feature.MixPayments,
  INVOICE_ATTACHMENT_NAME: Feature.InvoiceAttachmentName,
  OTHER_APPLICABLERULE: Feature.OtherApplicableRule,
  TRANSFER_FORM: Feature.TransferForm,
  INVOICE_V2: Feature.InvoiceV2 // To support mode of transfer, optional invoice & Drawing Amount
};

const FeatureVersion = Object.keys(FeatureVersionType).reduce(
  (versions: { [key: string]: string }, feature) => {
    const { version } = featureInformation(FeatureVersionType[feature]);
    versions[feature] = version;
    return versions;
  },
  {}
);

export default FeatureVersion;

import compareVersions from 'compare-versions';

import FeatureVersion from '../../../appv2/featureVersion';
import { sortVersions } from '../Common/BackwardCompatible';

import { TYPE_CREDIT } from './sections/AvailableBySection/constants';

export const guessAvailableBy = (
  typeCredit,
  availableBy,
  deferredPaymentDetails,
  draftsAt,
  drawee,
  draweeAddress
) => {
  if (!typeCredit) {
    return null;
  } else if (availableBy) {
    return availableBy;
  } else if (
    typeCredit == TYPE_CREDIT.NEGOTIABLE_CREDIT &&
    !deferredPaymentDetails &&
    !draftsAt &&
    !drawee &&
    !draweeAddress
  ) {
    return TYPE_CREDIT.DEFERRED_PAYMENT;
  } else if (
    typeCredit == TYPE_CREDIT.NEGOTIABLE_CREDIT &&
    deferredPaymentDetails
  ) {
    return TYPE_CREDIT.DEFERRED_PAYMENT;
  } else if (
    typeCredit == TYPE_CREDIT.NEGOTIABLE_CREDIT &&
    (draftsAt || drawee || draweeAddress)
  ) {
    return TYPE_CREDIT.ACCEPTANCE;
  } else if (typeCredit == TYPE_CREDIT.ACCEPTANCE) {
    return TYPE_CREDIT.ACCEPTANCE;
  } else if (typeCredit == TYPE_CREDIT.DEFERRED_PAYMENT) {
    return TYPE_CREDIT.DEFERRED_PAYMENT;
  }
  return null;
};

export const isSinglePaymentAvailable = (contractVersion, partiesVersions) => {
  if (contractVersion)
    return compareVersions.compare(
      contractVersion,
      FeatureVersion.MIX_PAYMENTS,
      '<'
    );
  const sortedVersions = sortVersions(partiesVersions);
  return compareVersions.compare(
    sortedVersions[0],
    FeatureVersion.MIX_PAYMENTS,
    '<'
  );
};

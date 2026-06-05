import { DC_ISSUANCE_RESPONSE } from '../../../appv2/constant/DCApplication';

export const getI18nKeyFromIssuanceResponse = response => {
  switch (response) {
    case DC_ISSUANCE_RESPONSE.ENDORSE:
      return 'common.label.endorsed';
    case DC_ISSUANCE_RESPONSE.EDIT:
      return 'common.label.edited';
    case DC_ISSUANCE_RESPONSE.REJECT:
    case DC_ISSUANCE_RESPONSE.ADVISE_REJECTED:
      return 'common.label.rejected';
    case DC_ISSUANCE_RESPONSE.SUBMITTED:
      return 'common.label.submitted';
    case DC_ISSUANCE_RESPONSE.ISSUE_ACCEPTED:
      return 'common.label.issued';
    case DC_ISSUANCE_RESPONSE.ISSUE_REJECTED:
      return 'common.label.returned';
    case DC_ISSUANCE_RESPONSE.ADVISE_ACCEPTED:
      return 'common.label.advised';
    case DC_ISSUANCE_RESPONSE.CONFIRM_ACCEPTED:
      return 'common.label.advisedWithConfirmation';
    case DC_ISSUANCE_RESPONSE.CONFIRM_REJECTED:
      return 'common.label.advisedWithoutConfirmation';
  }
};

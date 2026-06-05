import { get } from 'lodash';
import { userService } from 'Services';

import {
  BOLERO_FORM_STATUS,
  BOLERO_TRANSFER_TYPE
} from '../../../../constant/Bolero';

const isHolder = (boleroFormData, myRID) =>
  myRID && get(boleroFormData, 'detail.holderRID') === myRID;
const isToOrderParty = (boleroFormData, myRID) =>
  myRID &&
  get(boleroFormData, 'detail.transferType.type') ===
    BOLERO_TRANSFER_TYPE.TO_ORDER &&
  get(boleroFormData, 'detail.toOrderRID') === myRID;
const isConsignee = (boleroFormData, myRID) =>
  myRID &&
  get(boleroFormData, 'detail.transferType.type') ===
    BOLERO_TRANSFER_TYPE.CONSIGNEE &&
  get(boleroFormData, 'detail.consigneeRID') === myRID;
const canTransfer = (boleroFormData, myRID) =>
  get(boleroFormData, 'detail.bblStatus') === BOLERO_FORM_STATUS.BOL_ACTIVE &&
  isHolder(boleroFormData, myRID) &&
  (isToOrderParty(boleroFormData, myRID) ||
    get(boleroFormData, 'detail.transferType.type') ===
      BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT);

const isAppBeneIssInLocApp = locApp => {
  const identity = userService.identity;
  return (
    locApp &&
    [
      get(locApp, '_data.props.parties.applicant'),
      get(locApp, '_data.props.parties.beneficiary'),
      get(locApp, '_data.props.parties.issuer')
    ].includes(identity)
  );
};

const canUserSurrender = (boleroFormData, myRID, locApp) => {
  const result =
    isHolder(boleroFormData, myRID) &&
    (isToOrderParty(boleroFormData, myRID) ||
      isConsignee(boleroFormData, myRID));

  return locApp ? isAppBeneIssInLocApp(locApp) && result : result;
};

const canUserNameHolderToOrder = (boleroFormData, myRID, locApp) => {
  const result =
    isHolder(boleroFormData, myRID) &&
    boleroFormData.detail.bblStatus === BOLERO_FORM_STATUS.BOL_ACTIVE &&
    boleroFormData.detail.transferType.type ===
      BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT;

  return locApp ? isAppBeneIssInLocApp(locApp) && result : result;
};

const getBoleroActionsByConditions = (
  flow = [],
  boleroFormData,
  locApp,
  myRID
) => {
  const { actions = [] } = flow;
  return actions.filter(action => {
    if (!action.conditions) {
      // pass if no conditions
      return true;
    }

    const {
      canSwitchToPaper,
      canSurrender,
      canNameHolderToOrder,
      isMakerOnly
    } = action.conditions;
    let result = true;

    if (canSwitchToPaper) {
      result = isHolder(boleroFormData, myRID) && result;
    }
    if (canSurrender) {
      result = canUserSurrender(boleroFormData, myRID, locApp) && result;
    }
    if (canNameHolderToOrder) {
      result =
        canUserNameHolderToOrder(boleroFormData, myRID, locApp) && result;
    }
    if (isMakerOnly) {
      result = userService.isMaker() && result;
    }

    return result;
  });
};

const hasCompletedTransferInput = (boleroFormData, myRID) => {
  if (boleroFormData) {
    if (!canTransfer(boleroFormData, myRID)) {
      return true;
    } else {
      return (
        get(boleroFormData, 'detail.nextTransferType') &&
        (get(boleroFormData, 'detail.nextTransferType.type') ===
          BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT ||
          (get(boleroFormData, 'detail.nextTransferType.type') ===
            BOLERO_TRANSFER_TYPE.TO_ORDER &&
            get(boleroFormData, 'detail.nextTransferType.endorsee')))
      );
    }
  }
  return false;
};

const validate = (boleroFormData, boleroRID, requiredToOrderParties) => {
  let isValid = true;
  const detailErrors = {};
  const errors = {};
  let errorNotifications = [];

  if (!hasCompletedTransferInput(boleroFormData, boleroRID)) {
    isValid = false;
    pushError(
      detailErrors,
      'nextTransferType',
      'Missing next transfer type in Bolero'
    );
    errorNotifications = [
      {
        message: 'Missing next transfer type in Bolero'
      }
    ];
  }
  if (
    get(boleroFormData, 'detail.nextTransferType.type') ===
      BOLERO_TRANSFER_TYPE.TO_ORDER &&
    !get(boleroFormData, 'detail.nextTransferType.endorsee')
  ) {
    if (!get(boleroFormData, 'detail.nextTransferType.endorsee')) {
      isValid = false;
      pushError(
        detailErrors,
        'nextTransferType',
        'Missing to order party in Bolero'
      );
      errorNotifications = [
        {
          message: 'Missing to order party in Bolero'
        }
      ];
    } else if (
      requiredToOrderParties &&
      !requiredToOrderParties.includes(
        get(boleroFormData, 'detail.nextTransferType.endorsee')
      )
    ) {
      isValid = false;
      pushError(
        detailErrors,
        'nextTransferType',
        'Invalid to order party in Bolero'
      );
      errorNotifications = [
        {
          message: 'Invalid to order party in Bolero'
        }
      ];
    }
  }

  if (Object.keys(detailErrors).length > 0) {
    errors.detail = detailErrors;
  }

  return { isValid, errors, errorNotifications };
};

const pushError = (errors, fieldName, error) => {
  if (errors[fieldName]) {
    errors[fieldName].push(error);
  } else {
    errors[fieldName] = [error];
  }
};

const bblStatusToI18nKeyMap = status => {
  switch (status) {
    case BOLERO_FORM_STATUS.BOL_ACTIVE:
      return 'features.DP.components.Bolero.BoleroTable.label.active';
    case BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER:
      return 'features.DP.components.Bolero.BoleroTable.label.switchedToPaper';
    case BOLERO_FORM_STATUS.BOL_SURRENDERED:
      return 'features.DP.components.Bolero.BoleroTable.label.surrendered';
    case BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST:
      return 'features.DP.components.Bolero.label.switchToPaperRequest';
    case BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST:
      return 'features.DP.components.Bolero.label.surrenderRequest';
    case BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST:
      return 'features.DP.components.Bolero.label.nameToOrderPartyRequest';
  }
};

const transferTypeToI18nKeyMap = status => {
  switch (status) {
    case BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT:
      return 'features.DP.components.Bolero.BoleroSaveOrDraftModal.label.blankEndorsed';
    case BOLERO_TRANSFER_TYPE.TO_ORDER:
      return 'features.DP.components.Bolero.BoleroSaveOrDraftModal.label.endorsed';
    case BOLERO_TRANSFER_TYPE.CONSIGNEE:
      return 'features.DP.components.Bolero.BoleroSaveOrDraftModal.label.consigned';
  }
};

const BoleroUtils = {
  isHolder,
  canTransfer,
  canUserNameHolderToOrder,
  getBoleroActionsByConditions,
  hasCompletedTransferInput,
  validate,
  bblStatusToI18nKeyMap,
  transferTypeToI18nKeyMap
};

export default BoleroUtils;

import { get } from 'lodash';

import {
  BOLERO_DRAFT_FLOW,
  BOLERO_FORM_STATUS,
  BOLERO_TRANSFER_TYPE
} from '../constant/Bolero';
import { DOCUMENT_TRANSFER_TYPES_KEYS } from 'src/app/enum';

export function initForm() {
  return {
    boleroProps: null,
    props: null,
    attachmentHash: []
  };
}

export function initOtherDocForm() {
  return {
    boleroProps: null,
    props: {
      mailingType: null,
      billOfLadingID: null,
      shipmentDate: null,
      portLoading: '',
      portDischarge: '',
      attachments: []
    },
    attachmentHash: []
  };
}

export function toForm(data) {
  let boleroProps = null;
  let props = null;

  if (data && data.boleroProps) {
    boleroProps = {
      ...mapBoleroProps(data.boleroProps),
      attachments: data.attachments
    };
  } else if (data && data.props) {
    let otherdata = data.props;
    props = {
      mailingType: otherdata.mailingType,
      billOfLadingID: otherdata.billOfLadingID,
      shipmentDate: otherdata.dateOfShipment,
      portLoading: otherdata.portOfLoading,
      portDischarge: otherdata.portOfDischarge,
      attachments: data.attachments,
      ...(otherdata.mailingType ===
        DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
        transferMode: otherdata.transferMode,
        transferReference: otherdata.transferReference
      })
    };
  }

  let formdata = {
    boleroProps,
    props
  };

  return formdata;
}

// TODO
export function fromForm(formdata) {
  let boleroDocument = null;
  let props = null;
  let linearId = formdata.linearId;
  let attachments = formdata.attachments || [];
  let endorsee = null;
  let endorsementType = null;

  if (
    formdata.mailingType ===
    DOCUMENT_TRANSFER_TYPES_KEYS.DIGITAL_COPY_FOR_PRESENTATION
  ) {
    props = {
      mailingType: formdata.mailingType,
      billOfLadingID: formdata.billOfLadingID,
      dateOfShipment: formdata.shipmentDate,
      portOfDischarge: get(formdata, 'portDischarge', ''),
      portOfLoading: get(formdata, 'portLoading', ''),
      ...(formdata.mailingType ===
        DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
        transferMode: formdata.transferMode,
        transferReference: formdata.transferReference
      })
    };
  } else if (formdata.mailingType) {
    // fake data cause the api throw an error if this is not filled
    // to inform BE later
    props = {
      mailingType: formdata.mailingType,
      ...(formdata.mailingType ===
        DOCUMENT_TRANSFER_TYPES_KEYS.TRANSFERRED_OUTSIDE_OF_CONTOUR && {
        transferMode: formdata.transferMode,
        transferReference: formdata.transferReference
      }),
      billOfLadingID: null,
      dateOfShipment: null,
      portOfDischarge: null,
      portOfLoading: null
    };

    if (formdata.version) {
      boleroDocument = {
        version: formdata.version
      };
    }
  }

  if (get(formdata, 'detail.nextTransferType.type')) {
    ({ endorsementType, endorsee } =
      mapBoleroFormDataToEndorsementTypePayload(formdata));
  }
  if (
    get(formdata, 'detail.documentOriginRID') &&
    get(formdata, 'detail.generalID')
  ) {
    boleroDocument = {
      ...(boleroDocument ?? {}),
      generalDocID: formdata.detail.generalID,
      originatorRID: formdata.detail.documentOriginRID
    };
  }

  let data = {
    boleroDocument,
    props,
    linearId,
    attachments,
    endorsee,
    endorsementType
  };

  return data;
}

// TODO: to be deprecated
export const mapBoleroProps = boleroProps => ({
  documentOriginRID: boleroProps.docId.originatorRID,
  generalID: boleroProps.docId.generalDocID,
  version: boleroProps.docId.version,
  lastKnownBblStatus: boleroProps.requestMessageStatus,
  originatorRID: boleroProps.originatorRID,
  shipper: boleroProps.shipperRID,
  pledgeeHolder: boleroProps.pledgeeHolder,
  surrendered: boleroProps.surrendered,
  switchedToPaper: boleroProps.switchedToPaper,
  holderRID: boleroProps.holderRID,
  toOrderOrConsignee: boleroProps.toOrderOrConsigneeRID,
  nextTransferType: boleroProps.nextTransferType
});

const convertDraftFlowToFormStatus = draftFlow => {
  switch (draftFlow) {
    case BOLERO_DRAFT_FLOW.SWITCH_TO_PAPER:
    case BOLERO_DRAFT_FLOW.BOL_SWITCH_TO_PAPER:
      return BOLERO_FORM_STATUS.BOL_SWITCH_TO_PAPER_REQUEST;
    case BOLERO_DRAFT_FLOW.SURRENDER:
    case BOLERO_DRAFT_FLOW.BOL_SURRENDER:
      return BOLERO_FORM_STATUS.BOL_SURRENDER_REQUEST;
    case BOLERO_DRAFT_FLOW.NAME_HOLDER_TO_ORDER:
    case BOLERO_DRAFT_FLOW.BOL_NAME_HOLDER_TO_ORDER:
      return BOLERO_FORM_STATUS.BOL_NAME_HOLDER_TO_ORDER_REQUEST;
  }
};

export const getBblStatusFromBoleroProps = (
  switchedToPaper,
  surrendered,
  draftFlow
) => {
  if (draftFlow) {
    return convertDraftFlowToFormStatus(draftFlow);
  }
  if (!switchedToPaper && !surrendered) {
    return BOLERO_FORM_STATUS.BOL_ACTIVE;
  } else if (switchedToPaper && !surrendered) {
    return BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER;
  } else if (!switchedToPaper && surrendered) {
    return BOLERO_FORM_STATUS.BOL_SURRENDERED;
  } else {
    // TODO: need invalid
    return BOLERO_FORM_STATUS.BOL_ACTIVE;
  }
};

export const getBblStatusFromBoleroDetail = (
  lastKnownBblStatus,
  lastKnownBblSubstatus,
  draftFlow
) => {
  if (draftFlow) {
    return convertDraftFlowToFormStatus(draftFlow);
  }
  if (lastKnownBblStatus === 'Active') {
    return BOLERO_FORM_STATUS.BOL_ACTIVE;
  } else if (lastKnownBblStatus === 'Ended') {
    if (lastKnownBblSubstatus === 'Surrendered') {
      return BOLERO_FORM_STATUS.BOL_SURRENDERED;
    } else if (lastKnownBblSubstatus === 'SwitchedToPaper') {
      return BOLERO_FORM_STATUS.BOL_SWITCHED_TO_PAPER;
    }
  }
  // TODO: need invalid
  return BOLERO_FORM_STATUS.BOL_ACTIVE;
};

export const mapBoleroPropsToBoleroFormData = (
  boleroProps,
  attachments = [],
  { draftAction = {}, bol } = {}
) => {
  if (!boleroProps) {
    return {};
  }
  const getValue = key => get(boleroProps, key) || '';
  const formData = {
    detail: {
      bolero: boleroProps,
      documentOriginRID: getValue('docId.originatorRID').toLowerCase(),
      generalID: getValue('docId.generalDocID').toLowerCase(),
      version: getValue('docId.version'),
      bblStatus: getBblStatusFromBoleroProps(
        boleroProps.switchedToPaper,
        boleroProps.surrendered,
        draftAction.flow
      ),
      transferType: getTransferTypeFromBoleroDetailOrProps(boleroProps),
      originatorRID:
        boleroProps.originatorRID && boleroProps.originatorRID.toLowerCase(),
      shipperRID:
        boleroProps.shipperRID && boleroProps.shipperRID.toLowerCase(),
      holderRID: getValue('holder.rID').toLowerCase(),
      consigneeRID: getConsigneeFromBoleroDetailOrProps(boleroProps),
      toOrderRID: getToOrderFromBoleroDetailOrProps(
        boleroProps,
        draftAction,
        getValue('holder.rID').toLowerCase()
      ),
      surrenderInstructionsToCarrier: getSurrenderInstructionsToCarrier(
        draftAction,
        bol
      ),
      switchToPaperInstructionsToCarrier: getSwitchToPaperInstructionsToCarrier(
        draftAction,
        bol
      ),
      attachments
    }
  };

  switch (boleroProps.nextTransferType && boleroProps.nextTransferType.type) {
    case 'BlankEndorse':
      formData.detail.nextTransferType = {
        type: BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT
      };
      break;
    case 'ToOrder':
      formData.detail.nextTransferType = {
        type: BOLERO_TRANSFER_TYPE.TO_ORDER,
        endorsee: boleroProps.nextTransferType.endorsee
      };
      break;
  }

  if (draftAction.validatedBy) {
    formData.validatedBy = draftAction.validatedBy;
  }

  return formData;
};

export const mapBoleroDetailToBoleroFormData = (
  boleroDetail,
  attachments = [],
  { draftAction = {}, bol } = {}
) => {
  if (!boleroDetail) {
    return {};
  }
  const formData = {
    detail: {
      bolero: boleroDetail,
      documentOriginRID: boleroDetail.documentOriginRID.toLowerCase(),
      generalID: boleroDetail.generalID.toLowerCase(),
      version: boleroDetail.version,
      bblStatus: getBblStatusFromBoleroDetail(
        boleroDetail.lastKnownBblStatus,
        boleroDetail.lastKnownBblSubstatus,
        draftAction.flow
      ),
      transferType: getTransferTypeFromBoleroDetailOrProps(boleroDetail),
      originatorRID:
        boleroDetail.originator && boleroDetail.originator.toLowerCase(),
      shipperRID: boleroDetail.shipper && boleroDetail.shipper.toLowerCase(),
      holderRID: boleroDetail.lastKnownHoldership.rID.toLowerCase(),
      consigneeRID: getConsigneeFromBoleroDetailOrProps(boleroDetail),
      toOrderRID: getToOrderFromBoleroDetailOrProps(
        boleroDetail,
        draftAction,
        boleroDetail.lastKnownHoldership.rID.toLowerCase()
      ),
      surrenderInstructionsToCarrier: getSurrenderInstructionsToCarrier(
        draftAction,
        bol
      ),
      switchToPaperInstructionsToCarrier: getSwitchToPaperInstructionsToCarrier(
        draftAction,
        bol
      ),
      attachments
    }
  };

  if (draftAction.validatedBy) {
    formData.validatedBy = draftAction.validatedBy;
  }

  return formData;
};

const getTransferTypeFromBoleroDetailOrProps = bolero => {
  switch (get(bolero, 'endorsee.type')) {
    case 'BlankEndorse':
      return {
        type: BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT
      };
    case 'ToOrder':
      return {
        type: BOLERO_TRANSFER_TYPE.TO_ORDER,
        toOrderParty: bolero.endorsee.rID.toLowerCase()
      };
    case 'Consignee':
      return {
        type: BOLERO_TRANSFER_TYPE.CONSIGNEE
      };
    default:
      return {};
  }
};

const getConsigneeFromBoleroDetailOrProps = bolero => {
  if (get(bolero, 'endorsee.type') === 'Consignee') {
    return bolero.endorsee.rID.toLowerCase();
  }
};

const getToOrderFromBoleroDetailOrProps = (
  bolero,
  draftAction = {},
  holderRID
) => {
  switch (get(draftAction, 'flow')) {
    case BOLERO_DRAFT_FLOW.BOL_NAME_HOLDER_TO_ORDER:
    case BOLERO_DRAFT_FLOW.NAME_HOLDER_TO_ORDER:
      return holderRID;
    default:
      if (get(bolero, 'endorsee.type') === 'ToOrder') {
        return bolero.endorsee.rID.toLowerCase();
      }
  }
};

/**
 * Extract SurrenderInstructionsToCarrier from draft action, which bolero detail and props never return.
 */
const getSurrenderInstructionsToCarrier = (draftAction = {}, bol) => {
  switch (get(draftAction, 'flow')) {
    case BOLERO_DRAFT_FLOW.BOL_SURRENDER:
    case BOLERO_DRAFT_FLOW.SURRENDER:
      return get(draftAction, 'args.instructionToCarrier');
    default:
      return get(bol, '_data.instructionToCarrier');
  }
};

/**
 * Extract SwitchToPaperInstructionsToCarrier from draft action, which bolero detail and props never return.
 */
const getSwitchToPaperInstructionsToCarrier = (draftAction = {}, bol) => {
  switch (get(draftAction, 'flow')) {
    case BOLERO_DRAFT_FLOW.BOL_SWITCH_TO_PAPER:
    case BOLERO_DRAFT_FLOW.SWITCH_TO_PAPER:
      return get(draftAction, 'args.instructionToCarrier');
    default:
      return get(bol, '_data.instructionToCarrier');
  }
};

export const mapBoleroFormDataToEndorsementTypePayload = boleroFormData => {
  switch (get(boleroFormData, 'detail.nextTransferType.type')) {
    case BOLERO_TRANSFER_TYPE.BLANK_ENDORSEMENT:
      return {
        endorsementType: 'BlankEndorse'
      };
    case BOLERO_TRANSFER_TYPE.TO_ORDER:
      return {
        endorsementType: 'ToOrder',
        endorsee: boleroFormData.detail.nextTransferType.endorsee
      };
    default:
      return {};
  }
};

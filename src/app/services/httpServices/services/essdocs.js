import { get } from 'lodash';

import {
  ESS_DOCS_STATUS,
  ESS_DOCS_TRANSFER_TYPE
} from '../../../constant/EssDocs';

/**
 * GETTERS
 */

export async function getESets(params) {
  let url = '/vendor/essdocs/esets/for-dp';
  return await this.get(url, { params });
}

export async function getESetByParcelId(parcelId) {
  const {
    active: activeESet,
    filed: filedESet,
    holderToOrder: isHolderToOrder
  } = await this.get(`/vendor/essdocs/esets/${parcelId}`);
  const isActive = !!activeESet;
  const eSet = activeESet || filedESet;
  let isReturned = false;

  if (
    get(filedESet, 'status') === ESS_DOCS_STATUS.SEND_ORIGINAL &&
    !isHolderToOrder
  ) {
    // special case for receiving send original return
    eSet.props.toPartyId = get(filedESet, 'props.toPartyId');
  }
  if (
    isActive &&
    ![
      ESS_DOCS_STATUS.ENDORSEMENT_DRAFTED,
      ESS_DOCS_STATUS.CONTOUR_DRAFTED
    ].includes(get(activeESet, 'status')) &&
    [ESS_DOCS_STATUS.SEND_ORIGINAL, ESS_DOCS_STATUS.ENDORSEMENT_SENT].includes(
      get(filedESet, 'status')
    )
  ) {
    isReturned = true;
  }

  return {
    eSet,
    isActive,
    isReturned
  };
}

export async function listEssDocsCustomers() {
  return await this.get('/vendor/essdocs/customers');
}

export async function getESetActions(parcelId) {
  return await this.get(`vendor/essdocs/employee/${parcelId}/actions`);
}

/**
 * FORWARD
 */

export async function requestForwardESet(
  parcelId,
  canTransfer,
  nextTransferType,
  nextFinanceType,
  data
) {
  if (canTransfer) {
    let payload;
    if (nextTransferType === ESS_DOCS_TRANSFER_TYPE.BLANK_ENDORSEMENT) {
      payload = {
        newHolder: data.newHolder,
        lcReference: (data.lcReference || '').slice(0, 64)
      };
    } else if (nextTransferType === ESS_DOCS_TRANSFER_TYPE.TO_ORDER) {
      payload = {
        newHolder: data.newHolder,
        toOrderParty: data.toOrderParty,
        lcReference: (data.lcReference || '').slice(0, 64)
      };
    }
    return await this.put(
      `/vendor/essdocs/forward/${parcelId}/${nextTransferType}/${nextFinanceType}`,
      { data: payload }
    );
  } else {
    const payload = {
      newHolder: data.newHolder,
      lcReference: (data.lcReference || '').slice(0, 64)
    };
    return await this.put(
      `/vendor/essdocs/forward/${parcelId}/sendOriginal/${nextFinanceType}`,
      { data: payload }
    );
  }
}

export async function approveForwardESet(parcelId) {
  return await this.put(`/vendor/essdocs/forward/${parcelId}/approve`);
}

export async function cancelForwardESet(parcelId) {
  return await this.put(`/vendor/essdocs/forward/${parcelId}/cancel`);
}

/**
 * RETURN
 */

export async function requestReturnESet(parcelId, data) {
  const payload = {
    selectedReturnReason: data.selectedReturnReason
  };
  return await this.put(`/vendor/essdocs/return/${parcelId}/request`, {
    data: payload
  });
}

export async function approveReturnESet(parcelId) {
  return await this.put(`/vendor/essdocs/return/${parcelId}/approve`);
}

export async function cancelReturnESet(parcelId) {
  return await this.put(`/vendor/essdocs/return/${parcelId}/cancel`);
}

/**
 * SURRENDER
 */

export async function requestSurrenderESet(parcelId, data) {
  const payload = {
    deliveryAt: data.deliveryAt,
    additionalDischargeDetails: data.additionalDischargeDetails
  };
  return await this.put(`/vendor/essdocs/surrender/${parcelId}/request`, {
    data: payload
  });
}

export async function approveSurrenderESet(parcelId) {
  return await this.put(`/vendor/essdocs/surrender/${parcelId}/approve`);
}

export async function cancelSurrenderESet(parcelId) {
  return await this.put(`/vendor/essdocs/surrender/${parcelId}/cancel`);
}

/**
 * REVERT ENDORSEMENT
 */

export async function requestRevertEndorsementESet(parcelId) {
  return await this.put(`/vendor/essdocs/crossEndorse/${parcelId}/request`);
}

export async function approveRevertEndorsementESet(parcelId) {
  return await this.put(`/vendor/essdocs/crossEndorse/${parcelId}/approve`);
}

export async function cancelRevertEndorsementESet(parcelId) {
  return await this.put(`/vendor/essdocs/crossEndorse/${parcelId}/cancel`);
}

export function getAllEssdocsEmpolyees() {
  return this.get('/vendor/essdocs/employees');
}

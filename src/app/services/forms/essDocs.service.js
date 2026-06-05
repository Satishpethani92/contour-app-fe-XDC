import { get } from 'lodash';
import React from 'react';

import ConfirmationModal from '../../components/Common/Modal/ConfirmationModal';
import { ESS_DOCS_FINANCE_TYPE } from '../../constant/EssDocs';
import EssDocsRelaunchModal from '../../features/DP/components/EssDocs/components/EssDocsRelaunchModal';
import EssDocsUtils from '../../features/DP/components/EssDocs/EssDocsUtils';
import { httpService } from '../../services';
import { loadingService } from '../loading.service';
import modalService from '../modal.service';

/**
 * Service for handling API logic in essDocs, with verification.
 *
 * When an action is made to an eSet,
 * the response may return a URL that let users verify their action in essDocs panel.
 * After verification, check status of the eSet against expectedNextStatus to ensure the action is executed.
 */

const getParcelId = essDocsData =>
  get(essDocsData, 'formData.detail.eSetId.parcelId');

const checkESetStatus = async (parcelId, expectedNextStatus) => {
  const { eSet } = await httpService.getESetByParcelId(parcelId);

  if (eSet?.props?.status !== expectedNextStatus) {
    throw new Error('services.forms.essDocsService.error.unexpectedNextStatus');
  }
};

const createVerifyWindow = (
  verifyPageUrl,
  draftId,
  parcelId,
  expectedNextStatus
) =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    let timer = null;
    let verifyWindow = null;

    const closeAndVerify = async () => {
      if (timer) {
        clearInterval(timer);
      }
      timer = null;
      verifyWindow = null;
      closeModal();

      loadingService.show();
      try {
        await checkESetStatus(parcelId, expectedNextStatus);
        resolve(draftId);
      } catch (e) {
        reject(e);
      }
      loadingService.hide();
    };

    const launchWindow = () => {
      if (timer) {
        clearInterval(timer);
      }
      verifyWindow = window.open(
        verifyPageUrl,
        '_blank',
        'scrollbars=no,resizable=no,status=no,location=no,toolbar=no,menubar=no,width=960,height=720'
      );
      const onVerifyWindowClosed = async () => {
        if (verifyWindow && verifyWindow.closed) {
          closeAndVerify();
        }
      };
      timer = setInterval(onVerifyWindowClosed, 500);
    };

    launchWindow();

    return (
      <EssDocsRelaunchModal onBack={closeAndVerify} onRelaunch={launchWindow} />
    );
  });

const createConfirm2FAWindow = () => {
  return modalService.launchModal(({ closeModal, resolve }) => {
    const handleConfirm = () => {};

    const handleCancel = () => {
      closeModal();
      resolve(false);
    };

    const handleConfirmAndClose = () => {
      closeModal();
      resolve(true);
    };

    return (
      <ConfirmationModal
        header={'services.forms.essDocsService.confirmationModal.header'}
        description={
          'services.forms.essDocsService.confirmationModal.description'
        }
        closeModal={handleConfirmAndClose}
        onConfirmClick={handleConfirm}
        onCancelClick={handleCancel}
      />
    );
  });
};

const createEssDocsRequestAction = async (
  submitFn,
  parcelId,
  expectedNextStatus
) => {
  let essDocsResponse;
  try {
    loadingService.show();
    essDocsResponse = await submitFn();
    loadingService.hide();
  } catch (err) {
    loadingService.hide();
    throw err;
  }

  if (essDocsResponse && essDocsResponse.verifyPageUrl) {
    return createVerifyWindow(
      essDocsResponse.verifyPageUrl,
      essDocsResponse.draftId,
      parcelId,
      expectedNextStatus
    );
  }

  return essDocsResponse?.draftId;
};

const verifyEssDocsRequest = (api, expectedNextStatus) => async essDocsData => {
  const parcelId = getParcelId(essDocsData);
  loadingService.show();
  const { isActive } = await httpService.getESetByParcelId(parcelId);
  loadingService.hide();

  if (isActive) {
    return createEssDocsRequestAction(
      api.bind(httpService, parcelId),
      parcelId,
      expectedNextStatus
    );
  }
};

const checkEssDocsHolder = callback => essDocsData => {
  if (!EssDocsUtils.isHolder(essDocsData?.formData)) {
    return;
  }

  return callback(essDocsData);
};

/**
 * FORWARD
 */

const requestForwardEssDocs = (
  essDocsData,
  forwardTo,
  isForwardToBank,
  lcReference
) => {
  if (!EssDocsUtils.isHolder(essDocsData?.formData)) {
    return;
  }

  const canTransfer = EssDocsUtils.canTransfer(
    essDocsData.formData,
    essDocsData.draft
  );
  return createEssDocsRequestAction(
    httpService.requestForwardESet.bind(
      httpService,
      getParcelId(essDocsData),
      canTransfer,
      essDocsData.formData.detail.nextTransferType.type,
      isForwardToBank
        ? ESS_DOCS_FINANCE_TYPE.EUCP
        : ESS_DOCS_FINANCE_TYPE.NO_FINANCE,
      {
        newHolder: forwardTo,
        toOrderParty: essDocsData.formData.detail.nextTransferType.endorsee,
        lcReference: lcReference
      }
    ),
    getParcelId(essDocsData),
    canTransfer ? 'endorsementDrafted' : 'sendOriginal'
  );
};

const approveForwardEssDocs = essDocsData => {
  const canTransfer = EssDocsUtils.canTransfer(
    essDocsData.formData,
    essDocsData.draft
  );
  return checkEssDocsHolder(
    verifyEssDocsRequest(
      httpService.approveForwardESet,
      canTransfer ? 'endorsementSent' : 'sendOriginal'
    )
  )(essDocsData);
};

const cancelForwardEssDocs = checkEssDocsHolder(
  verifyEssDocsRequest(httpService.cancelForwardESet, 'titleHeld')
);

/**
 * RETURN
 */

const requestReturnEssDocs = essDocsData => {
  if (!EssDocsUtils.isHolder(essDocsData?.formData)) {
    return;
  }

  return createEssDocsRequestAction(
    httpService.requestReturnESet.bind(httpService, getParcelId(essDocsData), {
      selectedReturnReason: essDocsData.formData.detail.returnReason
    }),
    getParcelId(essDocsData),
    'endorsementReturned'
  );
};

const approveReturnEssDocs = checkEssDocsHolder(
  verifyEssDocsRequest(httpService.approveReturnESet, 'endorsementReturned')
);
const cancelReturnEssDocs = checkEssDocsHolder(
  verifyEssDocsRequest(httpService.cancelReturnESet, 'titleHeld')
);

/**
 * SURRENDER
 */

const requestSurrenderEssDocs = essDocsData => {
  return createEssDocsRequestAction(
    httpService.requestSurrenderESet.bind(
      httpService,
      getParcelId(essDocsData),
      {
        deliveryAt:
          essDocsData.formData.detail.surrenderInstructions.deliveryAt,
        additionalDischargeDetails:
          essDocsData.formData.detail.surrenderInstructions
            .additionalDischargeDetails
      }
    ),
    getParcelId(essDocsData),
    'produced'
  );
};

const approveSurrenderEssDocs = verifyEssDocsRequest(
  httpService.approveSurrenderESet,
  'produced'
);
const cancelSurrenderEssDocs = verifyEssDocsRequest(
  httpService.cancelSurrenderESet,
  'titleHeld'
);

/**
 * REVERT ENDORSEMENT
 */

const requestRevertEndorsementEssDocs = essDocsData => {
  return createEssDocsRequestAction(
    httpService.requestRevertEndorsementESet.bind(
      httpService,
      getParcelId(essDocsData)
    ),
    getParcelId(essDocsData),
    'titleHeld'
  );
};

const approveRevertEndorsementEssDocs = verifyEssDocsRequest(
  httpService.approveRevertEndorsementESet,
  'titleHeld'
);
const cancelRevertEndorsementEssDocs = verifyEssDocsRequest(
  httpService.cancelRevertEndorsementESet,
  'endorsementReturned'
);

export const essDocsService = {
  createConfirm2FAWindow,

  requestForwardEssDocs,
  approveForwardEssDocs,
  cancelForwardEssDocs,

  requestReturnEssDocs,
  approveReturnEssDocs,
  cancelReturnEssDocs,

  requestSurrenderEssDocs,
  approveSurrenderEssDocs,
  cancelSurrenderEssDocs,

  requestRevertEndorsementEssDocs,
  approveRevertEndorsementEssDocs,
  cancelRevertEndorsementEssDocs
};

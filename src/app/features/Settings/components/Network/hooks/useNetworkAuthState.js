import React, { useCallback, useEffect, useReducer } from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router-dom';

import BASE_PATH from '../../../../../../appv2/constant/BasePath';
import { httpService } from '../../../../../services/index';
import modalService from '../../../../../services/modal.service';
import CompanySettingsConfirmationModal from '../../../CompanySettings/components/CompanySettingsConfirmationModal';
import {
  NETWORK_AUTH_PRODUCT,
  NETWORK_AUTH_STATUS,
  NETWORK_DETAIL_STEP
} from '../constants';
import NetworkUtils from '../NetworkUtils';

const NETWORK_AUTH_ACTION = {
  REFRESH_STATE: 'REFRESH_STATE',
  SET_NETWORK_STEP: 'SET_NETWORK_STEP',
  UPDATE_AUTH_PRODUCTS: 'UPDATE_AUTH_PRODUCTS'
};

const networkAuthReducer = (state, action) => {
  switch (action.type) {
    case NETWORK_AUTH_ACTION.SET_NETWORK_STEP:
      return {
        ...state,
        networkStep: action.payload
      };
    case NETWORK_AUTH_ACTION.UPDATE_AUTH_PRODUCTS:
      return {
        ...state,
        authProducts: {
          ...state.authProducts,
          [action.payload.product]: action.payload.isAuthorised
        }
      };
    case NETWORK_AUTH_ACTION.REFRESH_STATE:
      return action.payload;
    default:
      return state;
  }
};

const getInitialState = clientAuth => {
  const authorisationStatus = NetworkUtils.getStatusFromClientAuth(
    clientAuth,
    true
  );
  return {
    networkStep: NETWORK_DETAIL_STEP.VIEW,
    authProducts: {
      [NETWORK_AUTH_PRODUCT.DC]:
        authorisationStatus === NETWORK_AUTH_STATUS.AUTHORISED ||
        NetworkUtils.isInAuthorisationRequest(authorisationStatus)
    }
  };
};

const executeWithConfirmation = (callback, headerParams, descriptionParams) => {
  modalService.launchModal(({ closeModal }) => {
    return (
      <CompanySettingsConfirmationModal
        header={'components.Common.Modal.ConfirmDraftModal.header'}
        headerParams={headerParams}
        description={'components.Common.Modal.ConfirmDraftModal.description'}
        descriptionParams={descriptionParams}
        closeModal={closeModal}
        onConfirmClick={callback}
      />
    );
  });
};

const useNetworkAuthState = clientAuth => {
  const { t, i18n } = useTranslation();
  const [authState, dispatch] = useReducer(
    networkAuthReducer,
    clientAuth,
    getInitialState
  );
  const isDCAuthorised = authState.authProducts[NETWORK_AUTH_PRODUCT.DC];
  const history = useHistory();

  const resetAuthState = useCallback(
    () =>
      dispatch({
        type: NETWORK_AUTH_ACTION.REFRESH_STATE,
        payload: getInitialState(clientAuth)
      }),
    [dispatch, clientAuth]
  );

  useEffect(() => {
    resetAuthState();
  }, [resetAuthState]);

  const setNetworkStep = useCallback(
    nextStep =>
      dispatch({
        type: NETWORK_AUTH_ACTION.SET_NETWORK_STEP,
        payload: nextStep
      }),
    [dispatch]
  );

  const updateAuthProducts = useCallback(
    (product, isAuthorised) =>
      dispatch({
        type: NETWORK_AUTH_ACTION.UPDATE_AUTH_PRODUCTS,
        payload: {
          product,
          isAuthorised
        }
      }),
    [dispatch]
  );

  const authorise = useCallback(
    clientId => {
      if (isDCAuthorised) {
        executeWithConfirmation(
          async () => {
            await httpService.authorizeClientAuth(clientId);
            history.push(BASE_PATH.companyNetwork);
          },
          {
            action: t(
              'features.Settings.components.Network.confirmationModal.header.submitChanges'
            )
          },
          {
            action: t(
              'features.Settings.components.Network.confirmationModal.description.submitChanges'
            )
          }
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [isDCAuthorised, history, i18n.language]
  );

  const deauthorise = useCallback(
    clientId => {
      if (!isDCAuthorised) {
        executeWithConfirmation(
          async () => {
            await httpService.deauthorizeClientAuth(clientId);
            history.push(BASE_PATH.companyNetwork);
          },
          {
            action: t(
              'features.Settings.components.Network.confirmationModal.header.submitChanges'
            )
          },
          {
            action: t(
              'features.Settings.components.Network.confirmationModal.description.submitChanges'
            )
          }
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [isDCAuthorised, history, i18n.language]
  );

  const verifyNetworkAuthRequest = useCallback(
    clientId => {
      executeWithConfirmation(
        async () => {
          await httpService.approveClientAuthDraft(clientId);
          history.push(BASE_PATH.companyNetwork);
        },
        { action: t('common.label.verify') },
        {
          action: t(
            'features.Settings.components.Network.confirmationModal.description.verify'
          )
        }
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [history, i18n.language]
  );

  const rejectNetworkAuthRequest = useCallback(
    clientId => {
      executeWithConfirmation(
        async () => {
          await httpService.rejectClientAuthDraft(clientId);
          history.push(BASE_PATH.companyNetwork);
        },
        { action: t('common.label.reject') },
        {
          action: t(
            'features.Settings.components.Network.confirmationModal.description.reject'
          )
        }
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [history, i18n.language]
  );

  const deleteNetworkAuthRequest = useCallback(
    clientId => {
      executeWithConfirmation(
        async () => {
          await httpService.deleteClientAuthDraft(clientId);
          history.push(BASE_PATH.companyNetwork);
        },
        { action: t('common.label.delete') },
        {
          action: t(
            'features.Settings.components.Network.confirmationModal.description.delete'
          )
        }
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [history, i18n.language]
  );

  return {
    authState,
    actions: {
      setNetworkStep,
      updateAuthProducts,
      authorise,
      deauthorise,
      verifyNetworkAuthRequest,
      rejectNetworkAuthRequest,
      deleteNetworkAuthRequest,
      resetAuthState
    }
  };
};

export default useNetworkAuthState;

import { createSlice } from '@reduxjs/toolkit';
import { SAMLAction, SAMLStatus, Optional } from 'src/types';
import {
  IDENTIFIER,
  SAMLInformationAction,
  SAMLMetadataAction,
  SAMLRequestAction,
  SSORequest,
  SSOState
} from './common';

const samlState = (
  samlStatus: SAMLStatus | null,
  newData: Optional<SAMLStatus>
) => ({ ...samlStatus, ...newData } as SAMLStatus);

const initialState: SSOState = {
  saml: null,
  metadata: null,
  request: null
};

const slice = createSlice({
  name: IDENTIFIER,
  initialState,
  reducers: {
    enableSaml(state, { payload }: SAMLRequestAction) {
      state.saml = samlState(state.saml, { createdBy: payload });
      state.request = SSORequest.enable;
    },
    disabledSaml(state, { payload }: SAMLRequestAction) {
      state.saml = samlState(state.saml, {
        createdBy: payload
      });
      state.request = SSORequest.disable;
    },
    configureSamlInformation(state, { payload }: SAMLInformationAction) {
      state.saml = samlState(state.saml, {
        action: SAMLAction.EDIT,
        createdBy: payload.scopedId,
        proposed: payload.data
      });
      state.request = SSORequest.edit;
    },
    approveRequest(state) {
      // eslint-disable-next-line default-case
      switch (state.request) {
        case SSORequest.enable:
          state.saml = samlState(state.saml, {
            action: SAMLAction.APPROVE,
            enabled: true
          });
          break;
        case SSORequest.edit:
          state.saml = samlState(state.saml, {
            action: SAMLAction.APPROVE,
            enabled: true,
            existing: state.saml?.proposed,
            proposed: undefined
          });
          break;
        case SSORequest.disable:
          state.saml = samlState(state.saml, {
            action: SAMLAction.APPROVE,
            enabled: false,
            existing: undefined,
            proposed: undefined
          });
          break;
      }
      state.request = null;
    },
    rejectRequest(state) {
      switch (state.request) {
        case SSORequest.edit:
          state.saml = samlState(state.saml, {
            action: SAMLAction.REJECT,
            proposed: undefined
          });
          break;
        default:
          state.saml = samlState(state.saml, {
            action: SAMLAction.REJECT
          });
      }
      state.request = null;
    },
    configureSamlMetadata(state, { payload }: SAMLMetadataAction) {
      state.metadata = { ...state.metadata, ...payload };
    }
  },
  extraReducers: builder => {
    builder.addMatcher(
      action => action.type.endsWith('/fulfilled'),
      (state, { payload }) => ({ ...state, ...payload })
    );
  }
});

const { actions, reducer } = slice;

export const {
  enableSaml,
  disabledSaml,
  configureSamlInformation,
  configureSamlMetadata,
  approveRequest,
  rejectRequest
} = actions;

export default reducer;

import { PayloadAction } from '@reduxjs/toolkit';
import {
  SAMLAction,
  SAMLInformation,
  SAMLMetadata,
  SAMLStatus,
  ScopeId,
  Values
} from 'src/types';

export const IDENTIFIER = 'NodeAdminSSO';

export const SSORequest = {
  enable: SAMLAction.ENABLE,
  disable: SAMLAction.DISABLE,
  edit: SAMLAction.EDIT
} as const;

export type SSORequestType = Values<typeof SSORequest>;

export type SSOSliceState = {
  [IDENTIFIER]: SSOState;
};

export type SSOState = {
  saml: SAMLStatus | null;
  metadata: SAMLMetadata | null;
  request: SSORequestType | null;
};

export type SAMLRequestAction = PayloadAction<ScopeId>;

export type SAMLInformationAction = PayloadAction<{
  data: SAMLInformation;
  scopedId: ScopeId;
}>;

export type SAMLMetadataAction = PayloadAction<SAMLMetadata>;

// Provides easy to use type.
// TODO: no scalable, need better approach.
export type SSOStateSamlRequest = Pick<
  SSOState,
  'saml' | 'metadata' | 'request'
>;

import { MFASettingsStatus } from 'src/types';
import { UserAccesses } from 'src/appv2/utils/status/userAccesses';

export const IDENTIFIER = 'NodeAdminMFA';

export type MFASliceState = {
  [IDENTIFIER]: MfaState;
};

export type MfaState = {
  status: MFASettingsStatus | null;
  access: UserAccesses | null;
};

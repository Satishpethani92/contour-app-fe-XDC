import { MfaActionType } from 'src/types';
import { UserAccesses } from 'src/appv2/utils/status/userAccesses';

export const hasAlert = (
  access: UserAccesses | null,
  proposed: MfaActionType | null
): boolean => proposed !== null && !!access?.requestor;

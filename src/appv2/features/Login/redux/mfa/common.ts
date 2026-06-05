import { ErrorMessage, Values } from 'src/types';

export const IDENTIFIER = 'mfa';

export const MfaUseCase = {
  setup: 'setup',
  verification: 'verification'
} as const;

export type MfaUseCaseType = Values<typeof MfaUseCase>;

export type MfaSliceState = {
  [IDENTIFIER]: MfaState;
};

export const MfaProtectedFeature = {
  activateUser: 'active-user',
  login: 'login',
  forgetPassword: 'forget-password',
  resetPassword: 'reset-password',
  updatePassword: 'update-password'
} as const;

export type MfaProtectedFeatureType = Values<typeof MfaProtectedFeature>;

export const MfaStatus = {
  pending: 'pending',
  success: 'success',
  rejected: 'rejected',
  reset: 'reset'
} as const;

export type MfaStatusType = Values<typeof MfaStatus>;

export type MfaModuleStatus = {
  type: MfaStatusType;
  reason?: ErrorMessage;
};

export type SetupPayload = {
  username: string;
  secretString: string;
  secretQr: string;
};

export type VerificationPayload = {
  username: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type UpdatePasswordPayload = {
  currentPassword: string;
  password: string;
};

export type MfaServicePayload<Type extends MfaUseCaseType, Payload> = {
  type: Type;
} & Payload;

export type MfaSetupPayload = MfaServicePayload<
  (typeof MfaUseCase)['setup'],
  {
    username: string;
    secretString: string;
    secretQr: string;
  }
>;

export type MfaFeaturePayload<
  Feature extends MfaProtectedFeatureType,
  Payload
> = {
  name: Feature;
} & Payload;

export type MfaState = {
  state: MfaModuleStatus | null;
  service?:
    | MfaServicePayload<(typeof MfaUseCase)['setup'], SetupPayload>
    | MfaServicePayload<
        (typeof MfaUseCase)['verification'],
        {
          feature:
            | MfaFeaturePayload<
                (typeof MfaProtectedFeature)['login'],
                VerificationPayload
              >
            | MfaFeaturePayload<
                (typeof MfaProtectedFeature)['forgetPassword'],
                VerificationPayload
              >
            | MfaFeaturePayload<
                (typeof MfaProtectedFeature)['resetPassword'],
                ResetPasswordPayload
              >
            | MfaFeaturePayload<
                (typeof MfaProtectedFeature)['updatePassword'],
                UpdatePasswordPayload
              >;
        }
      >
    | null;
};

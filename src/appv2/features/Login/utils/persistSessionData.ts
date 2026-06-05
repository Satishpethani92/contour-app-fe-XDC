import storage, { LoginStorage } from 'src/appv2/services/loginStorage';

export const persistMFAStatus = (mfaStatus: string) => {
  storage.write(LoginStorage.mfaStatus, mfaStatus);
};

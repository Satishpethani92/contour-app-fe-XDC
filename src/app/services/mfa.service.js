import React from 'react';

import AddMFAResetRequestModal from '../components/MFA/AddMFAResetRequestModal';
import MFARequestSentMessageModal from '../components/MFA/MFARequestSentMessageModal';
import OTPVerificationModal from '../components/MFA/OTPVerificationModal';
import SetupMFAModal from '../components/MFA/SetupMFAModal';
import { ForgetPasswordResponseKind } from '../constant/auth';
import { ERROR } from '../constant/common';

import { httpService } from './http';
import modalService from './modal.service';

const launchSetupMFAModal = mfaSecretObj =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    const handleSetupSuccess = () => {
      closeModal();
      resolve();
    };

    const handleCancel = () => {
      closeModal();
      reject();
    };

    return (
      <SetupMFAModal
        mfaSecretQR={mfaSecretObj.mfaSecretQR}
        mfaSecretString={mfaSecretObj.mfaSecret}
        onSetupSuccess={handleSetupSuccess}
        onCancel={handleCancel}
      />
    );
  });

const launchAddMFAResetRequestModal = (allUserList, mfaResetRequestList) =>
  modalService.launchModal(({ resolve, closeModal }) => {
    const users = allUserList.filter(user => {
      if (user.status.active) {
        if (user.newUser) {
          if (user.status.createdBy === user.status.checkedBy) return true;
          return false;
        }
        return true;
      }
      return false;
    });

    const handleCloseModal = () => {
      closeModal();
      resolve(true);
    };

    return (
      <AddMFAResetRequestModal
        users={users}
        mfaResetRequestList={mfaResetRequestList}
        onClose={handleCloseModal}
      />
    );
  });

const launchAddMFARequestSentMessageModal = () =>
  modalService.launchModal(({ resolve, closeModal }) => {
    const handleConfirm = () => {
      closeModal();
      resolve();
    };

    return <MFARequestSentMessageModal onConfirm={handleConfirm} />;
  });

const launchOTPVerificationModalForUpdatePassword = (
  username,
  password,
  newPassword
) =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    const handleSubmitOTP = totp =>
      httpService.updatePassword(password, newPassword, totp);

    const handleSuccess = res => {
      closeModal();
      resolve(res);
    };

    const handleError = err => {
      closeModal();
      reject(err);
    };

    const handleCancel = () => {
      closeModal();
      reject(new Error('common.error.otpVerificationError'));
    };

    const handleResetMFARequested = async () => {
      closeModal();
      await launchAddMFARequestSentMessageModal();
      reject(new Error(ERROR.reset_mfa_request_sent));
    };

    return (
      <OTPVerificationModal
        username={username}
        onSubmitOTP={handleSubmitOTP}
        onSuccess={handleSuccess}
        onError={handleError}
        onCancel={handleCancel}
        onResetMFARequested={handleResetMFARequested}
      />
    );
  });

const launchOTPVerificationModalForLogin = username =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    const handleSubmitOTP = totp => httpService.verifyTOTP({ totp });

    const handleSuccess = res => {
      closeModal();
      resolve(res);
    };

    const handleError = err => {
      closeModal();
      reject(err);
    };

    const handleCancel = () => {
      closeModal();
      reject(new Error(ERROR.otp_verification_error));
    };

    const handleResetMFARequested = async () => {
      closeModal();
      reject(new Error(ERROR.reset_mfa_request_sent));
    };

    return (
      <OTPVerificationModal
        username={username}
        onSubmitOTP={handleSubmitOTP}
        onSuccess={handleSuccess}
        onError={handleError}
        onCancel={handleCancel}
        onResetMFARequested={handleResetMFARequested}
      />
    );
  });

const launchOTPVerificationModalForForgetPassword = username =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    const handleSubmitOTP = totp =>
      httpService.forgetPassword({ username, totp });

    const handleSuccess = () => {
      closeModal();
      resolve({
        kind: ForgetPasswordResponseKind.SUCCESS
      });
    };

    const handleError = err => {
      closeModal();
      reject(err);
    };

    const handleCancel = () => {
      closeModal();
      reject(new Error(ERROR.otp_verification_error));
    };

    const handleResetMFARequested = () => {
      closeModal();
      resolve({
        kind: ForgetPasswordResponseKind.RESET_MFA_REQUEST_SENT
      });
    };

    return (
      <OTPVerificationModal
        username={username}
        onSubmitOTP={handleSubmitOTP}
        onSuccess={handleSuccess}
        onError={handleError}
        onCancel={handleCancel}
        onResetMFARequested={handleResetMFARequested}
      />
    );
  });

const launchOTPVerificationModalForResetPassword = (token, password) =>
  modalService.launchModal(({ resolve, reject, closeModal }) => {
    const handleSubmitOTP = totp =>
      httpService.resetPassword(token, { password, totp });

    const handleSuccess = () => {
      closeModal();
      resolve();
    };

    const handleError = err => {
      closeModal();
      reject(err);
    };

    const handleCancel = () => {
      closeModal();
      reject(new Error(ERROR.otp_verification_error));
    };

    return (
      <OTPVerificationModal
        onSubmitOTP={handleSubmitOTP}
        onSuccess={handleSuccess}
        onError={handleError}
        onCancel={handleCancel}
      />
    );
  });

export const mfaService = {
  launchSetupMFAModal,
  launchAddMFAResetRequestModal,
  launchOTPVerificationModalForUpdatePassword,
  launchOTPVerificationModalForLogin,
  launchOTPVerificationModalForForgetPassword,
  launchOTPVerificationModalForResetPassword
};

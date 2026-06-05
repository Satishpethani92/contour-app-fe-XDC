import React, { useState } from 'react';

import { httpService, loadingService } from '../../../services';

import ConfirmResetMFAContainer from './ConfirmResetMFAContainer';
import RequestResetMFAContainer from './RequestResetMFAContainer';

const AddMFAResetRequestModal = ({ users, onClose, mfaResetRequestList }) => {
  const [isPendingConfirmation, setIsPendingConfirmation] = useState(false);
  const [targetUser, setTargetUser] = useState();
  const [error, setError] = useState(null);
  const [currentUsers, setCurrentUsers] = useState(users);

  const handleUserSelect = user => {
    setTargetUser(user);
    setIsPendingConfirmation(true);
  };

  const requestResetMFA = async () => {
    loadingService.show();

    try {
      await httpService.requestResetMFAByAdmin(targetUser.id);
      const newUsers = currentUsers.filter(user => user.id !== targetUser.id);
      setCurrentUsers(newUsers);
    } catch (err) {
      setError(err.message);
    }
    setIsPendingConfirmation(false);
    setTargetUser(null);

    loadingService.hide();
  };

  const cancelConfirmation = () => {
    setTargetUser(null);
    setIsPendingConfirmation(false);
  };

  return (
    <>
      {isPendingConfirmation ? (
        <ConfirmResetMFAContainer
          user={targetUser}
          error={error}
          onConfirm={requestResetMFA}
          onCancel={cancelConfirmation}
        />
      ) : (
        <RequestResetMFAContainer
          users={currentUsers}
          mfaResetRequestList={mfaResetRequestList}
          onUserSelect={handleUserSelect}
          onClose={onClose}
        />
      )}
    </>
  );
};

export default AddMFAResetRequestModal;

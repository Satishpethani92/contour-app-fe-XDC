import { userService } from '../../../../../../app/services';

import { SHARED_MAILBOX_REQUEST_TYPES } from './constants';

export const checkIsRequester = requestedBy =>
  requestedBy === userService.getScopedId();

export const getConfirmationMessage = (requestType, isApproved) => {
  let message = '';
  switch (requestType) {
    case SHARED_MAILBOX_REQUEST_TYPES.ADD:
      message = isApproved
        ? 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmApproveAdd'
        : 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmRejectAdd';
      break;
    case SHARED_MAILBOX_REQUEST_TYPES.EDIT:
      message = isApproved
        ? 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmApproveEdit'
        : 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmRejectEdit';
      break;

    case SHARED_MAILBOX_REQUEST_TYPES.DELETE:
      message = isApproved
        ? 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmApproveDelete'
        : 'features.Settings.Shared.SharedMailbox.PendingRequest.message.confirmRejectDelete';
      break;
    default:
      break;
  }
  return message;
};

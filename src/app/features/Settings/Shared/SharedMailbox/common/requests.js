import { httpService } from '../../../../../services';

import { SHARED_MAILBOX_REQUEST_TYPES } from './constants';

const authorizeRequestMap = {
  approve: {
    [SHARED_MAILBOX_REQUEST_TYPES.ADD]: httpService.approveCreateSharedMailbox,
    [SHARED_MAILBOX_REQUEST_TYPES.EDIT]: httpService.approveEditSharedMailbox,
    [SHARED_MAILBOX_REQUEST_TYPES.DELETE]:
      httpService.approveDeleteSharedMailbox
  },
  reject: {
    [SHARED_MAILBOX_REQUEST_TYPES.ADD]: httpService.rejectCreateSharedMailbox,
    [SHARED_MAILBOX_REQUEST_TYPES.EDIT]: httpService.rejectEditSharedMailbox,
    [SHARED_MAILBOX_REQUEST_TYPES.DELETE]: httpService.rejectDeleteSharedMailbox
  }
};

export const approveRequest = ({ requestType, id }) => {
  let request = authorizeRequestMap['approve'][requestType];
  return request.bind(httpService)(id);
};

export const rejectRequest = ({ requestType, id }) => {
  let request = authorizeRequestMap['reject'][requestType];
  return request.bind(httpService)(id);
};

export const submitUserRequest = ({ requestType, id, payLoad }) => {
  switch (requestType) {
    case SHARED_MAILBOX_REQUEST_TYPES.ADD:
      return httpService.requestCreateSharedMailbox(payLoad);
    case SHARED_MAILBOX_REQUEST_TYPES.EDIT:
      return httpService.requestEditSharedMailbox(id, payLoad);
    case SHARED_MAILBOX_REQUEST_TYPES.DELETE:
      return httpService.requestDeleteSharedMailbox(id);
    default:
      return;
  }
};

export const SHARED_MAILBOX_STATUS = {
  ACTIVE: 'ACTIVE',
  PENDING_CREATION: 'PENDING_CREATION',
  PENDING_EDIT: 'PENDING_EDIT',
  PENDING_DELETION: 'PENDING_DELETION',
  REJECTED: 'REJECTED'
};

export const SHARED_MAILBOX_REQUEST_TYPES = {
  ADD: 'add',
  EDIT: 'edit',
  DELETE: 'delete'
};

export const ACTIONS = {
  ADD: 'common.button.add',
  EDIT: 'common.button.change',
  CANCEL: 'common.button.cancel',
  REMOVE: 'features.Settings.Shared.SharedMailbox.MailboxForm.removeAddress'
};

export const PENDING_REQUESTS_INFO_MAP = {
  [SHARED_MAILBOX_STATUS.PENDING_CREATION]:
    'features.Settings.Shared.SharedMailbox.MailboxForm.text.pendingAddContent',
  [SHARED_MAILBOX_STATUS.PENDING_EDIT]:
    'features.Settings.Shared.SharedMailbox.MailboxForm.text.pendingEditContent',
  [SHARED_MAILBOX_STATUS.PENDING_DELETION]:
    'features.Settings.Shared.SharedMailbox.MailboxForm.text.pendingDeleteContent'
};

export const PENDING_REQUESTS_HEADERS = {
  [SHARED_MAILBOX_REQUEST_TYPES.ADD]:
    'features.Settings.Shared.SharedMailbox.header.requestToAdd',
  [SHARED_MAILBOX_REQUEST_TYPES.EDIT]:
    'features.Settings.Shared.SharedMailbox.header.requestToEdit',
  [SHARED_MAILBOX_REQUEST_TYPES.DELETE]:
    'features.Settings.Shared.SharedMailbox.header.requestToDelete'
};

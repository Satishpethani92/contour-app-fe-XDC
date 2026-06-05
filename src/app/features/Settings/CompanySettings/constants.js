export const STATUS = {
  active: 'active',
  pending: 'pending',
  deactivated: 'deactivated',
  published: 'published'
};

export const ROLE_STATUS_TAB_OPTIONS = [
  {
    value: STATUS.pending,
    label: 'common.label.pending'
  },
  {
    value: STATUS.active,
    label: 'common.label.roles'
  }
];

export const APPROVAL_PROCESS_STATUS_TAB_OPTIONS = [
  {
    value: STATUS.pending,
    label: 'common.label.pending'
  },
  {
    value: STATUS.published,
    label: 'common.label.published'
  }
];

export const USER_STATUS_TAB_OPTIONS = [
  {
    value: STATUS.pending,
    label: 'common.label.pending'
  },
  {
    value: STATUS.active,
    label: 'common.label.members'
  }
];

export const USER_ROLE_CHANGE_STATUS = {
  ACTIVATED: 'ACTIVATED',
  DEACTIVATED: 'DEACTIVATED'
};

export const Approval_Process_status = {
  PendingCreation: 'PENDING_CREATION',
  Created: 'CREATED',
  PendingDeletion: 'PENDING_DELETION',
  Deleted: 'DELETED'
};

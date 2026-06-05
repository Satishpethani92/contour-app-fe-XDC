import React from 'react';
import { PRODUCT } from 'src/appv2/constant/Product';
import { Approval_Process_status } from '../constants';
import SVG from 'react-inlinesvg';

export const calculateTotalApprovals = steps => {
  let totalApprovals = 0;
  for (let i = 0; i < steps.length; i++) {
    totalApprovals += steps[i].minApprovals;
  }
  return totalApprovals;
};
export const ITEMS_PER_PAGE = 4;
export const CUURRENT_PAGE = 1;
export const getStatus = (status, t) => {
  switch (status) {
    case Approval_Process_status.Created:
      return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <SVG
            src="/assets/svgs/tick-on-solid-circle.svg"
            style={{ marginRight: '8px' }}
          />
          {t('common.label.active')}
        </div>
      );
    case Approval_Process_status.PendingCreation:
      return t('features.UserManagement.label.pendingCreationApproval');
    case Approval_Process_status.PendingDeletion:
      return t('features.UserManagement.label.pendingDeleteApproval');
    default:
      return t('common.label.default');
  }
};
export const convertTypeForUrl = type => {
  return type === PRODUCT.DC_IMPORT ? 'ImportDC' : 'ExportDC';
};

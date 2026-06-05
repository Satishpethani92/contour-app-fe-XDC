import React from 'react';

import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import {
  canCurrentUserAccessExportDC,
  canCurrentUserAccessImportDC
} from 'src/appv2/modules/user';

import { PRODUCT } from '../../constant/Product';
import { USER_TYPE } from '../../constant/User';
import { userService } from '../../../app/services';
import { ProductType } from 'src/types';

export const useDcListType = (): ProductType => {
  const { search } = useLocation();
  const queryParams = new URLSearchParams(search);
  const canAccessImportDC = useSelector(canCurrentUserAccessImportDC);
  const canAccessExportDC = useSelector(canCurrentUserAccessExportDC);

  if (canAccessImportDC && canAccessExportDC) {
    const userType = userService.userType as string;
    const defaultType = [USER_TYPE.beneficiary, USER_TYPE.adviser].includes(
      userType
    )
      ? PRODUCT.DC_EXPORT
      : PRODUCT.DC_IMPORT;
    return (queryParams.get('type') || defaultType) as ProductType;
  } else if (canAccessExportDC) {
    return PRODUCT.DC_EXPORT;
  } else {
    return PRODUCT.DC_IMPORT;
  }
};

export const withDcListType =
  (BaseComponent: React.ComponentClass) => (props: any) => {
    const type = useDcListType();
    return <BaseComponent type={type} {...props} />;
  };

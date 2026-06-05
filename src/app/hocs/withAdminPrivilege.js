import React from 'react';
import { useSelector } from 'react-redux';
import { Redirect } from 'react-router-dom';
import { isIdentityAdminSelector } from 'src/appv2/modules/user';
import { MainRoutes } from 'src/appv2/routes';

const withAdminPrivilege = WrappedComponent => {
  return function AdminPrivilege(props) {
    const hasAdminPrivilege = useSelector(isIdentityAdminSelector);

    return hasAdminPrivilege ? (
      <WrappedComponent {...props} />
    ) : (
      <Redirect to={MainRoutes.ERROR} />
    );
  };
};

export default withAdminPrivilege;

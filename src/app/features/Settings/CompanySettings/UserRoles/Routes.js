import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';

import UserRoleDetail from './UserRoleDetail';
import UserRoleList from './UserRoleList';

const UsersRoutes = () => {
  return (
    <Switch>
      <Route
        exact
        path="/ui/company/user-roles/role/create"
        component={() => <UserRoleDetail form="create" />}
      />
      <Route
        exact
        path="/ui/company/user-roles/role/:id/edit"
        component={() => <UserRoleDetail form="view:edit" />}
      />
      <Route
        exact
        path="/ui/company/user-roles/role/:id/edit-draft"
        component={() => <UserRoleDetail form="view:edit-draft" />}
      />
      <Route
        exact
        path="/ui/company/user-roles/role/:id"
        component={() => <UserRoleDetail form="view" />}
      />
      <Route
        exact
        path="/ui/company/user-roles/:status"
        component={UserRoleList}
      />
      <Route exact path="/ui/company/user-roles" component={UserRoleList} />
      <Redirect to="/ui/company/user-roles" />
    </Switch>
  );
};

export default UsersRoutes;

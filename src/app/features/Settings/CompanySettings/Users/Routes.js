import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';

import UserDetail from './UserDetail';
import UserList from './UserList';

const UsersRoutes = () => {
  return (
    <Switch>
      <Route
        exact
        path="/ui/company/users/user/create"
        component={() => <UserDetail form="create" />}
      />
      <Route
        exact
        path="/ui/company/users/user/:scope/:id/edit-draft"
        component={() => <UserDetail form="view:edit-draft" />}
      />
      <Route
        exact
        path="/ui/company/users/user/:scope/:id/edit"
        component={() => <UserDetail form="view:edit" />}
      />
      <Route
        exact
        path="/ui/company/users/user/:scope/:id"
        component={() => <UserDetail form="view" />}
      />
      <Route path="/ui/company/users/:status" component={UserList} />
      <Route path="/ui/company/users" component={UserList} />
      <Redirect to="/ui/company/users" />
    </Switch>
  );
};

export default UsersRoutes;

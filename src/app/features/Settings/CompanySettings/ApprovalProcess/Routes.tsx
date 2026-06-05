import React from 'react';
import { Switch, Route, Redirect } from 'react-router-dom';
import ApprovalProcessImportDC from './Import';
import ApprovalProcessExportDC from './Export';
import BASE_PATH from 'src/appv2/constant/BasePath';
import CreateApprovalProcess from './CreateApprovalProcess/CreateApprovalProcess';
import ApprovalProcessView from './ApprovalProcessView';

const ApprovalProcessRoutes = () => {
  return (
    <Switch>
      <Route
        exact
        path={'/ui/company/approval-process/create'}
        component={() => <CreateApprovalProcess form="create" />}
      />
      <Route
        exact
        path={'/ui/company/approval-process/view/:id'}
        component={() => <ApprovalProcessView form="view" />}
      />
      <Route
        exact
        path={'/ui/company/approval-process/ImportDc/:status'}
        component={ApprovalProcessImportDC}
      />
      <Route
        exact
        path="/ui/company/approval-process/ImportDc"
        component={ApprovalProcessImportDC}
      />
      <Route
        exact
        path={'/ui/company/approval-process/ExportDc/:status'}
        component={ApprovalProcessExportDC}
      />
      <Route
        exact
        path={'/ui/company/approval-process/ExportDc'}
        component={ApprovalProcessExportDC}
      />
      <Redirect to={BASE_PATH.approvalProcessImportDC} />
    </Switch>
  );
};

export default ApprovalProcessRoutes;

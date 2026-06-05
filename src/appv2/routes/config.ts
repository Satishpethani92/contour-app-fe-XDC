import { lazy } from 'react';
import { AMENDMENT_STATUS } from 'src/app/constant/DCAmendment';
import { UserParty } from 'src/types';

// Possible entry components to load immediately,
// reduce waiting time on cold start.
import Login from 'src/appv2/features/Login';
import LcList from 'src/appv2/features/DcList';
import NodeAdmin from 'src/appv2/features/NodeAdmin';
import Error from 'src/appv2/features/Error';

import { MainRoutes, DCRoutes, UiBoleroRoutes } from './routes';
import { AppRouteProps } from './AppRoute';

const LetterOfCredit = lazy(() => import('src/appv2/features/LetterOfCredit'));

const ForgetPassword = lazy(
  () => import('src/appv2/features/Login/features/ForgetPassword')
);
const ResetPassword = lazy(
  () => import('src/appv2/features/Login/features/ResetPassword')
);
const ActivateUser = lazy(
  () => import('src/appv2/features/Login/features/ActivateUser')
);

const AccountSettings = lazy(
  () => import('Voltron/features/Settings/AccountSettings')
);

const CompanySettings = lazy(
  () => import('Voltron/features/Settings/CompanySettings')
);

const TemplatesManagement = lazy(
  () => import('Voltron/features/DCApplication/Template/TemplatesManagement')
);

const TemplateForm = lazy(
  () => import('Voltron/features/DCApplication/Template/TemplateForm')
);
const ApplicantCreateLcApp = lazy(
  () => import('Voltron/features/DCApplication/ApplicantCreateLcApp')
);

const ApplicantCreateDCMainPage = lazy(
  () => import('Voltron/features/DCApplication/ApplicantCreateDCMainPage')
);

const DPHigherComponent = lazy(
  () => import('Voltron/features/DP/DPHigherComponent')
);

const ViewLc = lazy(() => import('Containers/Common/ViewLc'));
const AmendLc = lazy(() => import('Containers/Common/AmendLc'));

const BoleroDetailView = lazy(
  () => import('Voltron/features/DP/components/Bolero/BoleroDetailView')
);

export const appRoutesConfig: AppRouteProps[] = [
  {
    path: [MainRoutes.LOGIN, MainRoutes.NODE_ADMIN_LOGIN],
    exact: true,
    isRoutePrivate: false,
    component: Login
  },
  {
    path: MainRoutes.FORGOT_PASSWORD,
    exact: true,
    isRoutePrivate: false,
    component: ForgetPassword
  },
  {
    path: MainRoutes.RESET_PASSWORD_TYPE,
    exact: true,
    isRoutePrivate: false,
    component: ResetPassword
  },
  {
    path: MainRoutes.ON_BOARD,
    exact: true,
    isRoutePrivate: false,
    component: ActivateUser
  },
  {
    path: MainRoutes.ACCOUNT_SETTINGS,
    exact: false,
    component: AccountSettings,
    isRoutePrivate: true
  },
  {
    path: MainRoutes.COMPANY_SETTINGS,
    exact: false,
    component: CompanySettings,
    isRoutePrivate: true
  },
  {
    path: MainRoutes.LC_LISTS,
    exact: true,
    component: LcList,
    isRoutePrivate: true
  },
  {
    path: MainRoutes.LETTER_OF_CREDIT,
    component: LetterOfCredit,
    isRoutePrivate: true
  },
  {
    path: MainRoutes.NODE_ADMIN,
    isRoutePrivate: true,
    component: NodeAdmin
  },
  {
    path: MainRoutes.ERROR,
    component: Error
  }
];

export const boleroRoutesConfig: AppRouteProps[] = [
  {
    path: UiBoleroRoutes.DETAILS,
    exact: true,
    component: BoleroDetailView,
    isRoutePrivate: true
  }
];

export const DCRoutesConfig: AppRouteProps[] = [
  {
    path: DCRoutes.MANAGE_TEMPLATES,
    exact: true,
    component: TemplatesManagement,
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: DCRoutes.CREATE_TEMPLATE,
    exact: true,
    component: TemplateForm,
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: DCRoutes.EDIT_TEMPLATE,
    exact: true,
    component: TemplateForm,
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: DCRoutes.CREATE_APPLICANT_LC,
    exact: true,
    component: ApplicantCreateLcApp,
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: DCRoutes.CREATE_APPLICANT_DC_MAIN,
    exact: true,
    component: ApplicantCreateDCMainPage,
    isRoutePrivate: true,
    allowedRoles: [UserParty.applicant]
  },
  {
    path: DCRoutes.VIEW_DRAFT_LC,
    exact: true,
    component: ViewLc,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.AMEND_LC,
    exact: true,
    component: AmendLc,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.AMEND_REVIEWED_LC,
    exact: true,
    component: AmendLc,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.AMEND_PROPOSED_LC,
    exact: true,
    component: AmendLc,
    form: AMENDMENT_STATUS.PROPOSAL.formName,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.VIEW_TYPED_LC,
    exact: true,
    component: ViewLc,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.VIEW_TYPED_DRAFT_LC,
    exact: true,
    component: ViewLc,
    isRoutePrivate: true
  },
  {
    path: DCRoutes.VIEW_PERMITTED_LC,
    exact: true,
    component: DPHigherComponent,
    isRoutePrivate: true
  }
];

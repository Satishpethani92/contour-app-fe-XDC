/**
 * @description: list of URLs references by BE, verify before remove.
 *
 * /ui/onboard
 * /ui/password/forget
 * /ui/requests/lc/$appLinId
 * /ui/requests/lc/$appLinId/$p2pLinId/dp-view
 * /ui/requests/lc-amend/$appLinId
 * /ui/requests/lcapp/$appLinId
 * /ui/requests/$appLinId/$locLinId/dp-view/$locLinId
 * /ui/reset-password
 * /ui/reset-account
 * /ui/bolero/detail?bolLinearId=$linearId
 */

import { pathParamUUID } from 'src/router';

export const MainRoutes = {
  HOME: '/',
  LOGIN: '/ui/login',
  FORGOT_PASSWORD: '/ui/password/forget',
  RESET_PASSWORD_TYPE: '/ui/reset-:type(password|account)/:token',
  ON_BOARD: '/ui/onboard/:token',
  ACCOUNT_SETTINGS: '/ui/account',
  COMPANY_SETTINGS: '/ui/company',
  LC_LISTS: '/ui/request/lclist',
  GUARANTEE: '/ui/guarantee',
  LETTER_OF_CREDIT: `/ui/loc/${pathParamUUID('id', true)}`,
  NODE_ADMIN: '/ui/nodeadmin',
  NODE_ADMIN_LOGIN: '/ui/nodeadmin/login',
  UI_REQUESTS: '/ui/requests',
  UI_BOLERO: '/ui/bolero',
  ERROR: '/ui/error'
} as const;

export const DCRoutes = {
  MANAGE_TEMPLATES: '/templates',
  CREATE_TEMPLATE: '/template/create',
  EDIT_TEMPLATE: '/template/edit',
  CREATE_APPLICANT_LC: '/create/lc',
  CREATE_APPLICANT_DC_MAIN: '/create',
  VIEW_DRAFT_LC: '/draft/:draftId',
  AMEND_LC: '/lc-amend/:id',
  AMEND_REVIEWED_LC: '/lc-amend/:id/review',
  AMEND_PROPOSED_LC: '/lc-amend/:id/propose',
  VIEW_TYPED_LC: '/:type/:id',
  VIEW_TYPED_DRAFT_LC: '/:type/:id/draft/:draftId',
  VIEW_PERMITTED_LC: '/lc/:lcAppId/dps/:permittedToDC'
} as const;

export const UiBoleroRoutes = {
  DETAILS: '/details'
} as const;

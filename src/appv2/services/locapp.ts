import {
  DataWrapper,
  LOCApplicationState,
  LOCApplicationStatePost,
  PaginationResponse,
  WorkflowResultPayload
} from 'src/types';
import makeUrlBuilder from '../utils/url';
import http from './http';

const locAppUrl = makeUrlBuilder`/locapp${'part1'}${'part2'}${'part3'}${`part4`}`;

export const getLocApplicationWithDraft = (id: string) =>
  http.get<DataWrapper<LOCApplicationState>>(
    locAppUrl({ part1: '/andOrDraft', part2: `/${id}` })
  );

/**
 * @desctiption
 * `andOrDraft/history` is not optimised,
 * avoid using this api unless no choice.
 */
export const getLocApplicationWithDraftHistory = (id: string) =>
  http.get<PaginationResponse<DataWrapper<LOCApplicationState>>>(
    locAppUrl({
      part1: '/andOrDraft',
      part2: `/${id}`,
      part3: '/history'
    }),
    { params: { page: 1, size: 100 } }
  );

export const applyLocApplication = (
  payload: LOCApplicationStatePost,
  bypass?: boolean
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({ part1: '/apply', part2: bypass ? '/bypass' : '' }),
    { data: payload }
  );

export const updateLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost,
  bypass?: boolean
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/update',
      part2: bypass ? '/bypass' : '',
      part3: `/${ref}`
    }),
    { data: payload }
  );

export const cancelLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({ part1: '/cancel', part2: `/${ref}` }),
    { data: payload }
  );

export const issuerApproveLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({ part1: '/issuer', part2: '/approve', part3: `/${ref}` }),
    { data: payload }
  );

export const issuerMarkAsIssuedLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({ part1: '/issuer', part2: '/markAsIssued', part3: `/${ref}` }),
    { data: payload }
  );

export const issuerRejectLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({ part1: '/issuer', part2: '/reject', part3: `/${ref}` }),
    { data: payload }
  );

export const confirmerAdviseLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost,
  confirm?: boolean
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/requestedConfirmationParty',
      part2: '/advise',
      part3: `/${ref}`,
      part4: `/${confirm ? 'withConfirmation' : 'withoutConfirmation'}`
    }),
    { data: payload }
  );

export const confirmerRejectLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/requestedConfirmationParty',
      part2: '/reject',
      part3: `/${ref}`
    }),
    { data: payload }
  );

export const nominaterApproveLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/availableWithBank',
      part2: '/approve',
      part3: `/${ref}`
    }),
    { data: payload }
  );

export const nominaterRejectLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/availableWithBank',
      part2: '/reject',
      part3: `/${ref}`
    }),
    { data: payload }
  );

export const adviserApproveLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/advisingBank',
      part2: '/approve',
      part3: `/${ref}`
    }),
    { data: payload }
  );

export const adviserRejectLocApplication = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAppUrl({
      part1: '/advisingBank',
      part2: '/reject',
      part3: `/${ref}`
    }),
    { data: payload }
  );

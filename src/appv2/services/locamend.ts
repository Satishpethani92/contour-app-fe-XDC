import {
  ActivityLogResponse,
  DataWrapper,
  LOCAmendmentState,
  LocAmendmentStateMarkAsIssued,
  LOCApplicationStatePost,
  PaginationResponse,
  WorkflowResultPayload
} from 'src/types';
import makeUrlBuilder from '../utils/url';
import http from './http';

const locAmendUrl = makeUrlBuilder`/locamend${'part1'}${'part2'}${'part3'}${`part4`}`;

/**
 * @desctiption
 * `andOrDraft/history` is not optimised,
 * avoid using this api unless no choice.
 */
export const getAmendmentWithDraftHistory = (id: string) =>
  http.get<PaginationResponse<DataWrapper<LOCAmendmentState>>>(
    locAmendUrl({ part1: '/andOrDraft', part2: `/${id}`, part3: '/history' })
  );

export const proposeAmendmentToApplicant = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.post<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/proposal',
      part2: `/${id}`
    }),
    { data: payload }
  );

export const proposeAmendmentToBeneficiary = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.post<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/applicant/proposal',
      part2: `/${id}`,
      part3: '/to/beneficiary'
    }),
    { data: payload }
  );

export const proposeAmendmentToIssuer = (
  id: string,
  payload: LOCApplicationStatePost
) =>
  http.post<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/applicant/proposal',
      part2: `/${id}`,
      part3: '/to/issuer'
    }),
    { data: payload }
  );

export const editAmendmentToBeneficiary = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/applicant/negotiation',
      part2: `/${ref}`,
      part3: '/edit/to/beneficiary'
    }),
    { data: payload }
  );

export const editAmendmentToIssuer = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/applicant/negotiation',
      part2: `/${ref}`,
      part3: '/edit/to/issuer'
    }),
    { data: payload }
  );

export const editAmendmentToApplicant = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/negotiation',
      part2: `/${ref}`,
      part3: '/edit'
    }),
    { data: payload }
  );

export const applicantRejectAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/applicant/negotiation',
      part2: `/${ref}`,
      part3: '/reject'
    }),
    { data: payload }
  );

export const beneficiaryAcceptAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/negotiation',
      part2: `/${ref}`,
      part3: '/accept'
    }),
    { data: payload }
  );

export const beneficiaryRejectAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/negotiation',
      part2: `/${ref}`,
      part3: '/reject'
    }),
    { data: payload }
  );

export const issuerReturnAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/issuer/endorsement',
      part2: `/${ref}`,
      part3: '/return'
    }),
    { data: payload }
  );

export const bankEndorseAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/bank/endorsement',
      part2: `/${ref}`,
      part3: '/accept'
    }),
    { data: payload }
  );

export const issuerMarkAsIssuedAmendment = (
  ref: string,
  payload: LocAmendmentStateMarkAsIssued
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({ part1: '/issuer', part2: '/markAsIssued', part3: `/${ref}` }),
    { data: payload }
  );

export const bankRejectAmendment = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/bank/endorsement',
      part2: `/${ref}`,
      part3: '/reject'
    }),
    { data: payload }
  );

export const beneficiaryAcceptConclusion = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/conclusion',
      part2: `/${ref}`,
      part3: '/accept'
    }),
    { data: payload }
  );

export const beneficiaryRejectConclusion = (
  ref: string,
  payload: LOCApplicationStatePost
) =>
  http.put<WorkflowResultPayload>(
    locAmendUrl({
      part1: '/beneficiary/conclusion',
      part2: `/${ref}`,
      part3: '/reject'
    }),
    { data: payload }
  );

export const getAmendmentActivityLog = (id: string) => {
  return http.get<ActivityLogResponse[]>(
    locAmendUrl({
      part1: '/linearId',
      part2: `/${id}`,
      part3: '/history/entries'
    })
  );
};

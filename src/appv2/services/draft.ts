import {
  BackendApiException,
  WorkflowResultPayload,
  DraftWorkflowStatus
} from 'src/types';
import { makeUrlBuilder } from 'src/appv2/utils/url';
import httpService from './http';

const draftUrl = makeUrlBuilder`/draft/${'id'}`;

const draftActionUrl = makeUrlBuilder`/approval-process/${'draftAction'}/${'id'}`;
const draftActionUrlExecute = makeUrlBuilder`/draft/${'draftAction'}/${'id'}`;

const draftExecuteStatusUrl = makeUrlBuilder`/draft/execute/{{id}}/status`;

export const executeDraft = (workflowResult: WorkflowResultPayload) =>
  httpService.post<WorkflowResultPayload>(
    draftActionUrlExecute({ ...workflowResult, draftAction: 'execute' }),
    undefined
  );

export const getExecuteDraftStatus = (id: string) =>
  httpService.get<WorkflowResultPayload>(draftExecuteStatusUrl(), {
    pathParams: {
      id
    }
  });

export const handleAsyncWorkflow = (
  workflow: WorkflowResultPayload
): Promise<WorkflowResultPayload> =>
  workflow.status === DraftWorkflowStatus.ReadyForExecution
    ? executeDraft(workflow)
    : Promise.resolve(workflow);

export const respondToDraftApprove = (
  id: string,
  { reject = false, comment }: { reject?: boolean; comment?: string } = {}
) =>
  httpService.post<WorkflowResultPayload>(
    draftActionUrl({ id, draftAction: 'approve' }),
    { data: { reject, draftComment: comment ? { comment } : undefined } }
  );

export const respondToDraftReject = (
  id: string,
  { reject = false, comment }: { reject?: boolean; comment?: string } = {}
) =>
  httpService.post<WorkflowResultPayload>(
    draftActionUrl({ id, draftAction: 'reject' }),
    { data: { reject, draftComment: comment ? { comment } : undefined } }
  );

export const updateDraft = <
  T = { args: any; draftComment?: { comment: string } }
>(
  id: string,
  data: T
) => httpService.put<WorkflowResultPayload>(draftUrl({ id }), { data });

export const deleteDraft = (id: string) =>
  httpService.delete<BackendApiException>(draftUrl({ id }));

import { AsyncWorkflowStatusType, DraftWorkflowStatusType } from './enum';

/** @deprecated moved to enum */
export type WorkflowStatus = DraftWorkflowStatusType;

export type WorkflowStage = 'applyForLOC' | 'applyForLOCBypassBeneficiary';

export interface WorkflowResultPayload {
  createdAt: string;
  id: string;
  reason: string;
  status: DraftWorkflowStatusType;
  workflowStage: WorkflowStage;
}

export type AsynWorkflowStatusSummary = {
  status: AsyncWorkflowStatusType | null;
  failed: boolean;
  pending: boolean;
  draftId: string;
  recordedAt: number;
  uuid?: string | null;
};

export type FullAsyncWorkflowStatusSummary = {
  locApp: AsynWorkflowStatusSummary | null;
  loc: AsynWorkflowStatusSummary | null;
  amendments: AsynWorkflowStatusSummary[] | null;
  presentations: AsynWorkflowStatusSummary[] | null;
};

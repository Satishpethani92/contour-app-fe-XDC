import {
  Attachment,
  Identity,
  MailingTypeType,
  TransferModeType,
  DataWrapper,
  DemandPresentationState,
  Nullable,
  DemandPresentationDraftArgs,
  DemandPresentationDraftForwardArgs,
  DemandPresentationDraftSetMaturityDateArgs,
  DemandPresentationDraftReturnArgs,
  WorkflowResultPayload,
  ActivityLogResponse,
  DocumentSourceType,
  ExportDCInstructionsProperties,
  InvoicePayload,
  DocumentsOfAttachment,
  AttachmentWithSubType
} from 'src/types';
import { makeUrlBuilder } from 'src/appv2/utils/url';
import http from './http';

type ElectronicDocument = {
  attachments: Attachment[];
  billOfLadingID: string;
  shipmentDate: string;
  mailingType: MailingTypeType;
  portDischarge: string | null;
  portLoading: string | null;
};

type PhysicalDocument = {
  attachments: Attachment[];
  documentMailingType: MailingTypeType;
  transferMode?: TransferModeType;
  transferReference?: string;
};

type BillOfLading = {
  attachments: Attachment[];
  boleroDocument: string | null;
  boleroProps: any;
  endorsee: string | null;
  endorsementType: string | null;
  owner: Identity;
  props: Omit<ElectronicDocument, 'attachments'>;
};

export type PresentationWipResponse = {
  amountDrawn?: string;
  appLinId: string;
  billOfLading?: BillOfLading;
  certOfOrigin?: Partial<DocumentsOfAttachment>;
  comment: string;
  documentsSource?: DocumentSourceType;
  exportDCInstructions: ExportDCInstructionsProperties;
  invoice: InvoicePayload;
  locRef: string;
  otherDocs: Record<string, DocumentsOfAttachment<AttachmentWithSubType>>;
  otherTransportDoc: ElectronicDocument | PhysicalDocument;
  presentThrough: Identity | null;
  presentTo: Identity;
  presentationDate: number;
  timezoneId: string;
};

const PATH = '/dp';
const submitWipUrl = makeUrlBuilder`${PATH}/submit/wip/${'id'}`;
const andOrDraftUrl = makeUrlBuilder`${PATH}/andOrDraft/${'id'}`;
const historyUrl = makeUrlBuilder`${PATH}/linearId/${'id'}/history`;
const bankUrl = makeUrlBuilder`${PATH}/bank/${'action'}/${'id'}`;
const issuerUrl = makeUrlBuilder`${PATH}/issuer/${'action'}/${'id'}`;
const draftUrl = makeUrlBuilder`/draft/${'id'}`;

export const getPresentationWip = (id: string) => {
  return http.get<DemandPresentationDraftArgs>(submitWipUrl({ id }));
};

export const deletePresentationWip = (id: string) => {
  return http.delete<DemandPresentationDraftArgs>(submitWipUrl({ id }));
};

export const savePresentationAsDraft = (
  id: string,
  payload: { data: SavePresentationPayload['args'] }
) => {
  return http.put(submitWipUrl({ id }), payload);
};

export const getPresentationOrDraft = (id: string) => {
  return http.get<DataWrapper<DemandPresentationState>>(andOrDraftUrl({ id }));
};

export const getPresentationHistory = (id: string) => {
  return http.get<DataWrapper<DemandPresentationState>[]>(historyUrl({ id }));
};

export const getPresentationActivityLog = (id: string) => {
  return http.get<ActivityLogResponse[]>(`${historyUrl({ id })}/entries`);
};

export type SavePresentationPayload = {
  args: Partial<DemandPresentationDraftArgs>;
  draftComment?: Nullable<{ comment: string }>;
  prevDraftId?: Nullable<string>;
};

export const savePresentation = (payload: {
  data: SavePresentationPayload;
}): Promise<WorkflowResultPayload> => {
  return http.put('dp/submit', payload);
};

export const resubmitPresentation = (
  ref: string,
  payload: {
    data: SavePresentationPayload;
  }
): Promise<WorkflowResultPayload> => {
  return http.put<WorkflowResultPayload>(`dp/resubmit/${ref}`, payload);
};

export const returnPresentation = (
  id: string,
  args: DemandPresentationDraftReturnArgs,
  comment?: string
) =>
  http.put<WorkflowResultPayload>(bankUrl({ id, action: 'return' }), {
    data: { args, draftComment: comment ? { comment } : null }
  });

export const forwardPresentation = (
  id: string,
  args: DemandPresentationDraftForwardArgs,
  comment?: string
) =>
  http.put<WorkflowResultPayload>(bankUrl({ id, action: 'forward' }), {
    data: { args, draftComment: comment ? { comment } : null }
  });

export const acceptPresentation = (id: string, comment?: string) =>
  http.put<WorkflowResultPayload>(
    issuerUrl({ id, action: 'acceptPresentation' }),
    {
      data: { args: {}, draftComment: comment ? { comment } : null }
    }
  );

export const reAcceptPresentation = (id: string, comment?: string) =>
  http.put<WorkflowResultPayload>(draftUrl({ id }), {
    data: { args: {}, draftComment: comment ? { comment } : null }
  });

export const setMaturityDate = (
  id: string,
  args: DemandPresentationDraftSetMaturityDateArgs,
  comment?: string
) =>
  http.put<WorkflowResultPayload>(
    issuerUrl({ id, action: 'setPaymentDueDate' }),
    {
      data: { args, draftComment: comment ? { comment } : null }
    }
  );

export const releasePresentation = (
  id: string,
  args: Pick<
    DemandPresentationDraftForwardArgs,
    'comment' | 'outsideTransferUpdate'
  >,
  comment?: string
) =>
  http.put<WorkflowResultPayload>(
    issuerUrl({ id, action: 'releaseDocuments' }),
    {
      data: { args, draftComment: comment ? { comment } : null }
    }
  );

export const setMaturityDateAndReleasePresentation = (
  id: string,
  args: DemandPresentationDraftSetMaturityDateArgs &
    Pick<
      DemandPresentationDraftForwardArgs,
      'comment' | 'outsideTransferUpdate'
    >,
  comment?: string
) =>
  http.put<WorkflowResultPayload>(
    issuerUrl({ id, action: 'setPaymentDueDateAndReleaseDoc' }),
    {
      data: { args, draftComment: comment ? { comment } : null }
    }
  );

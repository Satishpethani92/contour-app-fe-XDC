import { PayloadAction } from '@reduxjs/toolkit';
import {
  AsynWorkflowStatusSummary,
  DataWrapper,
  DemandPresentationDraftArgs,
  DemandPresentationState,
  LOCAmendmentState,
  LOCApplicationAggregated,
  LOCState,
  Nullable,
  Parties
} from 'src/types';

export const IDENTIFIER = 'LetterOfCredit';

export type FetchLocByIdParams = {
  id: string;
  productAccess: string;
};

export type LetterOfCreditStateObjectUI = {
  id: string;
  index: number;
  status: Nullable<string>;
  substatus: Nullable<string>;
  hasPartyAction?: boolean;
  hasAction: Nullable<boolean>;
  draftId: Nullable<string>;
  draftStatus: Nullable<string | boolean>;
  drafting: boolean;
  lastUpdatedTime?: Nullable<number>;
  lastUpdatedTimezone?: Nullable<string>;
  amountDrawn: Nullable<string>;
  request: Nullable<AsynWorkflowStatusSummary>;
  terminated?: boolean;
  issued?: boolean;
  isDiscarded?: boolean;
  isContourApply?: boolean;
};

export type IncompatibleVersionModalProps = {
  parties: string[];
};

export type LetterOfCreditState = {
  version: string;
  entity: LOCApplicationAggregated;
  originalLoc: Nullable<DataWrapper<LOCState>>;
  latestLoc: DataWrapper<LOCState>;
  amendments: DataWrapper<LOCAmendmentState>[];
  presentations: DataWrapper<DemandPresentationState>[];
  savedPresentationDraft: Nullable<DemandPresentationDraftArgs>;
  savedPresentationDraftUI: Nullable<LetterOfCreditStateObjectUI>;
  latestUI: Nullable<LetterOfCreditStateObjectUI>;
  originalUI: Nullable<LetterOfCreditStateObjectUI>;
  amendmentsUI: LetterOfCreditStateObjectUI[];
  presentationsUI: LetterOfCreditStateObjectUI[];
  partiesInLoc: Parties;
  cancellable: Nullable<string>;
  ready: boolean;
  incompatibleVersionModalProps?: IncompatibleVersionModalProps;
};

export type LetterOfCreditSliceState = {
  [IDENTIFIER]: LetterOfCreditState;
};

export type LetterOfCreditAction = PayloadAction<Partial<LetterOfCreditState>>;
export type LetterOfCreditOriginalAction = PayloadAction<
  Partial<{
    raw: DataWrapper<LOCState>;
    ui: LetterOfCreditStateObjectUI;
  }>
>;
export type LetterOfCreditAmendmentsAction = PayloadAction<
  Partial<{
    raw: DataWrapper<LOCAmendmentState>[];
    ui: LetterOfCreditStateObjectUI[];
  }>
>;
export type LetterOfCreditPresentationsAction = PayloadAction<
  Partial<{
    raw: DataWrapper<DemandPresentationState>[];
    ui: LetterOfCreditStateObjectUI[];
  }>
>;

export type LetterOfCreditSavedPresentationAction = PayloadAction<
  Partial<
    | {
        raw: DemandPresentationDraftArgs;
        ui: LetterOfCreditStateObjectUI;
      }
    | undefined
  >
>;

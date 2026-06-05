import { CountStatus } from 'src/appv2/features/DcList/utils/countStatus';
import { DP_STATUS } from '../../../app/constant/DP';
import {
  DataWrapper,
  DemandPresentationState,
  DraftStatusType,
  UserPartyType,
  Values
} from 'src/types';

export type DpStatus = {
  status: Values<typeof DP_STATUS>;
  hasPartyAction?: boolean;
  currentHolderRole?: UserPartyType;
  draftStatus?: DraftStatusType;
  dp?: DataWrapper<DemandPresentationState>;
  hasAction?: boolean;
  draftId?: string;
  lastUpdatedTime?: number;
  amountDrawn?: string;
  applicantWaivedDiscrepancies?: boolean;
  hasFreshDraft?: boolean;
  numberOfRecords?: number;
  statusForMultipleRecords?: string;
  statusCount?: CountStatus;
};

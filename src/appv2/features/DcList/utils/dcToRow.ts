import { get, last } from 'lodash';
import { LC_DESCRIPTIVE_STATUS } from 'src/appv2/constant/DCApplication';
import { DP_STATUS } from '../../../../app/constant/DP';
import { USER_ROLE } from '../../../constant/User';
import { userService } from 'src/app/services/user.service';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { locAppIsContourApply } from 'src/appv2/utils/api/locApplicationState';
import { locIsAmendAndPresentAble } from 'src/appv2/utils/api/locAggregated';
import { getFullPendingAsyncStates } from 'src/appv2/utils/api/asyncWorkflow';
import {
  areExternalPartiesPresent,
  currentRoleFromLcParties
} from 'src/appv2/utils/api/utils';
import { getLocAmendStatus } from './amend';
import { LcStatus, getLcStatus } from './getLcStatus';
import { getDpStatus } from './dp';
import { findFirstActableLocAmendActionObj } from './findFirstActableLocAmendActionObj';
import { propsPartiesMembership } from 'src/appv2/utils/api/stateProperties';
import { membershipDisplayName } from 'src/appv2/utils/api/membership';
import {
  AmendmentStatusMap,
  DataWrapper,
  DemandPresentationState,
  FullAsyncWorkflowStatusSummary,
  LOCAmendmentState,
  LOCApplicationAggregated,
  StateProperties,
  UserPartyType
} from 'src/types';
import { DpStatus } from 'src/appv2/features/DcList/DpStatus';
import { CountStatus } from './countStatus';

const getLcProps = (
  dc: LOCApplicationAggregated,
  currentUser: any
): StateProperties | undefined => {
  if (get(dc, 'locApp.drafts[0].action.args.waiverProps')) {
    return get(dc, 'locApp.drafts[0].action.args.waiverProps');
  } else if (get(dc, 'locApp._data.props')) {
    return get(dc, 'locApp._data.props');
  } else if (get(dc, 'locApp.drafts[0].action.args.props')) {
    return get(dc, 'locApp.drafts[0].action.args.props');
  } else if (get(dc, 'locAmend', []).length > 0) {
    const firstDcAmendment = findFirstActableLocAmendActionObj(
      dc.locAmend,
      dc.currentApprovers,
      currentUser,
      dc
    ).locAmend;
    return (
      get(firstDcAmendment, '_data.props') ||
      get(firstDcAmendment, 'drafts[0].action.args.props')
    );
  } else {
    return last(dc.locList)?._data?.props;
  }
};

const getLcRef = (lcProps: StateProperties) => {
  const userRole = currentRoleFromLcParties(
    userService.getIdentity() as string,
    lcProps?.parties
  );

  switch (userRole) {
    case USER_ROLE.applicant:
      return lcProps?.issuedLCRef;
    case USER_ROLE.beneficiary:
      return lcProps?.advisedLCRef;
    case USER_ROLE.issuingBank:
      return lcProps?.issuedLCRef;
    case USER_ROLE.confirmingBank:
      return lcProps?.confirmedLCRef;
    case USER_ROLE.availableWithBank:
      return lcProps?.availableWithLCRef;
    case USER_ROLE.advisingBank:
      return lcProps?.advisedLCRef;
  }
};

export type LcSummary = {
  applicant: string;
  beneficiary: string;
  expiryDate: string;
  amount: string;
  lcRef?: string | null;
};
const getLcSummaryFromLcProps = (props: StateProperties): LcSummary => {
  const partiesMembership = propsPartiesMembership(props);
  const beneName =
    partiesMembership.beneficiary &&
    membershipDisplayName(partiesMembership.beneficiary);
  return {
    applicant:
      partiesMembership.applicant &&
      membershipDisplayName(partiesMembership.applicant),
    beneficiary: beneName ?? props.externalParties?.beneficiary?.legalName,
    expiryDate: get(props, 'expiryDate'),
    amount: get(props, 'amount', ''),
    lcRef: getLcRef(props)
  };
};

export type AmendStatus = {
  status: string | null;
  hasAction: boolean;
  numberOfRecords?: number;
  statusCount?: CountStatus;
  completedStatus?: string;
  statusForMultipleRecords?: string;
  hasPartyAction?: boolean;
  draftStatus?: string | boolean | null;
};

export type DcListRow = {
  uuid: string;
  destination: string;
  userRole: UserPartyType | null;
  hasAction?: boolean;
  lcSummary: LcSummary | null;
  lcStatus: LcStatus;
  dpStatus?: DpStatus;
  locAmendStatus?: AmendStatus;
  lcSupported: boolean;
  dcVersion: string;
  asyncWorkflowStatus: FullAsyncWorkflowStatusSummary;
  readyToPresent: boolean;
  statusNotAvailable: boolean;
  isOriginalDC?: boolean;
  lastUpdatedTime?: string;
};

export const dcToRow = async (
  dc: LOCApplicationAggregated,
  shouldFindEssDocsDraft: boolean,
  dcVersion: string,
  currentUser: any
): Promise<DcListRow> => {
  const dpStatusForLcOfTypeApply: { dpStatus: DpStatus } = {
    dpStatus: { status: DP_STATUS.NOT_AVAILABLE }
  };

  const uuid = dc.uuid;
  const lcProps = getLcProps(dc, currentUser);
  const lcSupported = isVersionCompatible(Feature.LOCSupport, dcVersion);
  const lcStatus = getLcStatus(dc, currentUser, true);
  const isCancelled = lcStatus.mainStatus === LC_DESCRIPTIVE_STATUS.CANCELLED;
  const isLcOfTypeOfApplyFlowType =
    locAppIsContourApply(get(dc, 'locApp')) ??
    areExternalPartiesPresent(lcProps?.externalParties || null);
  const asyncWorkflowStatus = getFullPendingAsyncStates(dc);
  const dpList: DataWrapper<DemandPresentationState>[] =
    get(dc, 'dpList', []) || [];
  const { dpStatus } = isLcOfTypeOfApplyFlowType
    ? dpStatusForLcOfTypeApply
    : await getDpStatus(
        dpList,
        dc.currentApprovers,
        currentUser,
        dcVersion,
        isCancelled,
        shouldFindEssDocsDraft,
        dc
      );
  const locAmendIdMap: AmendmentStatusMap | any = get(
    dc,
    'locApp._data.amendments',
    {}
  );
  const locAmendList: DataWrapper<LOCAmendmentState>[] =
    get(dc, 'locAmend', []) || [];
  const { locAmendStatus }: any = getLocAmendStatus(
    locAmendIdMap,
    locAmendList,
    dc.currentApprovers,
    currentUser,
    isCancelled,
    dc
  );
  const userRole = currentRoleFromLcParties(
    userService.getIdentity() as string,
    lcProps?.parties
  );

  // Allow all transactions under import and export to redirect to new DC overview.
  const destination = `/ui/loc/${uuid}/dashboard/overview`;

  return {
    uuid,
    destination,
    userRole,
    hasAction:
      lcStatus.hasAction ||
      get(locAmendStatus, 'hasAction') ||
      get(dpStatus, 'hasAction'),
    lcSummary: lcProps ? getLcSummaryFromLcProps(lcProps) : null,
    lcStatus,
    dpStatus,
    locAmendStatus,
    lcSupported,
    dcVersion,
    asyncWorkflowStatus,
    readyToPresent:
      locIsAmendAndPresentAble(dc) && userRole === USER_ROLE.beneficiary,
    statusNotAvailable: isLcOfTypeOfApplyFlowType && !!dpStatusForLcOfTypeApply
  };
};

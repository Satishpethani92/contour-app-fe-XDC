import { get } from 'lodash';
import {
  DP_STATUS,
  DP_STATUS_FOR_MULTIPLE_RECORDS
} from '../../../../app/constant/DP';
import {
  ESS_DOCS_STATUS,
  NON_DP_ESS_DOCS_DRAFT_FLOW_LIST
} from '../../../../app/constant/EssDocs';
import FeatureToggle from '../../../featureToggle';
import DPUtils from '../../../../app/utils/DPUtils';
import DraftUtils from 'src/appv2/utils/DraftUtils';
import EssDocsUtils from '../../../../app/features/DP/components/EssDocs/EssDocsUtils';
import { httpService } from 'src/app/services/http';
import { userService } from 'src/app/services/user.service';
import { Feature, isVersionCompatible } from 'src/appv2/utils/version';
import { draftStatus } from 'src/appv2/utils/api/draft';
import { presentationStateStatus } from 'src/appv2/utils/api/presentationState';
import {
  CurrentApproverState,
  DataWrapper,
  DemandPresentationState,
  DraftConsumeType,
  LOCApplicationAggregated
} from 'src/types';
import StateUtils from 'src/appv2/utils/StateUtils';
import { Optional } from 'src/appv2/utils/optional';
import { countStatus } from './countStatus';
import { DpStatus } from 'src/appv2/features/DcList/DpStatus';

/**
 * DP
 */
export const getDpActionObj = async (
  dp: DataWrapper<DemandPresentationState>,
  currentApprovers: CurrentApproverState,
  currentUser: any,
  dpCancelled: boolean,
  shouldFindEssDocsDraft: boolean,
  entity: LOCApplicationAggregated
): Promise<DpStatus> => {
  let hasPartyAction,
    hasAction,
    status,
    draftStatusVal,
    draftId,
    lastUpdatedTime;
  const identity = userService.getIdentity();
  const currentHolderRole = DPUtils.getNextResponseRoleFromDP(dp);
  const amountDrawn = get(dp, '_data.amountDrawn');
  if (StateUtils.isStateTerminated(dp)) {
    status = DP_STATUS.TERMINATED;
  } else if (
    Optional.ofNullable(dp.drafts)
      .filter(it => it.length > 0)
      .map(it => it[0])
      .filter(it => it.consumeType === DraftConsumeType.FAILED)
      .isPresent()
  ) {
    status = DP_STATUS.FAILED;
  } else {
    status = get(dp, '_data.status') || DP_STATUS.BENEFICIARY_PRESENT;
  }
  hasPartyAction =
    !dpCancelled &&
    DPUtils.hasPartyAction(dp) &&
    [DP_STATUS.TERMINATED, DP_STATUS.FAILED].indexOf(status) === -1;
  if (dp.drafts) {
    // const validatedBy = get(dp, 'drafts[0].action.validatedBy')
    draftId = get(dp, 'drafts[0].action.id');
    draftStatusVal = hasPartyAction && draftStatus(entity, dp);
    hasAction =
      hasPartyAction &&
      DraftUtils.hasDraftAction(
        currentApprovers,
        currentUser,
        dp.drafts[0]._data?.linearId?.id
      );
    lastUpdatedTime = get(dp, 'drafts[0].action.lastChangedTime');
  } else if (dp._data) {
    lastUpdatedTime = get(dp, '_data.facts.lastChangedTime');
    if (userService.isMaker()) {
      switch (status) {
        case DP_STATUS.ISSUING_BANK_RELEASED:
          if (FeatureToggle.CLOSE_DP_AFTER_DOC_RELEASED) {
            hasAction =
              hasPartyAction &&
              get(dp, '_data.loc._data.props.parties.issuer') === identity;
          } else {
            hasAction = false;
          }
          break;
        case DP_STATUS.CANCELLED:
        case DP_STATUS.ISSUING_BANK_CLOSE:
          hasAction = false;
          hasPartyAction = false;
          break;
        default:
          hasAction = hasPartyAction;
      }
    } else {
      hasAction = false;
    }

    // Verify DP state is really un-consumed.
    if (hasAction) {
      const dpLinearId = get(dp, '_data.linearId.id', '');
      if (dpLinearId) {
        try {
          await httpService.getDPAndDraftLatest(dpLinearId);
        } catch (exception: any) {
          if (exception.error === 404) {
            hasPartyAction = hasAction = false;
            status = DP_STATUS.PRESENTING_BANK_RETURNED;
          }
        }
      }
    }

    if (
      shouldFindEssDocsDraft &&
      get(dp, '_data.currentHolder') === identity &&
      get(dp, '_data.documentsSource') === 'ESSDOCS'
    ) {
      // search essDocs drafts
      try {
        const documentLinearId = get(dp, '_data.documentsRef.id');
        const doc = await httpService.getTheLatestDocumentByLinearId(
          documentLinearId
        );
        const eSetParcelId = get(doc, '_data.externalDocs[0]');
        const { eSet } = await httpService.getESetByParcelId(eSetParcelId);
        if (
          get(eSet, 'status') === ESS_DOCS_STATUS.CONTOUR_DRAFTED &&
          NON_DP_ESS_DOCS_DRAFT_FLOW_LIST.includes(get(eSet, 'draft.flowName'))
        ) {
          const validatedBy = eSet?.draft?.validationSteps;
          draftStatusVal = DraftUtils.getDraftStatus(entity);
          hasPartyAction = true;
          hasAction = EssDocsUtils.hasDraftAction(validatedBy);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }

  const applicantWaivedDiscrepancies: any = get(
    dp,
    '_data.applicantWaivedDiscrepancies'
  );

  if (status === DP_STATUS.BENEFICIARY_PRESENT && draftStatusVal) {
    status = DP_STATUS.BENEFICIARY_PRESENT;
  } else if (
    [
      DP_STATUS.ISSUING_BANK_ACCEPTED,
      DP_STATUS.ISSUING_BANK_SET_DUEDATE,
      DP_STATUS.ISSUING_BANK_RELEASED
    ].indexOf(status) !== -1 &&
    applicantWaivedDiscrepancies
  ) {
    status = DP_STATUS.WAIVER_ACCEPTED;
  }

  return {
    dp,
    status,
    hasPartyAction,
    hasAction,
    currentHolderRole,
    draftStatus: draftStatusVal,
    draftId,
    lastUpdatedTime,
    amountDrawn,
    applicantWaivedDiscrepancies
  };
};

/*
      find and return first actable dp action obj if exists,
      else return latest dp action obj
      else return dp action obj (ISSUING_BANK_RELEASED)
  */
const findFirstActableDpActionObj = async (
  dpList: DataWrapper<DemandPresentationState>[],
  currentApprovers: CurrentApproverState,
  currentUser: any,
  shouldFindEssDocsDraft = false,
  dpCancelled: boolean,
  entity: LOCApplicationAggregated
): Promise<DpStatus | null> => {
  const dpActionObjList: DpStatus[] = [];
  for (let i = 0; i < dpList.length; i++) {
    const dpActionObj = await getDpActionObj(
      dpList[i],
      currentApprovers,
      currentUser,
      dpCancelled,
      shouldFindEssDocsDraft,
      entity
    );
    dpActionObjList.push(dpActionObj);
  }

  /**
   * We want to sort by status first with accepted (DP_STATUS.ISSUING_BANK_RELEASED), failed (DraftConsumeType.FAILED), and terminated (DP_STATUS.TERMINATED) last
   * and all the other status at the front, then for the DPs with an equivalent status (either the same or not terminated neither accepted) we order
   * by lastChangedTime in reverse order
   */
  const statusOrdering = [
    DP_STATUS.ISSUING_BANK_RELEASED,
    DP_STATUS.FAILED,
    DP_STATUS.TERMINATED
  ];
  const sortCriteria = (a1: DpStatus, a2: DpStatus) => {
    const st1 = statusOrdering.indexOf(a1.status);
    const st2 = statusOrdering.indexOf(a2.status);
    if (st1 !== st2) {
      return st1 - st2;
    } else {
      const lct1 = a1.dp?._data?.facts?.lastChangedTime ?? 0;
      const lct2 = a2.dp?._data?.facts?.lastChangedTime ?? 0;
      return lct2 - lct1;
    }
  };

  dpActionObjList.sort(sortCriteria);

  const firstActableDpActionObj =
    dpActionObjList.find(it => it && it.hasAction) ??
    dpActionObjList.find(it => it && it.hasPartyAction);
  const firstViewableDpActionObj = FeatureToggle.CLOSE_DP_AFTER_DOC_RELEASED
    ? null
    : (get(dpActionObjList, '0', {}) as DpStatus);

  return firstActableDpActionObj || firstViewableDpActionObj;
};
type ListingDpStatus = {
  dpStatus: DpStatus;
  firstActableDp?: DataWrapper<DemandPresentationState>;
};

export const getDpStatus = async (
  dpList: DataWrapper<DemandPresentationState>[],
  currentApprovers: any,
  currentUser: any,
  dcVersion: string,
  isCancelled: boolean,
  shouldFindEssDocsDraft = false,
  dc: LOCApplicationAggregated
): Promise<ListingDpStatus> => {
  if (dpList.length > 0) {
    const dpCancelled =
      isCancelled &&
      !isVersionCompatible(Feature.DPStatusActiveAfterLcCancelled, dcVersion); // only for < 9.0.0
    const { dp, ...statusProps } = (await findFirstActableDpActionObj(
      dpList,
      currentApprovers,
      currentUser,
      shouldFindEssDocsDraft,
      dpCancelled,
      dc
    )) as DpStatus;
    let statusForMultipleRecords;

    if (dpList.length > 1) {
      if (
        dpList.every(dpItem =>
          [
            DP_STATUS.ISSUING_BANK_ACCEPTED,
            DP_STATUS.ISSUING_BANK_RELEASED,
            DP_STATUS.ISSUING_BANK_SET_DUEDATE,
            DP_STATUS.ISSUING_BANK_CLOSE
          ].includes(presentationStateStatus(dpItem) as string)
        )
      ) {
        statusForMultipleRecords = DP_STATUS_FOR_MULTIPLE_RECORDS.ACCEPTED;
      } else if (
        dpList.some(
          dpItem => presentationStateStatus(dpItem) === DP_STATUS.CANCELLED
        )
      ) {
        statusForMultipleRecords = DP_STATUS_FOR_MULTIPLE_RECORDS.CANCELLED;
      } else if (
        dpList.some(
          dpItem => presentationStateStatus(dpItem) === DP_STATUS.FAILED
        )
      ) {
        statusForMultipleRecords = DP_STATUS_FOR_MULTIPLE_RECORDS.FAILED;
      } else if (
        dpList.some(
          dpItem => presentationStateStatus(dpItem) === DP_STATUS.TERMINATED
        )
      ) {
        statusForMultipleRecords = DP_STATUS_FOR_MULTIPLE_RECORDS.TERMINATED;
      } else {
        statusForMultipleRecords = DP_STATUS_FOR_MULTIPLE_RECORDS.IN_PROGRESS;
      }
    }

    return {
      firstActableDp: dp,
      dpStatus: {
        ...statusProps,
        hasFreshDraft: dpList.some(it => it.drafts && !it._data),
        numberOfRecords: dpList.length,
        statusForMultipleRecords,
        statusCount: countStatus(dpList)
      }
    };
  } else {
    return {} as ListingDpStatus;
  }
};

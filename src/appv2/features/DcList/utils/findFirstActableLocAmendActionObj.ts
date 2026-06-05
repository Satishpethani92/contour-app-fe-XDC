import {
  CurrentApproverState,
  DataWrapper,
  DraftConsumeType,
  LOCAmendmentState,
  LOCApplicationAggregated
} from 'src/types';
import { getLocAmendActionObj } from './amend';

export const findFirstActableLocAmendActionObj = (
  locAmendList: DataWrapper<LOCAmendmentState>[],
  currentApprovers: CurrentApproverState,
  currentUser: any,
  entity: LOCApplicationAggregated,
  isCancelled?: boolean
) => {
  const locAmendActionObjList = locAmendList
    .filter(
      it => !(it.drafts && it.drafts[0].consumeType === DraftConsumeType.FAILED)
    )
    .sort(
      (a, b) =>
        (b?._data?.facts?.lastChangedTime ?? Date.now()) -
        (a?._data?.facts?.lastChangedTime ?? Date.now())
    )
    .map(locamend =>
      getLocAmendActionObj(
        locamend,
        currentApprovers,
        currentUser,
        entity,
        isCancelled
      )
    );

  const firstActableLocAmendActionObj =
    locAmendActionObjList
      .filter(it => it.isActive)
      .find(it => it && it.hasAction) ??
    locAmendActionObjList
      .filter(it => it.isActive)
      .find(it => it && it.hasPartyAction);
  return (
    firstActableLocAmendActionObj ||
    locAmendActionObjList.filter(it => it.isActive)?.[0] ||
    locAmendActionObjList?.[0] ||
    {}
  );
};

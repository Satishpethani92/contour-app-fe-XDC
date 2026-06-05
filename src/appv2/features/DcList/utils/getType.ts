import { get } from 'lodash';
import LcStatusUtils from 'src/appv2/utils/LcStatusUtils';
import { LOCApplicationAggregated } from 'src/types';

type LocType = 'lc' | 'lcapp' | 'lc-amend';
export const getType = (dc: LOCApplicationAggregated): LocType | undefined => {
  const numberOfInactiveAmendment =
    (dc?.locApp?._data?.amendments?.amendmentList?.length ?? 0) -
    (dc?.locApp?._data?.amendments?.activeAmendments?.length ?? 0);
  const locAmendList = get(dc, 'locAmend', []) || [];
  if (numberOfInactiveAmendment > 0 || locAmendList.length > 0) {
    return 'lc-amend';
  } else {
    if (dc?.locApp) {
      if (get(dc, 'locApp._data.props')) {
        const { isIssued } = LcStatusUtils.getNextResponse(dc.locApp);
        return isIssued ? 'lc' : 'lcapp';
      } else if (dc.locApp.drafts) {
        return 'lcapp';
      }
    } else {
      return 'lc';
    }
  }
};

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FormTags } from 'src/appv2/features/LetterOfCredit/enum';
import { useAppI18nContext } from '../../../i18n';
import { getDPInfoSelector, getDPEntitySelector } from '../../../redux';
import StateUtils from 'src/appv2/utils/StateUtils';

export const useTags = (preview?: boolean, edit?: boolean) => {
  const t = useAppI18nContext();
  const terminated = StateUtils.isStateTerminated(
    useSelector(getDPEntitySelector)
  );
  const { isDraft } = useSelector(getDPInfoSelector);
  const { flowState, reasonForReturn } = useSelector(getDPInfoSelector);

  return useMemo(() => {
    const key = 'tag';
    const list = [];
    isDraft && list.push(FormTags.DRAFT);
    flowState.underReview && list.push(FormTags.BANK_REVIEW);
    flowState.accepted && list.push(FormTags.ACCEPTED);
    reasonForReturn && list.push(FormTags.RETURNED);
    preview && list.push(FormTags.PREVIEW);
    terminated && list.push(FormTags.TERMINATED);

    if (edit) {
      return undefined;
    }
    // Only need to show 1 tag show the latest highest priority tag
    if (list.length) {
      return [t(key, { context: list.pop() })];
    }
    return undefined;
  }, [edit, flowState, isDraft, preview, reasonForReturn, t, terminated]);
};

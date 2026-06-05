import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useLocId } from 'src/appv2/features/LetterOfCredit/hooks';
import { isAmendmentFlow } from 'src/appv2/utils/api/flow';
import { StateTypes } from 'src/appv2/utils/status/stateTypes';
import { DcFlowType, DescriptiveStatus, Nullable } from 'src/types';
import { flowDataSelector, formTypeSelector, stateUISelector } from '../redux';

type UseFormStatus = {
  isNewApplication: boolean;
  isCreateDC: boolean;
  isDraft: boolean;
  isDraftReturn: boolean;
  isReturn: boolean;
  isEditMode: boolean;
  isCoDrafting: boolean;
  isConfirm: boolean;
  isAmendment: boolean;
  stateStatus: Nullable<string>;
  stateType: Nullable<StateTypes>;
  stateId: Nullable<string>;
  stateIndex: Nullable<number>;
  isApplyDC: boolean;
};

export default (): UseFormStatus => {
  const locId = useLocId();
  const stateUI = useSelector(stateUISelector);
  const {
    flowPrev,
    hasDraft,
    coDraft,
    returned,
    partyReturned,
    confirmation,
    flow
  } = useSelector(flowDataSelector) || {};
  const formType = useSelector(formTypeSelector);

  return useMemo(
    () => ({
      stateId: stateUI?.id,
      stateIndex: stateUI?.index,
      stateStatus: stateUI?.status,
      stateType: stateUI?.type,
      isNewApplication: !locId,
      isCreateDC: stateUI?.status === DescriptiveStatus.DRAFT_IN_PROGRESS,
      isDraft: hasDraft,
      isDraftReturn: returned,
      isReturn: partyReturned,
      isEditMode: !!flowPrev,
      isCoDrafting: coDraft,
      isConfirm: confirmation,
      isAmendment: isAmendmentFlow(flow),
      isApplyDC: formType === DcFlowType.APPLY
    }),
    [
      stateUI?.id,
      stateUI?.index,
      stateUI?.status,
      stateUI?.type,
      locId,
      hasDraft,
      returned,
      partyReturned,
      flowPrev,
      coDraft,
      confirmation,
      flow,
      formType
    ]
  );
};

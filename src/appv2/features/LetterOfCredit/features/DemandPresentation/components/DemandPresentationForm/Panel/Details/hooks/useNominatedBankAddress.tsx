import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { draftActionArgs, draftActionFlow } from 'src/appv2/utils/api/draft';
import {
  DemandPresentationDraftForwardArgs,
  FlowPresentation,
  FlowPresentationType
} from 'src/types';
import {
  getDPEntitySelector,
  getDPParticipantDetailsSelector
} from '../../../../../redux';

export default () => {
  const { availableWithBankIdentity, availableWithBankAddress } = useSelector(
    getDPParticipantDetailsSelector
  );
  const currentIdentity = useSelector(currentIdentitySelector);
  const currentIdentityX500 = currentIdentity?.party;
  const dp = useSelector(getDPEntitySelector);
  const draftArgs =
    dp &&
    (draftActionArgs(dp) as DemandPresentationDraftForwardArgs | undefined);
  const draftFlow = dp && draftActionFlow(dp);
  const hasDraft = !!draftArgs;
  const draftAddress = draftArgs?.ourAddress;
  return useMemo(() => {
    if (
      !!availableWithBankIdentity &&
      availableWithBankIdentity === currentIdentityX500 &&
      hasDraft &&
      draftFlow &&
      [FlowPresentation.BANK_FORWARD as FlowPresentationType].includes(
        draftFlow as FlowPresentationType
      )
    ) {
      return draftAddress ?? '';
    }
    return availableWithBankAddress;
  }, [
    availableWithBankAddress,
    availableWithBankIdentity,
    currentIdentityX500,
    draftAddress,
    draftFlow,
    hasDraft
  ]);
};

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Nullable, UserParty, UserPartyType } from 'src/types';
import { getDPEntitySelector } from '../../../../../redux';
import {
  presentationStateData,
  presentationStateMembershipsByIdentity,
  presentationStateParties
} from 'src/appv2/utils/api/presentationState';

export default (bank: UserPartyType) => {
  const dp = useSelector(getDPEntitySelector);
  return useMemo(() => {
    let party: Nullable<string> = null;
    switch (bank) {
      case UserParty.nominatedBank:
        party = presentationStateData(dp)?.nominatedBank;
        break;
      case UserParty.confirmingBank:
        party = presentationStateParties(dp)?.confirmingBank;
        break;
      case UserParty.presentingBank:
      default:
        party = presentationStateData(dp)?.presentedThrough;
        break;
    }
    return (
      party &&
      presentationStateMembershipsByIdentity(dp, party)?.membershipMetadata
        .displayName
    );
  }, [bank, dp]);
};

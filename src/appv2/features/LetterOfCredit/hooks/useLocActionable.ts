import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Nullable, UserParty } from 'src/types';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import {
  cancellableSelector,
  hasAmendmentDraftSelector,
  hasPresentationDraftSelector,
  hasRequestConfirmationDraftSelector,
  latestLocSelector,
  locApplicationSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  locStateData,
  locStateIdentityParties,
  locStateIsAmendOrPresentAble,
  locStateIsRequestAble
} from 'src/appv2/utils/api/locState';
import StateUtils from 'src/appv2/utils/StateUtils';

type UseLocActionableReturned = {
  presentable: boolean;
  amendable: boolean;
  requestable: boolean;
  cancellable: Nullable<string>;
  amendDrafting: boolean;
  presentDrafting: boolean;
  requestDrafting: boolean;
  locAppTerminated: boolean;
};

export default (): UseLocActionableReturned => {
  const userIdentity = useSelector(currentIdentitySelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const loc = useSelector(latestLocSelector);
  const locApp = useSelector(locApplicationSelector);
  const cancelId = useSelector(cancellableSelector);
  const amendmentDrafting = useSelector(hasAmendmentDraftSelector);
  const presentationDrafting = useSelector(hasPresentationDraftSelector);

  const identityParties = useMemo(
    () => userIdentity && locStateIdentityParties(loc, userIdentity.party),
    [loc, userIdentity]
  );

  const locAppTerminated: boolean = useMemo(
    () => StateUtils.isStateTerminated(locApp),
    [locApp]
  );

  const isBeneficiary = identityParties?.includes(UserParty.beneficiary);

  const requestDrafting =
    (useSelector(hasRequestConfirmationDraftSelector) && isBeneficiary) ??
    false;

  const presentable: boolean = useMemo(() => {
    return (
      !StateUtils.isStateTerminated(loc) &&
      !!isBeneficiary &&
      maker &&
      locStateIsAmendOrPresentAble(loc) &&
      !locStateData(loc)?.isContourApply
    );
  }, [isBeneficiary, loc, maker]);

  const amendable = useMemo(() => {
    const isAllowedParty = [UserParty.applicant, UserParty.beneficiary].some(
      party => identityParties?.includes(party)
    );
    const result =
      !StateUtils.isStateTerminated(loc) &&
      isAllowedParty &&
      maker &&
      locStateIsAmendOrPresentAble(loc);
    return result;
  }, [identityParties, loc, maker]);

  const requestable = useMemo(() => {
    return !!isBeneficiary && maker && locStateIsRequestAble(loc);
  }, [isBeneficiary, loc, maker]);

  const cancellable = useMemo(() => {
    const isIssuingBank = identityParties?.includes(UserParty.issuingBank);
    return !!isIssuingBank && maker ? cancelId : undefined;
  }, [cancelId, identityParties, maker]);

  return useMemo(
    () => ({
      locAppTerminated,
      presentable,
      amendable,
      requestable,
      cancellable,
      amendDrafting: amendmentDrafting,
      presentDrafting: presentationDrafting,
      requestDrafting: requestDrafting
    }),
    [
      locAppTerminated,
      presentable,
      amendable,
      requestable,
      cancellable,
      amendmentDrafting,
      presentationDrafting,
      requestDrafting
    ]
  );
};

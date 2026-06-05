import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useDcListType } from 'src/appv2/features/DcList/hooks';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { objectKeys } from 'src/appv2/utils/object';
import partyStates, { UserParties } from 'src/appv2/utils/status/userParties';
import { Product, UserParty, UserPartyType } from 'src/types';
import { flowDataSelector, formPartiesSelector } from '../redux';
import useFormDraftActions from './useFormDraftActions';
import useFormStatus from './useFormStatus';

type UseFormUserReturned = {
  userFormParty: UserParties<UserPartyType[]>;
  userIsResponderParty: boolean;
  userHasDraftAction: boolean;
  userHasCreateAction: boolean;
  userHasRespondAction: boolean;
};

export default (): UseFormUserReturned => {
  const userIdentity = useSelector(currentIdentitySelector);
  const { maker } = useSelector(userBusinessActionSelector) || {};
  const formParty = useSelector(formPartiesSelector);
  const { respondParty, createParties } = useSelector(flowDataSelector) || {};
  const { hasDraftAction: userHasDraftAction } = useFormDraftActions();
  const { isDraft } = useFormStatus();
  const dcType = useDcListType();

  const userFormParty = useMemo(
    () =>
      partyStates(() =>
        objectKeys(formParty).filter(
          partyKey => formParty[partyKey]?.x500 === userIdentity?.party
        )
      ),
    [userIdentity, formParty]
  );

  const userIsResponderParty = useMemo(() => {
    const respondPartyIsImporter =
      dcType === Product.DC_IMPORT &&
      [UserParty.applicant, UserParty.issuingBank].some(
        party => party === respondParty
      );
    const respondPartyIsExporter =
      dcType === Product.DC_EXPORT &&
      [
        UserParty.beneficiary,
        UserParty.confirmingBank,
        UserParty.prevConfirmingBank,
        UserParty.availableWithBank,
        UserParty.advisingBank
      ].some(party => party === respondParty);
    return !!(
      respondParty &&
      (respondPartyIsImporter || respondPartyIsExporter) &&
      userFormParty[respondParty]
    );
  }, [dcType, respondParty, userFormParty]);

  const userIsCreatorParty = useMemo(
    () => !!createParties?.some(creator => userFormParty[creator]),
    [createParties, userFormParty]
  );

  const userHasCreateAction = useMemo(
    () => userIsCreatorParty && !isDraft && maker,
    [isDraft, maker, userIsCreatorParty]
  );

  const userHasRespondAction = useMemo(
    () => userIsResponderParty && (userHasDraftAction || (!isDraft && maker)),
    [isDraft, maker, userHasDraftAction, userIsResponderParty]
  );

  return useMemo(
    () => ({
      userFormParty,
      userIsResponderParty,
      userHasDraftAction,
      userHasCreateAction,
      userHasRespondAction
    }),
    [
      userFormParty,
      userIsResponderParty,
      userHasDraftAction,
      userHasCreateAction,
      userHasRespondAction
    ]
  );
};

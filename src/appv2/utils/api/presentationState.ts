import { nameParser } from 'src/app/pipes';
import { userService } from 'src/app/services';
import {
  AsynWorkflowStatusSummary,
  DataWrapper,
  DemandPresentationState,
  Identity,
  LOCState,
  UserParty,
  DemandPresentationDraftArgs,
  DemandPresentationDraftReturnArgs,
  Nullable,
  Membership,
  UserPartyType,
  RemittanceInstructions,
  FlowPresentation,
  FlowPresentationType
} from 'src/types';
import { dataWrapperData } from './dataWrapper';
import {
  draft,
  draftActionArgs,
  draftActionComments,
  draftActionFlow,
  draftAsyncStatus,
  draftStateId
} from './draft';
import { locStateParties, locStateProperties } from './locState';
import { propsPartiesMembershipList } from './stateProperties';
import StateUtils from 'src/appv2/utils/StateUtils';
import { DP_STATUS } from 'src/app/constant/DP';
import { Optional } from '../optional';

export const presentationStateData = (
  presentationState: DataWrapper<DemandPresentationState>
) => dataWrapperData(presentationState);

export const presentationStateVersion = (
  presentationState: DataWrapper<DemandPresentationState>
) => dataWrapperData(presentationState)?.contractVersion;

export const presentationStateLoc = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.loc;

export const presentationStateId = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  draftStateId(presentationState) ||
  presentationStateData(presentationState)?.linearId.id;

export const presentationStateDate = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.presentationDate;

export const presentationStateParties = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.partiesFromStates;

export const presentationStatePermittedRecipients = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  const userRole = userService.getCurrentRole();
  const data = presentationStateData(presentationState);

  return userRole !== UserParty.beneficiary
    ? data?.permittedRecipients
    : undefined;
};

export const presentationStateDraftComments = (
  presentationState: DataWrapper<DemandPresentationState>
) => draftActionComments(presentationState);

export const presentationStateAsyncStatus = (
  presentationState: DataWrapper<DemandPresentationState>
): AsynWorkflowStatusSummary | null => {
  const asyncStatus = draftAsyncStatus(presentationState);
  return (
    asyncStatus && {
      ...asyncStatus,
      uuid: presentationStateId(presentationState)
    }
  );
};

export const presentationStateParticipantChain = (
  presentationState?: DataWrapper<DemandPresentationState>
) => {
  if (!presentationState) {
    return null;
  }
  return presentationStateData(presentationState)?.dpChain;
};

export const presentationStateNextReturnToIdentity = (
  presentationState?: DataWrapper<DemandPresentationState>
) => {
  if (!presentationState) return null;
  const dpChain = presentationStateParticipantChain(presentationState) ?? [];
  const dpReturnChain = [...dpChain].reverse();
  if (dpReturnChain && dpReturnChain.length > 1) {
    return dpReturnChain[1];
  }
  return null;
};

export const presentationStateStatus = (
  presentationState: DataWrapper<DemandPresentationState>
): string | undefined => {
  if (StateUtils.isStateTerminated(presentationState)) {
    return DP_STATUS.TERMINATED;
  } else if (
    Optional.of(presentationState)
      .map(draftAsyncStatus)
      .map(it => it.failed)
      .orElse(false)
  ) {
    return DP_STATUS.FAILED;
  } else {
    return presentationState?._data?.status;
  }
};

export const presentationStateLastChangedParty = (
  presentationState: DataWrapper<DemandPresentationState>
): string | undefined =>
  presentationState?._data?.facts?.lastChangedByName ??
  presentationState?._data?.facts?.lastChangedBy;

export const presentationStateIdentityOfIntendedRecipient = (
  presentationState: DataWrapper<DemandPresentationState>
): Identity | null => {
  return presentationState?._data?.intendedRecipientOfBeneficiary ?? null;
};

export const stateParties = (
  presentationState: DataWrapper<DemandPresentationState>
) => ({
  [UserParty.applicant]:
    presentationState?._data?.loc?._data?.props.parties.applicant,
  [UserParty.beneficiary]:
    presentationState?._data?.loc?._data?.props.parties.beneficiary,
  [UserParty.issuingBank]:
    presentationState?._data?.loc?._data?.props.parties.issuer,
  [UserParty.confirmingBank]:
    presentationState?._data?.loc?._data?.props.parties.confirmingBank,
  [UserParty.nominatedBank]: presentationState?._data?.nominatedBank,
  [UserParty.presentingBank]: presentationState?._data?.presentedThrough
});

export const beneficiaryCoverLetter = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  dataWrapperData(presentationState)?.coverLetters.beneficiary
    ?.exportDCInstructions;

export const nomminatedBankCoverLetter = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  dataWrapperData(presentationState)?.coverLetters.nominatedBank
    ?.remittanceInstructions;

export const confirmingBankCoverLetter = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  dataWrapperData(presentationState)?.coverLetters.confirmationBank
    ?.remittanceInstructions;

export const presentingBankCoverLetter = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  dataWrapperData(presentationState)?.coverLetters.presentThrough
    ?.remittanceInstructions;

export const presentationStateBankCoverLetterByRole = (
  presentationState: DataWrapper<DemandPresentationState>
) =>
  ({
    [UserParty.confirmingBank]: confirmingBankCoverLetter(presentationState),
    [UserParty.nominatedBank]: nomminatedBankCoverLetter(presentationState),
    [UserParty.presentingBank]: presentingBankCoverLetter(presentationState)
  } as { [key in UserPartyType]?: RemittanceInstructions });

/** @todo current draft type/utils tightly coupled to state object. might need to make it more generic */
export const presentationDraftLoc = (
  presentationState: DataWrapper<
    DemandPresentationState,
    { loc: DataWrapper<LOCState> },
    DemandPresentationDraftArgs
  >
) => draft(presentationState)?._data.loc;

/** @todo current draft type/utils tightly coupled to state object. might need to make it more generic */
export const presentationDocumentsRefId = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.documentsRef.id;

export const presentationCurrentHolder = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.currentHolder;

export const presentationPreviousHolder = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.previousHolder;

export const presentationLocRef = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.loc.ref;

export const presentationSequenceNumber = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.sequenceNumber;

export const presentationReturnReason = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  const presentation = presentationStateData(presentationState);
  if (!presentation) return null;
  const lastReason = [...(presentation?.comments ?? [])].pop();
  if (lastReason && lastReason.authorName === presentation?.previousHolder)
    return lastReason;
};

export const presentationDraftReturnReason = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  const args = draftActionArgs(
    presentationState
  ) as DemandPresentationDraftReturnArgs;
  return args?.comment;
};

export const presentationStateProps = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  /* 
  @TODO skipping the type check
   */
  const loc =
    presentationDraftLoc(presentationState as any) ??
    presentationStateLoc(presentationState);
  return loc && locStateProperties(loc);
};

export const presentationStateMembershipsByIdentity = (
  presentationState: DataWrapper<DemandPresentationState>,
  identity?: Nullable<string>
) => {
  if (!identity) return null;
  const locProps = presentationStateProps(presentationState);
  const memberships = locProps && propsPartiesMembershipList(locProps);
  const membershipsFromBNO = nameParser.getActiveMemberships() as Membership[];
  return (
    membershipsFromBNO?.find(membership => membership.party === identity) ??
    memberships?.find(membership => membership.party === identity)
  );
};

export const presentationStateOrDraftNominatedBank = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  const loc =
    presentationStateLoc(presentationState) ||
    presentationDraftLoc(presentationState as any);
  if (!loc) return null;

  const { availableWithAnyBank, availableWithBank } = {
    ...locStateParties(loc),
    ...presentationStateParties(presentationState)
  };

  const draftArgs = draftActionArgs(
    presentationState
  ) as DemandPresentationDraftArgs;
  const possibleDraftsWithNominatedBank = [
    FlowPresentation.BENEFICIARY_SUBMIT,
    FlowPresentation.BENEFICIARY_RESUBMIT
  ] as FlowPresentationType[];
  const stateData = presentationStateData(presentationState);

  if (
    availableWithAnyBank &&
    draftArgs &&
    possibleDraftsWithNominatedBank.includes(
      draftActionFlow(presentationState) as FlowPresentationType
    )
  ) {
    return draftArgs.presentTo;
  }

  return availableWithAnyBank ? stateData?.nominatedBank : availableWithBank;
};

export const presentationStateOrDraftPresentingBank = (
  presentationState: DataWrapper<DemandPresentationState>
) => {
  const draftArgs = draftActionArgs(
    presentationState
  ) as DemandPresentationDraftArgs;
  const stateData = presentationStateData(presentationState);

  return draftArgs?.presentThrough || stateData?.presentedThrough;
};

export const presentationStateContractVersion = (
  presentationState: DataWrapper<DemandPresentationState>
) => presentationStateData(presentationState)?.contractVersion;

export const presentationRolesByIdentity = (
  presentationState?: DataWrapper<DemandPresentationState>,
  identity?: string
) => {
  const roles = {
    [UserParty.applicant]: false,
    [UserParty.beneficiary]: false,
    [UserParty.confirmingBank]: false,
    [UserParty.nominatedBank]: false,
    [UserParty.availableWithBank]: false,
    [UserParty.issuingBank]: false,
    [UserParty.presentingBank]: false,
    [UserParty.advisingBank]: false
  };
  if (!presentationState || !identity) return roles;
  const dpParties = stateParties(presentationState);
  const loc =
    presentationStateLoc(presentationState) ||
    presentationDraftLoc(presentationState as any);
  const locParties = loc && locStateParties(loc);

  roles[UserParty.applicant] =
    dpParties.applicant === identity || locParties?.applicant === identity;
  roles[UserParty.beneficiary] =
    dpParties.beneficiary === identity || locParties?.beneficiary === identity;
  roles[UserParty.confirmingBank] =
    dpParties.confirmingBank === identity ||
    locParties?.confirmingBank === identity;
  roles[UserParty.nominatedBank] =
    dpParties.nominatedBank === identity ||
    locParties?.availableWithBank === identity;
  roles[UserParty.issuingBank] =
    dpParties.issuingBank === identity || locParties?.issuer === identity;
  roles[UserParty.presentingBank] = dpParties.presentingBank === identity;
  roles[UserParty.availableWithBank] =
    locParties?.availableWithBank === identity;
  roles[UserParty.advisingBank] = locParties?.advisingBank === identity;

  return roles;
};

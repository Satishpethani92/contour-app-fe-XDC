/* eslint-disable no-underscore-dangle */
import { get } from 'lodash';
import { EntityId, EntityState, Update } from '@reduxjs/toolkit';
import {
  draft,
  draftActionArguments,
  draftActionFlow
} from 'src/appv2/utils/api/draft';
import {
  presentationStateNextReturnToIdentity,
  presentationStateData,
  presentationStateLoc,
  presentationDraftLoc,
  presentationCurrentHolder,
  presentationStateStatus,
  stateParties,
  presentationReturnReason,
  presentationStateMembershipsByIdentity,
  presentationStateParties,
  presentationStateOrDraftNominatedBank,
  presentationStateOrDraftPresentingBank,
  presentationPreviousHolder,
  presentationRolesByIdentity
} from 'src/appv2/utils/api/presentationState';
import { locStateBankDCRef } from 'src/appv2/utils/api/locState';
import {
  locStateParties,
  locStatePermittedRecipients
} from 'src/appv2/utils/api/locState';
import { FormFieldMetadata } from 'src/appv2/components/Form';
import {
  DataWrapper,
  DemandPresentationDraftArgs,
  DemandPresentationDraftForwardArgs,
  DemandPresentationState,
  FlowPresentation,
  Identity,
  LOCState,
  Membership,
  MembershipRole,
  Nullable,
  PresentationStatus,
  UserParty
} from 'src/types';
import { getOptions } from 'src/appv2/components/Form/utils';
import { entityUpdate } from 'src/store/utils/entities';
import { PresentationDetails } from '../core';
import {
  DemandPresentationParticipantDetailsUI,
  DemandPresentationInfoUI,
  DemandPresentationPartyChainInfo,
  DemandPresentationRoleInfo
} from '../redux/common';
import { dataWrapperData } from 'src/appv2/utils/api/dataWrapper';

const recipientsToUpdateOptions = (
  id: EntityId,
  recipients: Identity[],
  identityMap: Map<Identity, Membership>
) =>
  entityUpdate(id, {
    options: getOptions(
      recipients.reduce((options, identity) => {
        options[identity] =
          identityMap.get(identity)?.membershipMetadata.displayName || identity;
        return options;
      }, {} as any)
    ).sort((...option) => option[0].label.localeCompare(option[1].label))
  });

const responseToDPInfoFlowState = (
  response: DataWrapper<DemandPresentationState>
): Pick<DemandPresentationInfoUI, 'flowState'> => {
  const presentationState = presentationStateStatus(response);
  return {
    flowState: {
      returnedToBeneficiary:
        presentationState === PresentationStatus.BeneficiaryToResubmit,
      underReview: presentationState === PresentationStatus.BankToReview,
      accepted:
        !!presentationState &&
        (
          [
            PresentationStatus.IssuingBankAccepted,
            PresentationStatus.IssuingBankSetDueDate,
            PresentationStatus.IssuingBankReleased
          ] as string[]
        ).includes(presentationState),
      released: presentationState === PresentationStatus.IssuingBankReleased
    }
  };
};

const responseToDPInfoMyRoles = (
  response: DataWrapper<DemandPresentationState>,
  currentIdentity: Membership
): Pick<DemandPresentationInfoUI, 'myRoles'> => {
  const { party } = currentIdentity;
  return {
    myRoles: presentationRolesByIdentity(response, party)
  };
};

export const responseToDPInfo = (
  response: DataWrapper<DemandPresentationState>,
  currentIdentity: Membership
): DemandPresentationInfoUI => {
  const { party } = currentIdentity;
  const dpDraft = draft(response);
  const dpData = dataWrapperData(response);
  const isDraft = !!dpDraft && !dpData;
  const dpParties = stateParties(response);
  const isCurrentHolder = party === presentationCurrentHolder(response);
  const beneficiaryDisplayName =
    presentationStateMembershipsByIdentity(response, dpParties.beneficiary)
      ?.membershipMetadata.displayName || '';

  const returnReason = presentationReturnReason(response);
  const reasonForReturn = returnReason?.comment;

  return {
    ...responseToDPInfoMyRoles(response, currentIdentity),
    ...responseToDPInfoFlowState(response),
    beneficiaryDisplayName,
    isCurrentHolder,
    isDraft,
    reasonForReturn
  };
};

export const responseToLocEntity = (
  response: DataWrapper<DemandPresentationState>
  /** @todo fix type */
) => presentationStateLoc(response) || presentationDraftLoc(response as any);

export const responseToFieldsValue = (
  response: DataWrapper<DemandPresentationState>,
  { ids, entities }: EntityState<FormFieldMetadata>,
  currentIdentity: Membership
): Update<FormFieldMetadata>[] => {
  const { isDraft } = responseToDPInfo(response, currentIdentity);
  const data =
    draftActionArguments(response) || presentationStateData(response);

  return ids.map(id => {
    const entity = entities[id];
    const key = (isDraft && entity?.draftName) || entity?.name;
    // Force empty string for controlled input.
    return entityUpdate(id, { value: key ? get(data, key) ?? '' : '' });
  });
};

export const responseToFormInfo = (
  response: DataWrapper<DemandPresentationState>
): Partial<
  Pick<
    DemandPresentationParticipantDetailsUI,
    | 'confirmingBank'
    | 'confirmingBankAddress'
    | 'confirmingBankRef'
    | 'confirmingBankIdentity'
    | 'availableWithBank'
    | 'availableWithBankAddress'
    | 'availableWithBankRef'
    | 'availableWithBankIdentity'
  >
> => {
  const data = dataWrapperData(response);
  const loc =
    presentationStateLoc(response) || presentationDraftLoc(response as any);

  const parties = {
    ...(loc && locStateParties(loc)),
    ...presentationStateParties(response)
  };
  const locDCRef = loc && locStateBankDCRef(loc);
  const locDCRefList = [
    [parties.issuer, locDCRef?.issuingBank || ''],
    [parties.advisingBank, locDCRef?.advisingBank || ''],
    [parties.confirmingBank, locDCRef?.confirmingBank || '']
  ].filter(([party]) => !!party) as [string, string][];
  const availableWithBankParty =
    presentationStateOrDraftNominatedBank(response);
  const availableWithBankIsDifferentFromDraft =
    data?.nominatedBank && data?.nominatedBank !== availableWithBankParty;
  let availableWithBankAddress = data?.nominatedBankAddress || '';
  let availableWithBankRef =
    (draftActionArguments(response) as DemandPresentationDraftForwardArgs)
      ?.nomBankLCRef ||
    data?.nomBankLCRef ||
    '';

  // Auto populate if nominated bank is one of the export banks in the LC
  switch (availableWithBankParty) {
    case parties.advisingBank:
    case parties.availableWithBank:
    case parties.confirmingBank:
      availableWithBankAddress =
        availableWithBankAddress ||
        presentationStateMembershipsByIdentity(response, availableWithBankParty)
          ?.membershipMetadata.address ||
        '';
      availableWithBankRef =
        availableWithBankRef ||
        locDCRefList.find(([party]) => party === availableWithBankParty)?.[1] ||
        '';
      break;
    default:
      break;
  }

  // Implies user has changed present to bank or some such scenario
  // Priority so it happens after fallback logic
  if (availableWithBankIsDifferentFromDraft) {
    availableWithBankAddress = '';
    availableWithBankRef = '';
  }

  const availableWithBank =
    presentationStateMembershipsByIdentity(response, availableWithBankParty)
      ?.membershipMetadata.displayName || '';

  const confirmingBankParty = parties?.confirmingBank;
  const confirmingBankPartyInfo = presentationStateMembershipsByIdentity(
    response,
    confirmingBankParty
  );
  const confirmingBankAddress =
    confirmingBankPartyInfo?.membershipMetadata.address || '';
  const confirmingBank =
    confirmingBankPartyInfo?.membershipMetadata.displayName || '';

  return {
    confirmingBankIdentity: confirmingBankParty || '',
    confirmingBank,
    confirmingBankAddress,
    availableWithBankIdentity: availableWithBankParty || '',
    availableWithBank,
    availableWithBankAddress,
    availableWithBankRef
  };
};

export const banksToSupportedBanks = (
  banks: Membership[],
  self: Nullable<Membership>
) => {
  const bankList = banks.map(bank => bank.party);

  // inject self into list for display purposes
  self?.membershipMetadata.role === MembershipRole.BANK &&
    bankList.push(self.party);

  return bankList;
};

export const responseToPresentToOptions = (
  banks: Identity[],
  locEntity: DataWrapper<LOCState>,
  identities: Map<any, any>
) => {
  const recipients = locStatePermittedRecipients(locEntity) || banks;

  return recipientsToUpdateOptions(
    PresentationDetails.nominatedBank,
    recipients,
    identities
  );
};

export const responseToPresentThroughOptions = (
  banks: Identity[],
  locEntity: DataWrapper<LOCState>,
  identities: Map<any, any>
) => {
  const parties = locStateParties(locEntity);
  const recipients = banks
    .filter(bank => bank !== parties?.issuer)
    .filter(bank => bank !== parties?.confirmingBank)
    .filter(
      bank =>
        !(bank === parties?.advisingBank && bank === parties?.availableWithBank)
    );

  return recipientsToUpdateOptions(
    PresentationDetails.presentThrough,
    recipients,
    identities
  );
};

export const dpIdentityToRoleInfo = (
  entity: DataWrapper<DemandPresentationState>,
  identity?: Nullable<string>
) => {
  const result: DemandPresentationRoleInfo = {
    [UserParty.applicant]: false,
    [UserParty.beneficiary]: false,
    [UserParty.confirmingBank]: false,
    [UserParty.issuingBank]: false,
    [UserParty.nominatedBank]: false,
    [UserParty.presentingBank]: false
  };

  const dpLoc =
    presentationStateLoc(entity) || presentationDraftLoc(entity as any);

  if (identity && dpLoc) {
    const dpNominatedBank = presentationStateOrDraftNominatedBank(entity);
    const dpPresentingBank = presentationStateOrDraftPresentingBank(entity);
    const { applicant, beneficiary, confirmingBank, issuer } = {
      ...locStateParties(dpLoc),
      ...presentationStateParties(entity)
    };
    result[UserParty.applicant] = identity === applicant;
    result[UserParty.beneficiary] = identity === beneficiary;
    result[UserParty.confirmingBank] = identity === confirmingBank;
    result[UserParty.issuingBank] = identity === issuer;
    result[UserParty.nominatedBank] = identity === dpNominatedBank;
    result[UserParty.presentingBank] = identity === dpPresentingBank;
  }

  return result;
};

export const dpToPresentationChainPartiesInfo = (
  latestEntity: DataWrapper<DemandPresentationState>
) => {
  const info: DemandPresentationPartyChainInfo = {};

  const dpStateData = dataWrapperData(latestEntity);

  if (dpStateData) {
    const returnParty = presentationStateNextReturnToIdentity(latestEntity);
    returnParty &&
      (info.returnParty = {
        party: returnParty,
        displayName:
          presentationStateMembershipsByIdentity(latestEntity, returnParty)
            ?.membershipMetadata.displayName || '',
        roles: dpIdentityToRoleInfo(latestEntity, returnParty)
      });

    const previousHolder = presentationPreviousHolder(latestEntity);
    previousHolder &&
      (info.previousParty = {
        party: previousHolder,
        displayName:
          presentationStateMembershipsByIdentity(latestEntity, previousHolder)
            ?.membershipMetadata.displayName || '',
        roles: dpIdentityToRoleInfo(latestEntity, previousHolder)
      });

    const currentHolder = presentationCurrentHolder(latestEntity);
    currentHolder &&
      (info.currentParty = {
        party: currentHolder,
        displayName:
          presentationStateMembershipsByIdentity(latestEntity, currentHolder)
            ?.membershipMetadata.displayName || '',
        roles: dpIdentityToRoleInfo(latestEntity, currentHolder)
      });
  }

  const dpDraft = draft(latestEntity);
  if (dpDraft) {
    const dpDraftFlow = draftActionFlow(latestEntity);
    const dpDraftArgs = draftActionArguments(latestEntity) as
      | DemandPresentationDraftArgs
      | DemandPresentationDraftForwardArgs;
    const nextParty =
      (dpDraftArgs as DemandPresentationDraftArgs)?.presentThrough ||
      dpDraftArgs?.presentTo;
    if (nextParty) {
      switch (dpDraftFlow) {
        case FlowPresentation.BANK_FORWARD:
        case FlowPresentation.BENEFICIARY_RESUBMIT:
        case FlowPresentation.BENEFICIARY_SUBMIT:
          info.nextParty = {
            party: nextParty,
            displayName:
              presentationStateMembershipsByIdentity(latestEntity, nextParty)
                ?.membershipMetadata.displayName || '',
            roles: dpIdentityToRoleInfo(latestEntity, nextParty)
          };
          break;
        default:
          break;
      }
    }
  }

  return info;
};

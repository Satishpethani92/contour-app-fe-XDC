/* eslint-disable @typescript-eslint/no-extra-semi */
import { createSelector } from '@reduxjs/toolkit';
import { getPresentationsIdsWithSequenceSelector } from 'src/appv2/features/LetterOfCredit/features/Dashboard/redux';
import { mapPresentationThreadToSequenceNumber } from '../api/transformThread';
import { MessagesSliceState, IDENTIFIER } from './common';
import {
  amendmentsSelector,
  locApplicationSelector,
  locEntitySelector,
  presentationsSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { Parties, TypesOfMessages } from 'src/types';
import {
  getLcReceivers,
  getRecipientsDisplayName
} from 'src/appv2/features/LetterOfCredit/features/Dashboard/features/Messages/api/transformMessage';
import { getOnlyRecipients } from 'src/appv2/utils/api/p2p';
import {
  locAmendmentData,
  locAmendmentLatest,
  locAmendmentPrevConfirmingBank
} from 'src/appv2/utils/api/locAmendmentState';
import {
  presentationLocRef,
  presentationStateData,
  presentationStateIdentityOfIntendedRecipient,
  presentationStateParties
} from 'src/appv2/utils/api/presentationState';
import { arrayUniqueBy } from 'src/appv2/utils/array';
import {
  locAppIsContourApply,
  locAppIssueDate,
  locAppStateData
} from 'src/appv2/utils/api/locApplicationState';

export const stateSelector = (state: MessagesSliceState) => state[IDENTIFIER];

export const allThreadsSelector = createSelector(
  stateSelector,
  getPresentationsIdsWithSequenceSelector,
  (state, presentationsWithSequences) =>
    state.threads?.map(thread =>
      mapPresentationThreadToSequenceNumber(thread, presentationsWithSequences)
    )
);

export const areThereAnyThreadsPresentSelector = createSelector(
  stateSelector,
  state => !!state.threads?.length
);

export const selectedThreadIdSelector = createSelector(
  stateSelector,
  state => state.selectedThreadId
);

export const isComposeMessageModeSelector = createSelector(
  stateSelector,
  state =>
    (!!state.composeMessage.versionType ||
      state.composeMessage.editMode.fromForm) &&
    !state.composeMessage.editMode.fromReply
);

export const isEditingDraftMessageFromFormSelector = createSelector(
  stateSelector,
  state => state.composeMessage.editMode.fromForm
);

export const isEditingDraftMessageFromReplySelector = createSelector(
  stateSelector,
  state => state.composeMessage.editMode.fromReply
);

export const composeDraftMessageSelector = createSelector(
  stateSelector,
  state => state.composeMessage.draftMessage
);

export const draftMessageRecipientsSelector = createSelector(
  composeDraftMessageSelector,
  locApplicationSelector,
  (composeDraftMessage, locApp) =>
    composeDraftMessage
      ? getOnlyRecipients(composeDraftMessage.UIMessageData).map(p => ({
          displayName: getRecipientsDisplayName(locApp, p),
          party: p
        }))
      : []
);

export const composeMessageVersionTypeSelector = createSelector(
  stateSelector,
  state => state.composeMessage.versionType
);

export const composeMessageVersionLabelSelector = createSelector(
  stateSelector,
  state => state.composeMessage.versionLabel
);
export const composeMessageDpLocRefSelector = createSelector(
  stateSelector,
  state => state.composeMessage.dpLocRef
);

// find selected presentation to compose message
export const selectedMessageTypePresent = createSelector(
  presentationsSelector,
  composeMessageDpLocRefSelector,
  (presentations, messageTypeDpLocRef) => {
    return presentations.find(
      presentation => presentationLocRef(presentation) === messageTypeDpLocRef
    );
  }
);
export const selectedMessageTypeAllValidParties = createSelector(
  locEntitySelector,
  composeMessageVersionTypeSelector,
  selectedMessageTypePresent,
  locApplicationSelector,
  amendmentsSelector,
  (locEntity, typeOfMessage, presentation, locApp) => {
    // LocAppParties --> Applicant, Beneficiary, IssuingBank, AdvisingBank, ConfirmingBank, AvailableWithBank
    const locappEligibleParties = (parties?: Parties): Parties => {
      if (!parties) return {} as Parties;
      return Object.keys(parties).reduce<Parties>((updatedParties, key) => {
        const validParty = [
          'applicant',
          'beneficiary',
          'issuer',
          'advisingBank',
          'confirmingBank',
          'availableWithBank'
        ];
        if (validParty.includes(key)) {
          (updatedParties as any)[key] = parties[key as keyof Parties];
        } else {
          (updatedParties as any)[key] = null;
        }
        return updatedParties;
      }, {} as Parties);
    };

    const partiesFromLocApp = locappEligibleParties(
      locAppStateData(locApp)?.partiesFromStates as Parties
    );

    const resetExportParties = (parties: Parties): Parties =>
      Object.keys(parties).reduce<Parties>((updatedParties, key) => {
        if (key === 'applicant' || key === 'beneficiary' || key === 'issuer') {
          updatedParties[key] = parties[key];
        } else {
          (updatedParties as any)[key] = null;
        }
        return updatedParties;
      }, {} as Parties);

    if (locAppIsContourApply(locApp)) {
      return resetExportParties(partiesFromLocApp);
    }
    switch (typeOfMessage) {
      case TypesOfMessages.AMENDMENT: {
        const amendmentParties = locAmendmentData(
          locAmendmentLatest(locEntity.locAmend)
        )?.partiesFromStates;
        const prevConfirmingBank = locAmendmentPrevConfirmingBank(
          locAmendmentLatest(locEntity.locAmend)
        );
        return {
          ...amendmentParties,
          prevConfirmingBank
        } as Parties;
      }
      case TypesOfMessages.DEMAND_PRESENTATION: {
        if (presentation) {
          const presentationParties = presentationStateParties(presentation);
          const presentTo =
            presentationStateIdentityOfIntendedRecipient(presentation);
          const presentThrough =
            presentationStateData(presentation)?.presentedThrough;

          if (presentationParties?.nominatedBanks) {
            return {
              ...presentationParties,
              nominatedBanks: arrayUniqueBy([
                presentationStateData(presentation)?.nominatedBank,
                presentTo
              ]),
              presentingBank: presentThrough
            } as Parties;
          }
          return { ...presentationParties, presentThrough } as Parties;
        }

        return presentationStateParties(
          locEntity.dpList[locEntity.dpList.length - 1]
        );
      }
      default: {
        const issueDate = locAppIssueDate(locApp);
        if (issueDate) {
          return partiesFromLocApp;
        } else {
          if (partiesFromLocApp) {
            return resetExportParties(partiesFromLocApp);
          }
          return null;
        }
      }
    }
  }
);

export const messageToSelector = createSelector(
  selectedMessageTypeAllValidParties,
  parties => (parties ? getLcReceivers(parties) : [])
);

export const isChatWindowLoadingSelector = createSelector(
  stateSelector,
  state => state.isChatWindowLoading
);

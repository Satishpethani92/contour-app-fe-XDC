import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { latestLocIdSelector } from 'src/appv2/features/LetterOfCredit/redux';
import { currentIdentitySelector } from 'src/appv2/modules/identity';
import { identityParties } from 'src/appv2/utils/api/utils';
import {
  TypesOfMessagesType,
  TypesOfMessages,
  MessageType,
  MessageTypeType,
  UserPartyType,
  UserParty,
  MessageTypeState,
  DcFlowType
} from 'src/types';
import { isDcCancellationRequestPending } from '../api/transformThread';
import {
  allThreadsSelector,
  composeDraftMessageSelector,
  composeMessageVersionTypeSelector,
  selectedMessageTypeAllValidParties
} from '../redux';
import { locAppSelector } from '../../../../DocumentCredit/redux';
import { locAppType } from 'src/appv2/utils/api/locApplicationState';
import { draftProperties } from 'src/appv2/utils/api/draft';

const versionAndMessageTypesMapForApply: {
  [key in TypesOfMessagesType]: MessageTypeType[];
} = {
  [TypesOfMessages.DOCUMENTARY_CREDIT]: [MessageType.GENERAL],
  [TypesOfMessages.AMENDMENT]: [MessageType.GENERAL],
  [TypesOfMessages.DEMAND_PRESENTATION]: []
};

const versionAndMessageTypesMap: {
  [key in TypesOfMessagesType]: MessageTypeType[];
} = {
  [TypesOfMessages.DOCUMENTARY_CREDIT]: [
    MessageType.GENERAL,
    MessageType.LC_CANCELLATION_REQUEST
  ],
  [TypesOfMessages.AMENDMENT]: [MessageType.GENERAL],
  [TypesOfMessages.DEMAND_PRESENTATION]: [
    MessageType.GENERAL,
    MessageType.ADVICE_DISCHARGE,
    MessageType.ADVICE_REIMBURSMENT_PAYMENT,
    MessageType.AUTHORISATION_PAYMENT,
    MessageType.BILL_INSTRUCTIONS,
    MessageType.NOTICE_DISCREPANCY,
    MessageType.ADVICE_REFUSAL
  ]
};

const allowedbankParties = [
  UserParty.issuingBank,
  UserParty.confirmingBank,
  UserParty.advisingBank,
  UserParty.nominatedBank,
  UserParty.prevConfirmingBank,
  UserParty.presentingBank
];

const messageTypeAllowedParties: {
  [key in MessageTypeType]: UserPartyType[] | string[];
} = {
  [MessageType.GENERAL]: [
    ...allowedbankParties,
    UserParty.applicant,
    UserParty.beneficiary
  ],
  [MessageType.LC_CANCELLATION_REQUEST]: [
    UserParty.applicant,
    UserParty.beneficiary
  ],
  [MessageType.ADVICE_DISCHARGE]: allowedbankParties,
  [MessageType.ADVICE_REIMBURSMENT_PAYMENT]: allowedbankParties,
  [MessageType.AUTHORISATION_PAYMENT]: allowedbankParties,
  [MessageType.NOTICE_DISCREPANCY]: allowedbankParties,
  [MessageType.ADVICE_REFUSAL]: allowedbankParties,
  [MessageType.BILL_INSTRUCTIONS]: [UserParty.applicant]
};

export const useMessageTypeOptions = () => {
  const messageVersionType = useSelector(composeMessageVersionTypeSelector);
  const parties = useSelector(selectedMessageTypeAllValidParties);
  const latestLocId = useSelector(latestLocIdSelector);
  const threads = useSelector(allThreadsSelector);
  const draftMessage = useSelector(composeDraftMessageSelector);
  const currentIdentity = useSelector(currentIdentitySelector);
  const locApp = useSelector(locAppSelector);
  const isLocAppApplyTransaction =
    locAppType(locApp, !!draftProperties(locApp)) === DcFlowType.APPLY;

  return useMemo(() => {
    if (!messageVersionType) return [];
    let availableMessageTypes = (
      isLocAppApplyTransaction
        ? versionAndMessageTypesMapForApply[messageVersionType]
        : versionAndMessageTypesMap[messageVersionType]
    ).filter(messageType => {
      const allowedParties = messageTypeAllowedParties[
        messageType
      ] as UserPartyType[];
      return allowedParties.some(
        party =>
          currentIdentity &&
          parties &&
          identityParties(currentIdentity?.party, parties).includes(party)
      );
    });
    const isDcCancellationInProgress = isDcCancellationRequestPending(threads);
    if (
      (!latestLocId || isDcCancellationInProgress) &&
      draftMessage?.messageType !==
        MessageTypeState.LC_CANCELLATION_MESSAGE_STATE
    )
      availableMessageTypes = availableMessageTypes.filter(
        messageType => messageType !== MessageType.LC_CANCELLATION_REQUEST
      );

    return availableMessageTypes;
  }, [
    currentIdentity,
    draftMessage?.messageType,
    isLocAppApplyTransaction,
    latestLocId,
    messageVersionType,
    parties,
    threads
  ]);
};

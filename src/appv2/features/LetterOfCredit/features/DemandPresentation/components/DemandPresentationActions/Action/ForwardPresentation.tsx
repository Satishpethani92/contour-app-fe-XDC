import React from 'react';
import {
  Box,
  Button,
  DropButton,
  Text
} from '@contour/ui-templates/components';
import { ChevronDown } from '@contour/ui-templates/icons';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  presentationCurrentHolder,
  presentationStateData,
  presentationStateMembershipsByIdentity,
  presentationStateParticipantChain,
  presentationStateParties,
  presentationStatePermittedRecipients
} from 'src/appv2/utils/api/presentationState';
import { useAppDispatch } from 'src/store';
import { DataWrapper, DemandPresentationState, UserParty } from 'src/types';
import { useAppI18nContext } from '../../../i18n';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';
import {
  DemandPresentationBankAction,
  getDPEntitySelector,
  setRecipient,
  setUserAction,
  userActionSelector
} from '../../../redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';

const getUserPartyFromPresentationParties = (
  identity: string,
  presentation: DataWrapper<DemandPresentationState>
) => {
  const presentationParties = presentationStateParties(presentation);
  const presentationChain = presentationStateParticipantChain(presentation);
  const presentationData = presentationStateData(presentation);
  const currentHolder = presentationCurrentHolder(presentation);
  // If current identity is already the nominated bank then forward to self as issuing bank
  // If current identity has already forwarded once, forward to identity as issuing bank
  if (
    identity === presentationData?.nominatedBank &&
    currentHolder !== identity &&
    !presentationChain?.includes(identity)
  ) {
    return UserParty.nominatedBank;
  }
  if (identity === presentationParties?.confirmingBank) {
    return UserParty.confirmingBank;
  }
  return UserParty.issuingBank;
};

const useRecipientOptions = () => {
  const dp = useSelector(getDPEntitySelector);
  const t = useAppI18nContext();
  return useMemo(() => {
    const permittedRecipients = presentationStatePermittedRecipients(dp) ?? [];
    const list = permittedRecipients.map(recipient => {
      const recipientParty = getUserPartyFromPresentationParties(recipient, dp);
      const displayName =
        presentationStateMembershipsByIdentity(dp, recipient)
          ?.membershipMetadata.displayName || '';
      return {
        displayName,
        party: recipientParty,
        label: t('party', {
          context: recipientParty
        }),
        value: recipient
      };
    });
    // list should not be longer than 2; consisting of confirming & issuing bank
    list.length > 1 &&
      list[0].party !== UserParty.issuingBank &&
      list.reverse();
    return list;
  }, [dp, t]);
};

export type ForwardPresentationProps = {
  onClick?: () => void;
};

export default ({ onClick }: ForwardPresentationProps) => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const userAction = useSelector(userActionSelector);
  const recipients = useRecipientOptions();
  const { maker, checker, approver } =
    useSelector(userBusinessActionSelector) || {};

  if (userAction?.action === DemandPresentationBankAction.forwardPresentation)
    return (
      <Button
        primary
        label={t('action', { context: 'forwardPresentation' })}
        onClick={onClick}
      />
    );
  return (
    <DropButton
      dropContent={
        <Box>
          {recipients.map(({ displayName, label, value }) => (
            <DemandPresentationConfirmationModal
              key={value}
              actionContext={
                maker && checker && approver
                  ? 'addCoverLetter'
                  : 'addCoverLetter:InternalApproval'
              }
              textParams={{
                party: label,
                recipient: displayName
              }}
              triggerProps={{
                label: (
                  <Box pad={{ horizontal: 'medium', vertical: 'small' }}>
                    <Text color="slateGrey">{label}</Text>
                  </Box>
                ),
                color: 'white',
                focusIndicator: false,
                hoverIndicator: true,
                plain: true
              }}
              onClick={() => {
                dispatch(setRecipient(value));
                dispatch(
                  setUserAction({
                    action: DemandPresentationBankAction.forwardPresentation
                  })
                );
              }}
            />
          ))}
        </Box>
      }
      dropAlign={{ top: 'bottom' }}
      dropProps={{ margin: { top: 'xsmall' } }}
      icon={<ChevronDown />}
      label={t('action', { context: 'forwardPresentation' })}
      primary
      reverse
    />
  );
};

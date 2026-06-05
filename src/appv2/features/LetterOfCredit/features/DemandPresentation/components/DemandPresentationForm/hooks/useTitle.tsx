import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { draftActionFlow } from 'src/appv2/utils/api/draft';
import { presentationStateParticipantChain } from 'src/appv2/utils/api/presentationState';
import { FlowPresentation, UserParty } from 'src/types';
import { usePresentationIndex } from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import {
  DemandPresentationBankAction,
  DemandPresentationBeneficiaryAction,
  getDPEntitySelector,
  getPartyChainInfoSelector,
  userActionSelector
} from '../../../redux';

const useForwardNextRoleI18N = () => {
  const { nextParty, currentParty } =
    useSelector(getPartyChainInfoSelector) || {};
  const dp = useSelector(getDPEntitySelector);
  return useMemo(() => {
    const i18nPartyContext = {
      [UserParty.issuingBank]: 'issuingBank',
      [UserParty.nominatedBank]: 'nominatedBank',
      [UserParty.confirmingBank]: 'confirmingBank'
    };
    if (nextParty?.roles.nominatedBank) {
      const dpChain = presentationStateParticipantChain(dp);
      if (
        nextParty.roles.issuingBank &&
        (currentParty?.party === nextParty.party ||
          (dpChain?.findIndex(party => party === nextParty.party) ?? -1) >= 0)
      ) {
        return i18nPartyContext[UserParty.issuingBank];
      }
      return i18nPartyContext[UserParty.nominatedBank];
    }
    if (nextParty?.roles.confirmingBank) {
      return i18nPartyContext[UserParty.confirmingBank];
    }
    if (nextParty?.roles.issuingBank) {
      return i18nPartyContext[UserParty.issuingBank];
    }
    return null;
  }, [currentParty, dp, nextParty]);
};

type TitleOptions = {
  preview?: boolean;
  readOnly?: boolean;
  editing?: boolean;
};

/** @todo refactor */
export const useTitle = ({ preview, readOnly, editing }: TitleOptions) => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const index = usePresentationIndex();
  const dpFlow = draftActionFlow(dp);
  const userAction = useSelector(userActionSelector);
  const nextPartyRoleI18N = useForwardNextRoleI18N();
  const isEditPresentation =
    userAction?.action === DemandPresentationBeneficiaryAction.editPresentation;

  const isReturnPresentation =
    userAction?.action === DemandPresentationBankAction.returnPresentation ||
    dpFlow === FlowPresentation.BANK_RETURN;

  const isForwardPresentation =
    userAction?.action === DemandPresentationBankAction.forwardPresentation ||
    dpFlow === FlowPresentation.BANK_FORWARD;
  const isEditCoverLetter =
    userAction?.action === DemandPresentationBankAction.forwardPresentation &&
    dpFlow === FlowPresentation.BANK_FORWARD;

  const isAcceptPresentation =
    userAction?.action === DemandPresentationBankAction.acceptPresentation ||
    dpFlow === FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION;

  const isSetPaymentDueDate =
    dpFlow === FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE;

  const isReleaseDocuments =
    dpFlow === FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS;
  const isSetPaymentDueDateAndReleaseDocuments =
    dpFlow ===
    FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC;

  return useMemo(() => {
    const options: {
      context: string;
      index?: number;
      party?: string;
    } = {
      context: 'createPresentation',
      index,
      party: undefined
    };
    if (preview) {
      options.context = 'presentation';
    } else if (isEditPresentation) {
      options.context = 'editPresentation';
    } else if (editing) {
      options.context = 'editDraft';
    } else if (isReturnPresentation) {
      options.context = 'returnPresentation';
    } else if (isForwardPresentation) {
      options.context = isEditCoverLetter
        ? 'editCoverLetter'
        : 'forwardPresentation';
      options.party = t('party', {
        context: nextPartyRoleI18N
      });
    } else if (isAcceptPresentation) {
      options.context = 'acceptPresentation';
    } else if (isSetPaymentDueDate) {
      options.context = 'setPaymentDueDate';
    } else if (isReleaseDocuments) {
      options.context = 'releaseDocuments';
    } else if (isSetPaymentDueDateAndReleaseDocuments) {
      options.context = 'setPaymentDueDateAndReleaseDocuments';
    } else if (readOnly) {
      options.context = 'presentation';
    }
    return t('title', options);
  }, [
    index,
    preview,
    isEditPresentation,
    editing,
    isReturnPresentation,
    isForwardPresentation,
    isAcceptPresentation,
    isSetPaymentDueDate,
    isReleaseDocuments,
    isSetPaymentDueDateAndReleaseDocuments,
    readOnly,
    t,
    isEditCoverLetter,
    nextPartyRoleI18N
  ]);
};

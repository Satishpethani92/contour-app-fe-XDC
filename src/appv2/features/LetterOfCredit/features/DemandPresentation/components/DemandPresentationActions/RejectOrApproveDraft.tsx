import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { buildField, Field } from 'src/appv2/components/Form';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { userCurrentSelector } from 'src/appv2/modules/user';
import { isEmpty } from 'src/appv2/utils/validation';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../../i18n';
import {
  setCommentDraft,
  formUserCommentSelector,
  getDPEntitySelector,
  removeCommentDraft,
  getDPInfoSelector,
  getDPParticipantDetailsSelector
} from '../../redux';
import { useActionPromiseHandler, useRecipientName } from '../../hooks';
import DemandPresentationConfirmationModal from '../DemandPresentationConfirmationModal';
import { draftActionFlow } from 'src/appv2/utils/api/draft';
import { FlowPresentation, InputRestrictions, Product } from 'src/types';
import { useDcListType } from 'src/appv2/features/DcList/hooks';

const InternalApprovalRequiredText: Record<string, string> = {
  [FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION]:
    'sendForInternalApproval:AcceptPresentation',
  [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE]:
    'sendForInternalApproval:SetPaymentDueDate',
  [FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS]:
    'sendForInternalApproval:ReleaseDocuments',
  [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC]:
    'sendForInternalApproval:SetPaymentDueDateAndReleaseDocuments'
};

const ApprovalDraftActionContext: Record<string, string> = {
  [FlowPresentation.BANK_FORWARD]: 'forwardPresentation',
  [FlowPresentation.BANK_RETURN]: 'returnPresentation',
  [FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION]: 'acceptPresentation',
  [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE]: 'setPaymentDueDate',
  [FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS]: 'releaseDocuments',
  [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC]:
    'approval:SetPaymentDueDateAndReleaseDocuments'
};
const ApproveDraftAction = () => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const draftFlow = draftActionFlow(dp);
  const { myRoles } = useSelector(getDPInfoSelector) || {};
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};
  const recipient = useRecipientName();
  const draftComment = useSelector(formUserCommentSelector);
  const textParams = useMemo(() => {
    let modalRecipient = recipient;
    let modalActionContext = 'presentThis';
    if (draftFlow === FlowPresentation.BANK_RETURN) {
      modalActionContext = 'returnPresentation';
    } else if (draftFlow === FlowPresentation.BANK_FORWARD) {
      modalActionContext = 'forwardPresentation';
    }
    if (
      draftFlow &&
      (
        [
          FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION,
          FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS,
          FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE,
          FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC
        ] as string[]
      ).includes(draftFlow)
    ) {
      modalRecipient = applicant;
    }
    return {
      recipient: modalRecipient,
      action: t('modalAction', {
        context: modalActionContext
      })
    };
  }, [applicant, draftFlow, recipient, t]);
  const {
    actions: { approveDraft },
    isApproverAction,
    pendingOtherApprovers
  } = useDraftActions(dp);

  const context = useMemo(() => {
    if (!isApproverAction) {
      const internalApprovalTextContext =
        draftFlow && InternalApprovalRequiredText[draftFlow];
      return internalApprovalTextContext || 'sendForInternalApproval';
    }
    if (myRoles.beneficiary) return 'presentToBank';
    const approvalTextContext =
      draftFlow && ApprovalDraftActionContext[draftFlow];
    return approvalTextContext || '';
  }, [draftFlow, isApproverAction, myRoles]);
  const handlePromise = useActionPromiseHandler(context, t);
  const handleApproveDraft = useCallback(() => {
    approveDraft &&
      handlePromise(
        approveDraft(
          isEmpty(draftComment?.comment) ? undefined : draftComment?.comment
        )
      );
  }, [approveDraft, draftComment, handlePromise]);

  if (!approveDraft) return null;
  return (
    <DemandPresentationConfirmationModal
      actionContext={context}
      disabled={pendingOtherApprovers}
      onClick={handleApproveDraft}
      primaryAction
      textParams={textParams}
    />
  );
};

const RejectDraftAction = () => {
  const t = useAppI18nContext();
  const [dispatch] = useAppDispatch();
  const draftComment = useSelector(formUserCommentSelector);
  const currentUser = useSelector(userCurrentSelector);
  const dp = useSelector(getDPEntitySelector);
  const {
    actions: { rejectDraft },
    pendingOtherApprovers
  } = useDraftActions(dp);

  const context = 'returnInternally';
  const handlePromise = useActionPromiseHandler(context, t);
  const handleRejectDraft = useCallback(() => {
    // avoid causing a comment entry to be generate if empty string
    rejectDraft &&
      handlePromise(
        rejectDraft(
          isEmpty(draftComment?.comment) ? undefined : draftComment?.comment
        )
      );
  }, [draftComment, handlePromise, rejectDraft]);
  const handleReasonInput = useCallback(
    (textValue: string) => {
      currentUser &&
        dispatch(
          setCommentDraft({
            comment: textValue,
            created: Date.now(),
            userDisplayedName: currentUser?.displayName
          })
        );
    },
    [currentUser, dispatch]
  );
  const handleCancel = useCallback(() => {
    dispatch(removeCommentDraft());
  }, [dispatch]);

  const inputProps = useMemo(
    () =>
      buildField(
        {
          label: 'field_returnDraft',
          name: '',
          onChange: handleReasonInput,
          showOptional: true,
          type: 'TextArea',
          value: draftComment?.comment || '',
          config: {
            maxLength: InputRestrictions.length1000
          }
        },
        t
      ),
    [draftComment, handleReasonInput, t]
  );

  if (!rejectDraft) return null;
  return (
    <DemandPresentationConfirmationModal
      actionContext={context}
      disabled={pendingOtherApprovers}
      onClick={handleRejectDraft}
      onClose={handleCancel}
    >
      <Field
        contentProps={{
          overflow: 'auto'
        }}
        input={inputProps}
      />
    </DemandPresentationConfirmationModal>
  );
};

const useDraftActionRestriction = () => {
  const dp = useSelector(getDPEntitySelector);
  const flow = draftActionFlow(dp);
  const dcType = useDcListType();

  return useMemo(() => {
    if (flow && flow === FlowPresentation.BANK_RETURN) {
      return true;
    }
    if (
      flow &&
      (
        [
          FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION,
          FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS,
          FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE,
          FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC
        ] as string[]
      ).includes(flow as string)
    ) {
      return dcType === Product.DC_IMPORT;
    }
    return dcType === Product.DC_EXPORT;
  }, [dcType, flow]);
};

export default () => {
  const isAllowed = useDraftActionRestriction();
  const dp = useSelector(getDPEntitySelector);
  const {
    actions: { approveDraft, rejectDraft }
  } = useDraftActions(dp);

  if (!(approveDraft || rejectDraft) || !isAllowed) return null;
  return (
    <Box align="center" direction="row" gap="small">
      <RejectDraftAction />
      <ApproveDraftAction />
    </Box>
  );
};

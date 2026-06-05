import React from 'react';
import {
  AlertProps,
  AlertType,
  Box,
  Text
} from '@contour/ui-templates/components';
import compareVersions from 'compare-versions';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  locEntitySelector,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import {
  cordaVersionMapSelector,
  currentIdentitySelector
} from 'src/appv2/modules/identity';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import {
  draftActionFlow,
  draftAsyncStatus,
  draftIsReturned,
  draftNextAction,
  draftReturnComment
} from 'src/appv2/utils/api/draft';
import { presentationStateStatus } from 'src/appv2/utils/api/presentationState';
import {
  DateTimeFormat,
  formatDateTime,
  toIsoString
} from 'src/appv2/utils/moment';
import {
  BusinessAccess,
  FlowPresentation,
  Nullable,
  PresentationStatus
} from 'src/types';
import { PresentationDetails, UploadFileFieldPattern } from '../../../core';
import { useRecipientName } from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import {
  getDPEntitySelector,
  getDPInfoSelector,
  getDPParticipantDetailsSelector,
  getFormDataSelector,
  getPartyChainInfoSelector,
  serviceErrorSelector
} from '../../../redux';

const useInternalReturnAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const entity = useSelector(locEntitySelector);
  const dp = useSelector(getDPEntitySelector);
  return useMemo(() => {
    const draftComment = draftReturnComment(entity, dp);
    const isReturned = draftIsReturned(entity, dp);
    /** @description just show that the draft was returned internally even if no comment */
    return isReturned
      ? {
          type: AlertType.Warning,
          message: (
            <Box>
              <Text>{t('alert', { context: 'returnInternally' })}</Text>
              {draftComment?.comment && <Text>{draftComment.comment}</Text>}
            </Box>
          )
        }
      : undefined;
  }, [entity, dp, t]);
};

type PartyVersionAlerts = {
  presentThrough?: AlertProps;
  presentTo?: AlertProps;
};

const useSendForInternalApprovalAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const recipient = useRecipientName();
  const dp = useSelector(getDPEntitySelector);
  const entity = useSelector(locEntitySelector);
  const dpNextAction = draftNextAction(entity, dp);
  const dpFlow = draftActionFlow(dp);
  const { approver, checker } = useSelector(userBusinessActionSelector) || {};
  return useMemo(() => {
    let context = 'sendForInternalApproval';
    const actionFlowContext: Record<string, string> = {
      [FlowPresentation.BENEFICIARY_SUBMIT]: 'presentThis',
      [FlowPresentation.BENEFICIARY_RESUBMIT]: 'presentThis',
      [FlowPresentation.BANK_RETURN]: 'returnPresentation',
      default: 'forwardPresentation'
    };
    const flowContext: Record<string, string> = {
      [FlowPresentation.ISSUING_BANK_ACCEPT_PRESENTATION]: `${context}:AcceptPresentation`,
      [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE]: `${context}:SetPaymentDueDate`,
      [FlowPresentation.ISSUING_BANK_RELEASE_DOCUMENTS]: `${context}:ReleaseDocuments`,
      [FlowPresentation.ISSUING_BANK_SET_PAYMENT_DUE_DATE_AND_RELEASE_DOC]: `${context}:SetPaymentDueDateAndReleaseDocuments`,
      default: context
    };
    context = flowContext[dpFlow as string] ?? flowContext.default;
    const actionContext =
      actionFlowContext[dpFlow as string] ?? actionFlowContext.default;

    return (dpNextAction === BusinessAccess.CHECK && !checker) ||
      (dpNextAction === BusinessAccess.APPROVE && !approver)
      ? {
          type: AlertType.Informational,
          message: t('alert', {
            context,
            recipient,
            action: t('modalAction', {
              context: actionContext
            })
          })
        }
      : undefined;
  }, [approver, checker, dpFlow, dpNextAction, recipient, t]);
};

const usePendingSendAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const asyncState = draftAsyncStatus(dp);
  if (asyncState) {
    const timestamp = formatDateTime(
      asyncState.recordedAt,
      DateTimeFormat.LongDateShortTimeWithGMT
    );
    if (asyncState?.failed)
      return {
        type: 'error',
        message: t('alert', { context: 'pendingSendFailed', timestamp })
      };
    if (asyncState?.pending)
      return {
        type: 'warning',
        message: t('alert', {
          context: 'pendingSend',
          timestamp
        })
      };
  }
  return null;
};

const useSubmitErrorAlert = (): Nullable<AlertProps> => {
  const exception = useSelector(serviceErrorSelector);
  const t = useAppI18nContext();
  if (!exception) return null;
  return {
    type: 'error',
    dismissable: true,
    message:
      exception.eid && exception.timestamp ? (
        <Box fill="horizontal">
          <Text>{t('alert', { context: 'exceptionLine1' })}</Text>
          <Text>
            {t('alert', { context: 'exceptionLine2', id: exception.eid })}
          </Text>
          <Text>
            {t('alert', {
              context: 'exceptionLine3',
              datetime: toIsoString(exception.timestamp)
            })}
          </Text>
        </Box>
      ) : (
        t('alert', { context: 'exceptionUnknown' })
      )
  };
};

const usePresentedToBankAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const recipient = useRecipientName();
  const { flowState } = useSelector(getDPInfoSelector) || {};
  const { currentParty, previousParty } = useSelector(
    getPartyChainInfoSelector
  );
  const myIdentity = useSelector(currentIdentitySelector);
  return useMemo(() => {
    if (!flowState.underReview) return undefined;
    if (myIdentity?.party === currentParty?.party) return undefined;
    return {
      type: AlertType.Informational,
      message: t('alert', {
        context: previousParty?.roles.beneficiary
          ? 'presentedToBank'
          : 'forwardedToBank',
        recipient
      })
    };
  }, [currentParty, flowState, myIdentity, previousParty, recipient, t]);
};

const useReturnedByBankAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const { reasonForReturn, isCurrentHolder } =
    useSelector(getDPInfoSelector) || {};
  const { previousParty, currentParty } = useSelector(
    getPartyChainInfoSelector
  );
  return useMemo(() => {
    if (!reasonForReturn) return undefined;
    return isCurrentHolder
      ? {
          type: AlertType.Warning,
          message: t('alert', {
            context: 'presentationReturnedBy',
            party: previousParty?.displayName
          })
        }
      : {
          type: AlertType.Informational,
          message: t('alert', {
            context: 'presentationReturnedTo',
            party: currentParty?.displayName
          })
        };
  }, [reasonForReturn, isCurrentHolder, t, previousParty, currentParty]);
};

const useFormValidationAlert = (
  validationErrors?: Record<string, any>
): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const formData = useSelector(getFormDataSelector);
  return useMemo(() => {
    if (!validationErrors) return undefined;
    const fieldErrors = Object.keys(validationErrors);
    const fileValidationErrors = fieldErrors.filter(field =>
      UploadFileFieldPattern.test(field)
    );
    const onlyFileValidationErrors =
      fileValidationErrors.length === fieldErrors.length;
    const onlyMissingRequiredFilesError =
      onlyFileValidationErrors &&
      fileValidationErrors.reduce(
        (result: boolean, field) =>
          result && !(formData[field] as Array<any>)?.length,
        true
      );

    return fieldErrors.length
      ? {
          type: 'error',
          message: t('alert', {
            context:
              onlyFileValidationErrors && !onlyMissingRequiredFilesError
                ? 'unableToAttachOneOrMoreFiles'
                : 'checkSubmission'
          })
        }
      : undefined;
  }, [formData, t, validationErrors]);
};

const useDocumentsReleasedAlert = (): Nullable<AlertProps> => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const dpStatus = presentationStateStatus(dp);
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};

  return useMemo(() => {
    if (dpStatus && dpStatus === PresentationStatus.IssuingBankReleased)
      return {
        type: 'info',
        message: t('alert', {
          context: 'documentsReleased',
          recipient: applicant
        })
      };
  }, [applicant, dpStatus, t]);
};

export const useLowerPartyVersionAlert = (): PartyVersionAlerts => {
  const cordaVersionMap = useSelector(cordaVersionMapSelector);
  const documentVersion = useSelector(versionSelector);
  const formValue = useSelector(getFormDataSelector);
  const presentThroughFormValue = formValue[PresentationDetails.presentThrough];
  const presentToFormValue = formValue[PresentationDetails.nominatedBank];
  const t = useAppI18nContext();

  const presentThroughVersion = cordaVersionMap.get(
    presentThroughFormValue
  )?.cordappVersion;
  const presentToVersion =
    cordaVersionMap.get(presentToFormValue)?.cordappVersion;

  const alerts: PartyVersionAlerts = {};

  if (
    presentThroughVersion &&
    documentVersion &&
    compareVersions.compare(presentThroughVersion, documentVersion, '<')
  ) {
    alerts.presentThrough = {
      type: 'warning',
      message: t('alert_partyLowerVersionInline', {
        party: t('alert_presentThroughBank')
      })
    };
  }

  if (
    presentToVersion &&
    documentVersion &&
    compareVersions.compare(presentToVersion, documentVersion, '<')
  ) {
    alerts.presentTo = {
      type: 'warning',
      message: t('alert_partyLowerVersionInline', {
        party: t('alert_presentToBank')
      })
    };
  }

  return alerts;
};

export const useAlert = (
  preview?: boolean,
  validationErrors?: Record<string, any>
): AlertProps | undefined => {
  const { myRoles, flowState } = useSelector(getDPInfoSelector) || {};
  const internalReturnAlert = useInternalReturnAlert();
  const documentsReleasedAlert = useDocumentsReleasedAlert();
  const sendForInternalApprovalAlert = useSendForInternalApprovalAlert();
  const returnedByBankAlert = useReturnedByBankAlert();
  const presentedToBankAlert = usePresentedToBankAlert();
  const formValidationError = useFormValidationAlert(validationErrors);
  const submissionErrorAlert = useSubmitErrorAlert();
  const asyncStatusAlert = usePendingSendAlert();

  const alert = useMemo(() => {
    const prioritization = [];
    presentedToBankAlert && prioritization.push(presentedToBankAlert);
    returnedByBankAlert && prioritization.push(returnedByBankAlert);
    sendForInternalApprovalAlert &&
      prioritization.push(sendForInternalApprovalAlert);
    internalReturnAlert && prioritization.push(internalReturnAlert);
    formValidationError && prioritization.push(formValidationError);
    documentsReleasedAlert && prioritization.push(documentsReleasedAlert);
    asyncStatusAlert && prioritization.push(asyncStatusAlert);
    submissionErrorAlert && prioritization.push(submissionErrorAlert);
    return prioritization.pop();
  }, [
    asyncStatusAlert,
    documentsReleasedAlert,
    formValidationError,
    internalReturnAlert,
    presentedToBankAlert,
    returnedByBankAlert,
    sendForInternalApprovalAlert,
    submissionErrorAlert
  ]);

  if (preview) return;
  if (myRoles.applicant && flowState.released) return;
  return alert;
};

import React from 'react';
import {
  AlertProps,
  AlertType,
  Box,
  Text
} from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { MessageDraft, Nullable } from 'src/types';
import { useAppI18nContext } from '../i18n';

const useInternalReturnAlert = (
  messageDraft: Nullable<MessageDraft>
): AlertProps | undefined => {
  const t = useAppI18nContext();
  return useMemo(() => {
    return messageDraft?.returned
      ? {
          type: AlertType.Warning,
          message: (
            <Box>
              <Text>{t('alert:returnInternally')}</Text>
              <Text>{messageDraft?.returnReason?.comment}</Text>
            </Box>
          )
        }
      : undefined;
  }, [messageDraft, t]);
};

const useSendForInternalApprovalAlert = (hasAction: boolean) => {
  const t = useAppI18nContext();
  const { approver, checker } = useSelector(userBusinessActionSelector) || {};

  return useMemo(() => {
    return (!hasAction && !checker) || (!hasAction && !approver)
      ? {
          type: AlertType.Informational,
          message: t('alert:sendForInternalApproval')
        }
      : undefined;
  }, [approver, checker, hasAction, t]);
};

export const useMessageAlerts = (
  messageDraft: Nullable<MessageDraft>,
  hasAction: boolean
) => {
  const internalReturnAlert = useSendForInternalApprovalAlert(hasAction);
  const sendForInternalApprovalAlert = useInternalReturnAlert(messageDraft);
  return internalReturnAlert || sendForInternalApprovalAlert;
};

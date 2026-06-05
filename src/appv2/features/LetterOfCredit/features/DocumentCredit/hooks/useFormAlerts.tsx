import React from 'react';
import { useMemo } from 'react';
import { Trans } from 'react-i18next';
import { useSelector } from 'react-redux';
import { AlertProps, AlertType } from '@contour/ui-templates/components';
import { formatDateTime } from 'src/appv2/utils/moment';
import { useAppI18nContext } from '../i18n';
import { bnoVersionSelector, flowDataSelector } from '../redux';
import useFormFlow from './useFormFlow';
import useFormUser from './useFormUser';
import useFormStatus from './useFormStatus';
import useFormValue from './useFormValue';
import useFormParty from './useFormParty';
import { useLocActionable } from '../../../hooks';
import compareVersions from 'compare-versions';
import { identityVersionsSelector } from 'src/appv2/modules/identity';
import { BnoProducts } from '../../../enum';

export default (): AlertProps | undefined => {
  const t = useAppI18nContext();
  const { pending } = useSelector(flowDataSelector) || {};
  const { returnReason, partyReturnReason, flowI18nKey, flowResponder } =
    useFormFlow();
  const { isDraftReturn, isReturn, isDraft, isCoDrafting } = useFormStatus();
  const { userHasDraftAction, userIsResponderParty } = useFormUser();
  const { formParty, getFormIdentityByIdentity } = useFormParty();
  const { formError } = useFormValue();
  const { presentDrafting, requestable } = useLocActionable();
  const bnoContractVersion = useSelector(bnoVersionSelector);
  const bnoDCVersion = bnoContractVersion?.contents.find(
    e => e.product === BnoProducts.DC
  )?.cordappVersion;
  const applicantVersion = useSelector(identityVersionsSelector).find(
    i => i.x500name === formParty.applicant?.x500
  )?.cordappVersion;

  // Default to false
  const applicantLowerVersion =
    applicantVersion && bnoDCVersion
      ? compareVersions(applicantVersion, bnoDCVersion) < 0
      : false;

  return useMemo(() => {
    if (applicantLowerVersion) {
      return {
        type: AlertType.Warning,
        message: t('alert:applicantLowerVersion')
      };
    }

    if (formError) {
      return {
        type: AlertType.Error,
        message: t('alert:validation')
      };
    }

    if (pending?.failed) {
      return {
        type: AlertType.Error,
        message: t('alert:failed', {
          time: formatDateTime(pending.recordedAt)
        })
      };
    }

    if (pending?.pending) {
      return {
        type: AlertType.Informational,
        message: t('alert:pending', {
          time: formatDateTime(pending.recordedAt)
        })
      };
    }

    if (isCoDrafting && !userIsResponderParty) {
      return {
        type: AlertType.Informational,
        message: t('alert:viewer', {
          context: flowI18nKey,
          name: flowResponder?.name
        })
      };
    }

    if (isDraftReturn) {
      return {
        type: AlertType.Warning,
        message: (
          <Trans
            t={t}
            i18nKey="alert:returnReasonInternal"
            context={returnReason?.comment ? undefined : 'noReason'}
            values={{ reason: returnReason?.comment }}
            components={{
              comment: (
                <div
                  style={{
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word'
                  }}
                />
              )
            }}
          />
        )
      };
    }

    if (flowI18nKey && isDraft && !userHasDraftAction) {
      return {
        type: AlertType.Informational,
        message: t(flowI18nKey, { context: 'alert' })
      };
    }

    if (!isDraft && isReturn && partyReturnReason) {
      const authorIdentity = getFormIdentityByIdentity(
        partyReturnReason.authorName
      );
      return {
        type: AlertType.Warning,
        message: (
          <Trans
            t={t}
            i18nKey="alert:returnReason"
            values={{
              reason: partyReturnReason.comment,
              name: authorIdentity?.name
            }}
            components={{
              bold: <strong />,
              comment: (
                <div
                  style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}
                />
              )
            }}
          />
        )
      };
    }

    if (presentDrafting && requestable) {
      return {
        type: AlertType.Informational,
        message: t('alert:pendingDocumentPresentation')
      };
    }

    return undefined;
  }, [
    formError,
    isCoDrafting,
    userIsResponderParty,
    pending?.pending,
    pending?.failed,
    pending?.recordedAt,
    isDraftReturn,
    isReturn,
    partyReturnReason,
    flowI18nKey,
    isDraft,
    presentDrafting,
    userHasDraftAction,
    requestable,
    t,
    flowResponder?.name,
    returnReason?.comment,
    getFormIdentityByIdentity,
    applicantLowerVersion
  ]);
};

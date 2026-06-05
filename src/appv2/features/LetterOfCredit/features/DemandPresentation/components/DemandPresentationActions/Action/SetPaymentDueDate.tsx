import React from 'react';
import { toast } from '@contour/ui-templates/components';
import moment from 'moment-timezone';
import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { FormField } from 'src/appv2/components/Form';
import { useDraftActions } from 'src/appv2/features/LetterOfCredit/hooks';
import { userBusinessActionSelector } from 'src/appv2/modules/user';
import { draftActionArgs } from 'src/appv2/utils/api/draft';
import { presentationStateData } from 'src/appv2/utils/api/presentationState';
import { toIsoString, dateTimeToTimestamp } from 'src/appv2/utils/moment';
import { useAppDispatch } from 'src/store';
import { DemandPresentationDraftSetMaturityDateArgs } from 'src/types';
import { Others as OthersFields } from '../../../core';
import { useReturnToOverview } from '../../../hooks';
import { useAppI18nContext } from '../../../i18n';
import {
  getDPEntitySelector,
  getDPParticipantDetailsSelector,
  setPaymentDueDateThunk
} from '../../../redux';
import DemandPresentationConfirmationModal from '../../DemandPresentationConfirmationModal';

export const usePaymentDueDateField = () => {
  const t = useAppI18nContext();
  const dp = useSelector(getDPEntitySelector);
  const dpDate = presentationStateData(dp)?.presentationDate;
  const dpMaturityDate = (
    draftActionArgs(dp) as
      | DemandPresentationDraftSetMaturityDateArgs
      | undefined
  )?.maturityDate;
  const [dueDate, setDueDate] = useState(
    dpMaturityDate ? toIsoString(dpMaturityDate) : ''
  );
  const [fieldError, setFieldError] = useState('');
  const validateValue = useCallback(
    (value: string) => {
      const isValid =
        dpDate && value && moment(value).isSameOrAfter(new Date(), 'day');
      setFieldError(
        isValid ? '' : t('error', { context: 'invalidPaymentDueDate' })
      );
      return isValid;
    },
    [dpDate, t]
  );
  const validateDueDate = useCallback(
    () => validateValue(dueDate),
    [dueDate, validateValue]
  );
  const componentFieldProps = useMemo(
    () => ({
      value: dueDate,
      onChange: (value: string) => {
        validateValue(value);
        setDueDate(value);
      }
    }),
    [dueDate, validateValue]
  );
  const component = useMemo(
    () => (
      <FormField
        error={fieldError}
        name={OthersFields.paymentDueDate}
        margin="none"
        fieldProps={componentFieldProps}
      />
    ),
    [fieldError, componentFieldProps]
  );
  const dueDateValue = dateTimeToTimestamp(dueDate);
  return [component, dueDateValue, validateDueDate] as [
    typeof component,
    typeof dueDateValue,
    typeof validateDueDate
  ];
};

const SetPaymentDueDate = () => {
  const [dispatch] = useAppDispatch();
  const t = useAppI18nContext();
  const { applicant } = useSelector(getDPParticipantDetailsSelector) || {};
  const { checker, approver } = useSelector(userBusinessActionSelector) || {};
  const titleContext = 'setPaymentDueDate';
  const actionContext =
    checker && approver
      ? titleContext
      : 'sendForInternalApproval:SetPaymentDueDate';
  const [back] = useReturnToOverview();
  const dp = useSelector(getDPEntitySelector);
  const {
    actions: { updateDraft }
  } = useDraftActions(dp);
  const isUpdateAction = !!updateDraft;
  const [dueDateField, dueDateValue, validate] = usePaymentDueDateField();
  const handleSetDueDate = useCallback(
    (keepOpen?: () => void) => {
      const toastTitleContext =
        checker && approver ? 'setPaymentDueDate' : 'sendForInternalApproval';

      validate()
        ? dispatch(
            setPaymentDueDateThunk({
              maturityDate: dueDateValue,
              onSuccess() {
                toast.success({
                  title: t('toastTitle', { context: toastTitleContext })
                });
                back();
              },
              onError() {
                toast.error({
                  title: t('toastTitle', {
                    context: `${toastTitleContext}Failed`
                  })
                });
              }
            })
          )
        : keepOpen?.();
    },
    [approver, back, checker, dispatch, dueDateValue, t, validate]
  );
  const textParams = useMemo(() => ({ recipient: applicant }), [applicant]);

  return (
    <DemandPresentationConfirmationModal
      actionContext={actionContext}
      onClick={handleSetDueDate}
      primaryAction
      textParams={textParams}
      titleContext={titleContext}
      triggerProps={{
        label: t('action', {
          context: isUpdateAction ? 'edit:PaymentDueDate' : titleContext
        })
      }}
    >
      {dueDateField}
    </DemandPresentationConfirmationModal>
  );
};

export default SetPaymentDueDate;

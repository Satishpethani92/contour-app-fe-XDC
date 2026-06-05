import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { DcFlowType, ExceptionMessage, FlowAmendment } from 'src/types';
import {
  useFormDraftActions,
  useFormFlow,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { approveAmendment, markAmendmentAsIssued } from '../../redux';

type ActionAmendmentIssueProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const flowI18nKeyForE2E = 'BANK_ADVISE_ISSUING_BANK';

const ActionAmendmentIssue = ({ onSubmit }: ActionAmendmentIssueProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { flow, flowType } = useFormFlow();
  let { flowI18nKey } = useFormFlow();
  const { goRedirect, editMode } = useAmendViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { issueAmendmentPayload, markAsIssuedAmendmentPayload } =
    useFormPayload();
  const isFlowTypeApply = flowType === DcFlowType.APPLY;
  if (!isFlowTypeApply) {
    flowI18nKey = flowI18nKeyForE2E;
  }

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const issueButtonProps = useMemo(() => {
    const label = isFlowTypeApply
      ? t('button:addBankDetailsAndMarkAsIssued')
      : t('button:internalApprove', { context: flowI18nKey });
    const onClickFlowAction = isFlowTypeApply
      ? FlowAmendment.MARK_AMENDMENT_ISSUED
      : FlowAmendment.BANK_ADVISE_ISSUING_BANK;
    return {
      label: label,
      onClick: () => editMode(onClickFlowAction)
    };
  }, [editMode, flowI18nKey, isFlowTypeApply, t]);

  const submit = useCallback(() => {
    const dispatchedCallBack = () =>
      isFlowTypeApply
        ? dispatch(markAmendmentAsIssued(markAsIssuedAmendmentPayload()))
        : dispatch(approveAmendment(issueAmendmentPayload()));
    dispatchedCallBack()
      .then(() => {
        toast.success({
          title: t('toast:internalApprove', {
            context: `${contentContext}success`
          })
        });
        goRedirect();
      })
      .catch(error => {
        let message = error.message;
        if (error.message === ExceptionMessage.numberOfAmendmentNotUnique) {
          message = t('error_numberOfAmendmentNotUnique');
        }
        toast.error(
          {
            title: t('toast:internalApprove', {
              context: `${contentContext}failed`
            }),
            content: message
          },
          {
            duration: Infinity
          }
        );
      })
      .finally(() => {
        modalRef.current?.close();
      });
  }, [
    contentContext,
    dispatch,
    goRedirect,
    isFlowTypeApply,
    issueAmendmentPayload,
    markAsIssuedAmendmentPayload,
    t
  ]);

  return flow === FlowAmendment.BANK_ADVISE_ISSUING_BANK ||
    flow === FlowAmendment.MARK_AMENDMENT_ISSUED ? (
    <>
      <Button
        primary
        label={t('button:internalApprove', { context: flowI18nKey })}
        onClick={() => {
          onSubmit?.({
            callback: () => {
              modalRef.current?.open();
            }
          });
        }}
      />
      <OneModal
        ref={modalRef}
        containerProps={{ width: '560px' }}
        cancel={{ disabled: pending, label: t('common.button.cancel') }}
      >
        {{
          header: t('title:internalApprove', { context: flowI18nKey }),
          body: (
            <Paragraph fill>
              {t('text:internalApproval', {
                context: contentContext || `${flowI18nKey}exception`
              })}
            </Paragraph>
          ),
          action: (
            <Button
              primary
              disabled={pending}
              label={t('button:send', { context: flowI18nKey })}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  ) : (
    <Button primary {...issueButtonProps} />
  );
};

export default ActionAmendmentIssue;

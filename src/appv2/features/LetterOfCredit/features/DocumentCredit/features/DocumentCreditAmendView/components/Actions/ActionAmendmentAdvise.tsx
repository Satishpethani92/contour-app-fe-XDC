import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import {
  useFormFlow,
  useFormDraftActions,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../../../i18n';
import { approveAmendment } from '../../redux';
import { useAmendViewFormActions } from '../../hooks';

const advisesFlowKeyMap: Record<string, string> = {
  PREV_CONFIRMING_BANK_RESPOND_AM: 'BANK_ADVISE_PREV_CONFIRMING_BANK',
  AVAILABLE_WITH_BANK_RESPOND_AM: 'BANK_ADVISE_AVAILABLE_WITH_BANK',
  ADVISING_BANK_RESPOND_AM: 'BANK_ADVISE_ADVISING_BANK'
};

type ActionAmendmentAdviseProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionAmendmentAdvise = ({ onSubmit }: ActionAmendmentAdviseProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect } = useAmendViewFormActions();
  const { flowI18nKey } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { adviseAmendmentPayload } = useFormPayload();

  const adviseFlowKey = useMemo(
    () => advisesFlowKeyMap[flowI18nKey] ?? flowI18nKey,
    [flowI18nKey]
  );

  const contentContext = useMemo(
    () => (isApproverAction ? adviseFlowKey : ''),
    [adviseFlowKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(approveAmendment(adviseAmendmentPayload()))
      .then(() => {
        toast.success({
          title: t('toast:internalApprove', {
            context: `${contentContext}success`
          })
        });
        goRedirect();
      })
      .catch(error => {
        toast.error(
          {
            title: t('toast:internalApprove', {
              context: `${contentContext}failed`
            }),
            content: error?.message
          },
          {
            duration: Infinity
          }
        );
      })
      .finally(() => {
        modalRef.current?.close();
      });
  }, [dispatch, adviseAmendmentPayload, t, contentContext, goRedirect]);

  return (
    <>
      <Button
        primary
        label={t('button:amendmentAdvise')}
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
          header: t('title:internalApprove', { context: adviseFlowKey }),
          body: (
            <Paragraph fill>
              {t('text:internalApproval', {
                context: contentContext || `${adviseFlowKey}exception`
              })}
            </Paragraph>
          ),
          action: (
            <Button
              primary
              disabled={pending}
              label={t(isApproverAction ? 'button:advise' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  );
};

export default ActionAmendmentAdvise;

import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useFormDraftActions, useFormPayload } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useLatestFormActions } from '../../hooks';
import { approveOrRejectConfirmation } from '../../redux';

const flowI18nKey = 'LOC_REJECT_CONFIRMATION';

const ActionRequestReject = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useLatestFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { confirmPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(approveOrRejectConfirmation(confirmPayload(true)))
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
  }, [confirmPayload, contentContext, dispatch, goRedirect, t]);

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button label={t('button:requestReject')} />,
        header: t('title:internalApprove', { context: contentContext }),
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
            label={t(isApproverAction ? 'button:reject' : 'button:send')}
            onClick={() => {
              submit();
            }}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionRequestReject;

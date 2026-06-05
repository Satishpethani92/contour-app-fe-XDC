import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useFormDraftActions, useFormPayload } from '../../../../hooks';
import { useAppI18nContext } from '../../../../../../i18n';
import { approveOrRejectConfirmation } from '../../redux';
import { useLatestFormActions } from '../../hooks';

const flowI18nKey = 'LOC_APPROVE_CONFIRMATION';

const ActionRequestApprove = () => {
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
    dispatch(approveOrRejectConfirmation(confirmPayload(false)))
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
  }, [dispatch, confirmPayload, t, contentContext, goRedirect]);

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button primary label={t('button:requestApprove')} />,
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
            label={t(isApproverAction ? 'button:approve' : 'button:send')}
            onClick={submit}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionRequestApprove;

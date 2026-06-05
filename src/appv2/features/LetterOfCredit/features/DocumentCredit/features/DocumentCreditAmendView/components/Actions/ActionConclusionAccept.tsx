import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useFormDraftActions, useFormPayload } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { concludeAcceptAmendment } from '../../redux';

const flowI18nKey = 'BENEFICIARY_ACCEPT_LOC_AMENDMENT';

const ActionConclusionAccept = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useAmendViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { commentPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(concludeAcceptAmendment(commentPayload()))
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
  }, [commentPayload, contentContext, dispatch, goRedirect, t]);

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: (
          <Button
            primary
            label={t('button:internalApprove', { context: flowI18nKey })}
          />
        ),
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
            label={t('button:send', { context: contentContext })}
            onClick={submit}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionConclusionAccept;

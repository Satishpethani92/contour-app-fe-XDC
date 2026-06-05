import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import {
  useFormFlow,
  useFormDraftActions,
  useFormPayload
} from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { rejectAmendment } from '../../redux';
import { useAmendViewFormActions } from '../../hooks';

const ActionAmendmentReject = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useAmendViewFormActions();
  const { flowI18nKey, flowReceiver } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { rejectPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(rejectAmendment(rejectPayload()))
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
  }, [contentContext, dispatch, goRedirect, rejectPayload, t]);

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button label={t('button:amendmentReject')} />,
        header: t('title:internalApprove', { context: flowI18nKey }),
        body: (
          <Paragraph fill>
            <Trans
              t={t}
              i18nKey="text:internalApproval"
              context={contentContext || `${flowI18nKey}exception`}
              values={{ name: flowReceiver?.name }}
              components={{
                bold: <strong />
              }}
            />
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

export default ActionAmendmentReject;

import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useAppI18nContext } from '../../../../../../i18n';
import { useFormDraftActions, useFormPayload } from '../../../../hooks';
import { cancelDC } from '../../redux';
import { useViewFormActions } from '../../hooks';

const ActionApplicationDiscard = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { cancelPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? 'DISCARD_APPLICATION' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(cancelDC(cancelPayload()))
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
  }, [cancelPayload, contentContext, dispatch, goRedirect, t]);

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button label={t('button:applicationDiscard')} />,
        header: t('title:internalApprove', { context: contentContext }),
        body: (
          <Paragraph fill>
            {t('text:internalApproval', {
              context: contentContext || `DISCARD_APPLICATIONexception`
            })}
          </Paragraph>
        ),
        action: (
          <Button
            primary
            disabled={pending}
            label={t(isApproverAction ? 'button:discard' : 'button:send')}
            onClick={() => {
              submit();
            }}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionApplicationDiscard;

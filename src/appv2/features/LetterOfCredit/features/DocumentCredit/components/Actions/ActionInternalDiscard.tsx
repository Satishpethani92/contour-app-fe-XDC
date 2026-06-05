import React from 'react';
import { useCallback, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import {
  useFormFlow,
  useFormAction,
  useFormDraftActions,
  useFormStatus
} from '../../hooks';
import { useAppI18nContext } from '../../i18n';

const ActionInternalDiscard = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect, goList } = useFormAction();
  const { deleteDraft, pending } = useFormDraftActions();
  const { flowI18nKey, flowEditable } = useFormFlow();
  const { isCreateDC } = useFormStatus();

  const submit = useCallback(() => {
    deleteDraft?.()
      .then(() => {
        toast.success({
          title: t('toast:internalDiscard', {
            context: `${flowI18nKey}success`
          })
        });
        isCreateDC ? goList() : goRedirect();
      })
      .catch(error => {
        toast.error(
          {
            title: t('toast:internalDiscard', {
              context: `${flowI18nKey}failed`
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
  }, [deleteDraft, flowI18nKey, goList, goRedirect, isCreateDC, t]);

  return deleteDraft ? (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: (
          <Button
            primary={!flowEditable}
            label={t('button:internalDiscard', { context: flowI18nKey })}
          />
        ),
        header: t('title:internalDiscard', { context: flowI18nKey }),
        body: (
          <Paragraph fill>
            {t('text:internalDiscard', { context: flowI18nKey })}
          </Paragraph>
        ),
        action: (
          <Button
            primary
            disabled={pending}
            label={t('button:discard', { context: flowI18nKey })}
            onClick={() => {
              submit();
            }}
          />
        )
      }}
    </OneModal>
  ) : null;
};

export default ActionInternalDiscard;

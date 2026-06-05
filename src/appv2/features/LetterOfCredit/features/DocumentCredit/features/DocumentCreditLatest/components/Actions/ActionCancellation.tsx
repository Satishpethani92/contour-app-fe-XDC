import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useLocActionable } from 'src/appv2/features/LetterOfCredit/hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useFormDraftActions, useFormPayload } from '../../../../hooks';
import { cancelLetterOfCredit } from '../../redux';
import { useLatestFormActions } from '../../hooks';

const flowI18nKey = 'LOC_CANCEL';

const ActionCancellation = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { cancellable } = useLocActionable();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useLatestFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { commentPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [isApproverAction]
  );

  const submit = useCallback(
    (id: string) => {
      dispatch(cancelLetterOfCredit({ ...commentPayload(), id }))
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
    },
    [commentPayload, contentContext, dispatch, goRedirect, t]
  );

  return !!cancellable ? (
    <OneModal
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button primary label={t('button:applicationCancel')} />,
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
            onClick={() => {
              submit(cancellable);
            }}
          />
        )
      }}
    </OneModal>
  ) : null;
};

export default ActionCancellation;

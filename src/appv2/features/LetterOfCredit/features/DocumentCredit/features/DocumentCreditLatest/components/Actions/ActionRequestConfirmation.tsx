import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { useLocActionable } from 'src/appv2/features/LetterOfCredit/hooks';
import { useAppI18nContext } from '../../../../i18n';
import {
  useFormDraftActions,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { requestConfirmation } from '../../redux';
import { useLatestFormActions } from '../../hooks';

const ActionRequestConfirmation = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { requestable, presentDrafting } = useLocActionable();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useLatestFormActions();
  const {
    formParty: { confirmingBank }
  } = useFormParty();
  const { isApproverAction } = useFormDraftActions();
  const { commentPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? 'LOC_REQUEST_CONFIRMATION' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(requestConfirmation(commentPayload()))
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

  return requestable ? (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: (
          <Button
            label={t('button:requestConfirmation')}
            disabled={presentDrafting}
          />
        ),
        header: t('title:requestConfirmation'),
        body: (
          <Paragraph fill>
            <Trans
              t={t}
              i18nKey="text:internalApproval"
              context={contentContext}
              values={{ name: confirmingBank?.name }}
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
            label={t('button:send', { context: contentContext })}
            onClick={() => {
              submit();
            }}
          />
        )
      }}
    </OneModal>
  ) : null;
};

export default ActionRequestConfirmation;

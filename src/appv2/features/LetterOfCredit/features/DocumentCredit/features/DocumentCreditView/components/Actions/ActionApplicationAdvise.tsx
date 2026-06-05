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
import { adviseOrRejectDC } from '../../redux';
import { useViewFormActions } from '../../hooks';

type ActionApplicationIssueProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionApplicationAdvise = ({ onSubmit }: ActionApplicationIssueProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect } = useViewFormActions();
  const { flowI18nKey } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { advisePayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(adviseOrRejectDC(advisePayload()))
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
  }, [dispatch, advisePayload, t, contentContext, goRedirect]);

  return (
    <>
      <Button
        primary
        label={t('button:internalApprove', { context: contentContext })}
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
              label={t(isApproverAction ? 'button:advise' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  );
};

export default ActionApplicationAdvise;

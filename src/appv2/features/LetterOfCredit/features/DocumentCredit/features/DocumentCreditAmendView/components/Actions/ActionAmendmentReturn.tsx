import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { FlowAmendment, UserParty } from 'src/types';
import {
  useFormFlow,
  useFormDraftActions,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { returnAmendment } from '../../redux';

type ActionAmendmentReturnProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionAmendmentReturn = ({ onSubmit }: ActionAmendmentReturnProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { editMode, goRedirect } = useAmendViewFormActions();
  const { flow, flowI18nKey, flowReceiver } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { returnPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      returnAmendment({ ...returnPayload(), initiator: UserParty.issuingBank })
    )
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
  }, [contentContext, dispatch, goRedirect, returnPayload, t]);

  return flow === FlowAmendment.ISSUER_ENDORSEMENT_RETURN ? (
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
              <Trans
                t={t}
                i18nKey="text:internalApproval"
                context={contentContext}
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
              label={t(isApproverAction ? 'button:return' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  ) : (
    <Button
      label={t('button:applicationReturn')}
      onClick={() => {
        editMode(FlowAmendment.ISSUER_ENDORSEMENT_RETURN);
      }}
    />
  );
};

export default ActionAmendmentReturn;

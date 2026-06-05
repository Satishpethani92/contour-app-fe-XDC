import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { BeneficiaryLCResponse, FlowApplicationDraft } from 'src/types';
import {
  useFormFlow,
  useFormComments,
  useFormValue,
  useFormDraftActions
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { ReasonReturn } from '../../../../form';
import { updateDC } from '../../redux';
import { useViewFormActions } from '../../hooks';

type ActionApplicationDraftReturnProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionApplicationDraftReturn = ({
  onSubmit
}: ActionApplicationDraftReturnProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { editMode, goRedirect } = useViewFormActions();
  const { formValue } = useFormValue();
  const [formComment] = useFormComments();
  const { flow, flowReceiver } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();

  const contentContext = useMemo(
    () => (isApproverAction ? 'UPDATE_APPLICATION_REJECT_BY_BENEFICIARY' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      updateDC({
        formdata: formValue,
        draftComment: formComment?.comment,
        beneficiaryResponse: BeneficiaryLCResponse.REJECT,
        comment: formValue[ReasonReturn.returnReason]
      })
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
  }, [
    contentContext,
    dispatch,
    formComment?.comment,
    formValue,
    goRedirect,
    t
  ]);

  return flow ===
    FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY ? (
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
      label={t('button:applicationDraftReturn')}
      onClick={() => {
        editMode(FlowApplicationDraft.UPDATE_APPLICATION_REJECT_BY_BENEFICIARY);
      }}
    />
  );
};

export default ActionApplicationDraftReturn;

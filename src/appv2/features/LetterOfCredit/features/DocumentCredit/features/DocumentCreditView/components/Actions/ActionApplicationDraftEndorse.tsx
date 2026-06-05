import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { BeneficiaryLCResponse } from 'src/types';
import {
  useFormComments,
  useFormParty,
  useFormValue,
  useFormDraftActions
} from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { updateDC } from '../../redux';
import { useViewFormActions } from '../../hooks';

const ActionApplicationDraftEndorse = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useViewFormActions();
  const { formValue } = useFormValue();
  const [formComment] = useFormComments();
  const {
    formParty: { applicant }
  } = useFormParty();
  const { isApproverAction } = useFormDraftActions();

  const contentContext = useMemo(
    () => (isApproverAction ? 'UPDATE_APPLICATION_ENDORSE_BY_BENEFICIARY' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      updateDC({
        formdata: formValue,
        draftComment: formComment?.comment,
        beneficiaryResponse: BeneficiaryLCResponse.ENDORSE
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

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button primary label={t('button:applicationDraftEndorse')} />,
        header: t('title:applicationDraftEndorse'),
        body: (
          <Paragraph fill>
            <Trans
              t={t}
              i18nKey="text:internalApproval"
              context={contentContext}
              values={{ name: applicant?.name }}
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
            label={t(isApproverAction ? 'button:endorse' : 'button:send')}
            onClick={() => {
              submit();
            }}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionApplicationDraftEndorse;

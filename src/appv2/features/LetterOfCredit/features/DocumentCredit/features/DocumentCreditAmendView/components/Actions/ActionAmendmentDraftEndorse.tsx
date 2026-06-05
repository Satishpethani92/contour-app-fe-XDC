import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import {
  useFormParty,
  useFormDraftActions,
  useFormPayload
} from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { endorseAmendment } from '../../redux';

const ActionAmendmentDraftEndorse = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useAmendViewFormActions();
  const {
    formParty: { applicant }
  } = useFormParty();
  const { isApproverAction } = useFormDraftActions();
  const { commentPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? 'BENEFICIARY_NEGOTIATION_ACCEPT' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(endorseAmendment(commentPayload()))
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

export default ActionAmendmentDraftEndorse;

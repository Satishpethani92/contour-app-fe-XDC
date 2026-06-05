import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { FlowAmendment, UserParty } from 'src/types';
import { useAppI18nContext } from '../../../../../../i18n';
import {
  useFormDraftActions,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { useAmendViewFormActions } from '../../hooks';
import { returnAmendment } from '../../redux';

const ActionAmendmentDraftDiscard = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const { responderFormParty } = useFormParty();
  const { goRedirect } = useAmendViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { commentPayload } = useFormPayload();

  const flowProperties = useMemo<{
    initiator: typeof UserParty.applicant | typeof UserParty.beneficiary;
    flowKey: keyof typeof FlowAmendment;
  }>(() => {
    if (responderFormParty === UserParty.applicant) {
      return {
        initiator: UserParty.applicant,
        flowKey: 'APPLICANT_REJECT_AMENDMENT_DISCARD'
      };
    } else {
      return {
        initiator: UserParty.beneficiary,
        flowKey: 'BENEFICIARY_NEGOTIATION_DISCARD'
      };
    }
  }, [responderFormParty]);

  const contentContext = useMemo(
    () => (isApproverAction ? flowProperties.flowKey : ''),
    [flowProperties.flowKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      returnAmendment({
        ...commentPayload(),
        initiator: flowProperties.initiator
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
    commentPayload,
    contentContext,
    dispatch,
    flowProperties.initiator,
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
        trigger: <Button label={t('button:applicationDiscard')} />,
        header: t('title:internalApprove', { context: flowProperties.flowKey }),
        body: (
          <Paragraph fill>
            {t('text:internalApproval', {
              context: contentContext || `${flowProperties.flowKey}exception`
            })}
          </Paragraph>
        ),
        action: (
          <Button
            primary
            disabled={pending}
            label={t(isApproverAction ? 'button:discard' : 'button:send')}
            onClick={submit}
          />
        )
      }}
    </OneModal>
  );
};

export default ActionAmendmentDraftDiscard;

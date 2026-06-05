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
  useFormPayload,
  useFormParty
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { returnAmendment } from '../../redux';

type ActionAmendmentDraftReturnProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionAmendmentDraftReturn = ({
  onSubmit
}: ActionAmendmentDraftReturnProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { editMode, goRedirect } = useAmendViewFormActions();
  const { flow, flowReceiver } = useFormFlow();
  const { responderFormParty } = useFormParty();
  const { isApproverAction } = useFormDraftActions();
  const { cancelPayload } = useFormPayload();

  const flowProperties = useMemo<{
    initiator: typeof UserParty.applicant | typeof UserParty.beneficiary;
    flowKey: keyof typeof FlowAmendment;
  }>(() => {
    if (responderFormParty === UserParty.applicant) {
      return {
        initiator: UserParty.applicant,
        flowKey: 'APPLICANT_REJECT_AMENDMENT_REJECT'
      };
    } else {
      return {
        initiator: UserParty.beneficiary,
        flowKey: 'BENEFICIARY_NEGOTIATION_REJECT'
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
        ...cancelPayload(),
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
    cancelPayload,
    contentContext,
    dispatch,
    flowProperties.initiator,
    goRedirect,
    t
  ]);

  return flow === FlowAmendment[flowProperties.flowKey] ? (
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
        editMode(FlowAmendment[flowProperties.flowKey]);
      }}
    />
  );
};

export default ActionAmendmentDraftReturn;

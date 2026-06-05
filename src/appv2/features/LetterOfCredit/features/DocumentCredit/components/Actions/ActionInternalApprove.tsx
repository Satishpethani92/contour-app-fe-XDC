import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppI18nContext } from '../../i18n';
import {
  useFormFlow,
  useFormAction,
  useFormDraftActions,
  useFormPayload,
  useFormExternalParty
} from '../../hooks';
import { UserParty } from 'src/types';

const ActionInternalApprove = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect } = useFormAction();
  const { flowI18nKey, flowReceiver, flow } = useFormFlow();
  const { approveDraft, isApproverAction, pending } = useFormDraftActions();
  const { commentPayload } = useFormPayload();
  const { isPartyExternal, ValidExternalPartyTransactionSendToBeneActions } =
    useFormExternalParty();
  const beneNotPresentModalRef = useRef<OneModalElement>();
  const isBeneficiaryExternalParty =
    isPartyExternal(UserParty.beneficiary) &&
    flow &&
    ValidExternalPartyTransactionSendToBeneActions.includes(flow);

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    approveDraft?.(commentPayload().draftComment)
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
  }, [approveDraft, commentPayload, contentContext, goRedirect, t]);

  return (
    <>
      {approveDraft ? (
        <>
          <Button
            primary
            label={t('button:internalApprove', { context: contentContext })}
            onClick={() => {
              if (isBeneficiaryExternalParty) {
                beneNotPresentModalRef.current?.open();
              } else {
                modalRef.current?.open();
              }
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
                    context={contentContext || `${flowI18nKey}exception`}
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
                  label={t('button:send', { context: contentContext })}
                  onClick={() => {
                    submit();
                  }}
                />
              )
            }}
          </OneModal>
          <OneModal
            ref={beneNotPresentModalRef}
            containerProps={{ width: '560px' }}
            cancel={false}
          >
            {{
              header: t('title:externalBeneficiary', {
                productName: process.env.PRODUCT_NAME
              }),
              body: (
                <Paragraph fill>
                  {t('text:externalParty', { context: 'Beneficiary' })}
                </Paragraph>
              ),
              action: (
                <Button
                  label={t('button:backToPage')}
                  onClick={() => {
                    beneNotPresentModalRef.current?.close();
                  }}
                />
              )
            }}
          </OneModal>
        </>
      ) : null}
    </>
  );
};

export default ActionInternalApprove;

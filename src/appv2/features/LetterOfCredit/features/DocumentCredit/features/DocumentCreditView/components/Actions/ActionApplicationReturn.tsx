import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { FlowApplicationDraft } from 'src/types';
import {
  useFormFlow,
  useFormDraftActions,
  useFormPayload,
  useFormParty
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { issueOrRejectDC } from '../../redux';
import { useViewFormActions } from '../../hooks';
import { useSelector } from 'react-redux';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';

type ActionApplicationReturnProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionApplicationReturn = ({
  onSubmit
}: ActionApplicationReturnProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { editMode, goRedirect } = useViewFormActions();
  const { flow, flowI18nKey, flowReceiver } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { returnPayload } = useFormPayload();
  const { getLowerPartiesMap, formParty } = useFormParty();
  const documentContractVersion = useSelector(versionSelector);

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(issueOrRejectDC(returnPayload()))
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

  return flow === FlowApplicationDraft.BANK_REJECT_ISSUING_BANK ||
    flow === FlowApplicationDraft.BANK_REJECT_ISSUING_BANK_EDIT ? (
    <>
      <Button
        primary
        label={t('button:internalApprove', { context: contentContext })}
        onClick={() => {
          if (getLowerPartiesMap(documentContractVersion).length > 0) {
            const parties = partiesToUIStrings(
              t,
              getLowerPartiesMap(documentContractVersion),
              formParty
            ).filter((e): e is string => !!e);
            dispatch(
              setModalProps({
                parties
              })
            );
            return;
          }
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
        editMode(FlowApplicationDraft.BANK_REJECT_ISSUING_BANK);
      }}
    />
  );
};

export default ActionApplicationReturn;

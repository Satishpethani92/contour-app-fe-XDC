import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { FlowApplicationDraft } from 'src/types';
import {
  useFormDraftActions,
  useFormFlow,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { updateDC } from '../../redux';
import { useViewFormActions } from '../../hooks';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import { setModalProps } from 'src/appv2/features/LetterOfCredit/redux';

type ActionReSubmitToIssuingBankProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionReSubmitToIssuingBank = ({
  onSubmit
}: ActionReSubmitToIssuingBankProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect, editMode } = useViewFormActions();
  const { formParty, getLowerPartiesMap } = useFormParty();
  const { issuingBank } = formParty;
  const { flow } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { updatePayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? 'UPDATE_APPLICATION_TO_ISSUING_BANK' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(updateDC(updatePayload(true)))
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
  }, [contentContext, dispatch, goRedirect, updatePayload, t]);

  return (
    <>
      <Button
        primary
        label={t('button:submitToIssuingBank')}
        onClick={() => {
          if (getLowerPartiesMap().length > 0) {
            const parties = partiesToUIStrings(
              t,
              getLowerPartiesMap(),
              formParty
            ).filter((e): e is string => !!e);
            dispatch(
              setModalProps({
                parties
              })
            );
            return;
          }
          if (
            flow !==
            FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK_EDIT
          ) {
            editMode(FlowApplicationDraft.UPDATE_APPLICATION_TO_ISSUING_BANK);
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
          header: t('title:submitToIssuingBank'),
          body: (
            <Paragraph fill>
              <Trans
                t={t}
                i18nKey="text:internalApproval"
                context={contentContext}
                values={{ name: issuingBank?.name }}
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
              label={t('button:send')}
              onClick={() => {
                submit();
              }}
            />
          )
        }}
      </OneModal>
    </>
  );
};

export default ActionReSubmitToIssuingBank;

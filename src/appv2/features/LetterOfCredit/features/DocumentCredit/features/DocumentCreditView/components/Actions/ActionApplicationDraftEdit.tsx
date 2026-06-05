import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { BeneficiaryLCResponse, FlowApplicationDraft } from 'src/types';
import { useAppDispatch } from 'src/store';
import {
  useFormParty,
  useFormFlow,
  useFormValue,
  useFormDraftActions,
  useFormComments
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { updateDC } from '../../redux';
import { useViewFormActions } from '../../hooks';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';

type ActionApplicationDraftEditProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionApplicationDraftEdit = ({
  onSubmit
}: ActionApplicationDraftEditProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { responderFormParty, formParty, getLowerPartiesMap } = useFormParty();
  const { flow, flowReceiver } = useFormFlow();
  const { formValue } = useFormValue();
  const [formComment] = useFormComments();
  const { editMode, goRedirect } = useViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const documentContractVersion = useSelector(versionSelector);

  const contentContext = useMemo(
    () => (isApproverAction ? 'UPDATE_APPLICATION_EDIT_BY_BENEFICIARY' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      updateDC({
        formdata: formValue,
        draftComment: formComment?.comment,
        beneficiaryResponse: BeneficiaryLCResponse.EDIT,
        requester: responderFormParty?.toUpperCase()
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
    responderFormParty,
    t
  ]);

  return flow ===
    FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY ? (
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
              label={t(isApproverAction ? 'button:save' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  ) : (
    <Button
      primary
      label={t('button:applicationDraftEdit')}
      onClick={() => {
        editMode(FlowApplicationDraft.UPDATE_APPLICATION_EDIT_BY_BENEFICIARY);
      }}
    />
  );
};

export default ActionApplicationDraftEdit;

import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import { setModalProps } from 'src/appv2/features/LetterOfCredit/redux';
import { useAppDispatch } from 'src/store';
import { FlowApplicationDraft, UserParty } from 'src/types';
import {
  useFormDraftActions,
  useFormExternalParty,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useCreateFormActions } from '../../hooks';
import { createDC } from '../../redux';

type ActionSendToBeneficiaryProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

type ModalPropsKeys = 'sendToBeneficiary' | 'beneficiaryExternalParty';

type ModalProps = {
  [k in ModalPropsKeys]: any;
};

const ActionSendToBeneficiary = ({
  onSubmit
}: ActionSendToBeneficiaryProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const { editMode, revertMode, goRedirect } = useCreateFormActions();
  const modalRef = useRef<OneModalElement>();

  const [modal, setModal] = useState<ModalPropsKeys>('sendToBeneficiary');

  const { formParty, getLowerPartiesMap } = useFormParty();
  const { beneficiary } = formParty;
  const { isPartyExternal } = useFormExternalParty();
  const { isApproverAction } = useFormDraftActions();
  const { createPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? 'SEND_APPLICATION_TO_BENEFICIARY' : ''),
    [isApproverAction]
  );
  const isBeneficiaryExternalParty = isPartyExternal(UserParty.beneficiary);

  const submit = useCallback(() => {
    dispatch(createDC(createPayload(false)))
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
  }, [contentContext, createPayload, dispatch, goRedirect, t]);

  const modalProps: ModalProps = {
    sendToBeneficiary: {
      cancel: { disabled: pending, label: t('common.button.cancel') },
      render: {
        header: t('title:sendToBeneficiary'),
        body: (
          <Paragraph fill>
            <Trans
              t={t}
              i18nKey="text:internalApproval"
              context={contentContext}
              values={{ name: beneficiary?.name }}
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
      }
    },
    beneficiaryExternalParty: {
      cancel: false,
      render: {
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
              modalRef.current?.close();
            }}
          />
        )
      }
    }
  };

  const { render: selectedModalRender, ...selectedModalProps } =
    modalProps[modal];

  return (
    <>
      <Button
        primary
        label={t('button:sendToBeneficiary')}
        onClick={() => {
          if (isBeneficiaryExternalParty) {
            setModal('beneficiaryExternalParty');
            modalRef.current?.open();
            return;
          }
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
          editMode(FlowApplicationDraft.SEND_APPLICATION_TO_BENEFICIARY);
          onSubmit?.({
            callback: () => {
              setModal('sendToBeneficiary');
              modalRef.current?.open();
            },
            invalid: revertMode
          });
        }}
      />
      <OneModal
        {...selectedModalProps}
        ref={modalRef}
        containerProps={{ width: '560px' }}
      >
        {selectedModalRender}
      </OneModal>
    </>
  );
};

export default ActionSendToBeneficiary;

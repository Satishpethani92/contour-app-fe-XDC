import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { useAppDispatch } from 'src/store';
import { UserParty } from 'src/types';
import {
  useFormDraftActions,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendFormActions } from '../../hooks';
import { proposeAmendment } from '../../redux';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';

type ActionSubmitToIssuingBankProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionSubmitToIssuingBank = ({
  onSubmit
}: ActionSubmitToIssuingBankProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const { goRedirect } = useAmendFormActions();
  const modalRef = useRef<OneModalElement>();
  const { formParty, getLowerPartiesMap } = useFormParty();
  const { issuingBank } = formParty;
  const { isApproverAction } = useFormDraftActions();
  const { basicPayload } = useFormPayload();
  const documentContractVersion = useSelector(versionSelector);

  const contentContext = useMemo(
    () => (isApproverAction ? 'PROPOSE_AMENDMENT_TO_ISSUING_BANK' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      proposeAmendment({ ...basicPayload(), party: UserParty.issuingBank })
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
  }, [contentContext, basicPayload, dispatch, goRedirect, t]);

  return (
    <>
      <Button
        primary
        label={t('button:submitToIssuingBank')}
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
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  );
};

export default ActionSubmitToIssuingBank;

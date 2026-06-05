import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { useAppDispatch } from 'src/store';
import { UserParty } from 'src/types';
import {
  useFormDraftActions,
  useFormExternalParty,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { editAmendment } from '../../redux';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useSelector } from 'react-redux';

type ActionSendToBeneficiaryProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionSendToBeneficiary = ({
  onSubmit
}: ActionSendToBeneficiaryProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const beneNotPresentModalRef = useRef<OneModalElement>();
  const { isPartyExternal } = useFormExternalParty();
  const { goRedirect } = useAmendViewFormActions();
  const { formParty, getLowerPartiesMap } = useFormParty();
  const { beneficiary } = formParty;
  const { isApproverAction } = useFormDraftActions();
  const { basicPayload } = useFormPayload();
  const documentContractVersion = useSelector(versionSelector);

  const contentContext = useMemo(
    () => (isApproverAction ? 'APPLICANT_UPDATE_AMENDMENT_TO_BENEFICIARY' : ''),
    [isApproverAction]
  );
  const isBeneficiaryExternalParty = isPartyExternal(UserParty.beneficiary);

  const submit = useCallback(() => {
    dispatch(
      editAmendment({ ...basicPayload(), receiver: UserParty.beneficiary })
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
  }, [dispatch, basicPayload, t, contentContext, goRedirect]);

  return (
    <>
      <Button
        primary
        label={t('button:sendToBeneficiary')}
        onClick={() => {
          if (isBeneficiaryExternalParty) {
            beneNotPresentModalRef.current?.open();
            return;
          }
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
              onClick={submit}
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
  );
};

export default ActionSendToBeneficiary;

import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useCallback, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import { useSelector } from 'react-redux';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useAppDispatch } from 'src/store';
import { FlowAmendment, UserParty } from 'src/types';
import {
  useFormDraftActions,
  useFormFlow,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useAmendViewFormActions } from '../../hooks';
import { editAmendment } from '../../redux';

type ActionAmendmentDraftEditProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionAmendmentDraftEdit = ({
  onSubmit
}: ActionAmendmentDraftEditProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { flow, flowReceiver } = useFormFlow();
  const { editMode, goRedirect } = useAmendViewFormActions();
  const { isApproverAction } = useFormDraftActions();
  const { basicPayload } = useFormPayload();
  const { formParty, getLowerPartiesMap } = useFormParty();
  const documentContractVersion = useSelector(versionSelector);

  const contentContext = useMemo(
    () => (isApproverAction ? 'BENEFICIARY_NEGOTIATION_EDIT' : ''),
    [isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      editAmendment({ ...basicPayload(), receiver: UserParty.applicant })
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
  }, [basicPayload, contentContext, dispatch, goRedirect, t]);

  return flow === FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT ? (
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
      label={t('button:applicationDraftEdit')}
      onClick={() => {
        editMode(FlowAmendment.BENEFICIARY_NEGOTIATION_EDIT);
      }}
    />
  );
};

export default ActionAmendmentDraftEdit;

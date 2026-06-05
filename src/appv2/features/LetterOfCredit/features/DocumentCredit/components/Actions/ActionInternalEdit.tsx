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
  useFormExternalParty,
  useFormParty
} from '../../hooks';
import { UseFormAction } from '../../hooks/useFormAction';
import { ArgumentsClause, UserParty } from 'src/types';
import { arrayMergeAndUniqueBy } from 'src/appv2/utils/array';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useDispatch, useSelector } from 'react-redux';

type ActionInternalEditProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

const ActionInternalEdit = ({ onSubmit }: ActionInternalEditProps) => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect, editMode } = useFormAction();
  const { isApproverAction, updateDraft, uploadDraftAttachements, pending } =
    useFormDraftActions();
  const { flowDraft, flowI18nKey, flowReceiver, flowEditable, flow } =
    useFormFlow();
  const { updateDraftPayload } = useFormPayload();

  const { formParty, getLowerPartiesMap } = useFormParty();
  const documentContractVersion = useSelector(versionSelector);
  const dispatch = useDispatch();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const { isPartyExternal, ValidExternalPartyTransactionSendToBeneActions } =
    useFormExternalParty();
  const externalBeneModalRef = useRef<OneModalElement>();
  const isBeneficiaryExternalParty =
    isPartyExternal(UserParty.beneficiary) &&
    flow &&
    ValidExternalPartyTransactionSendToBeneActions.includes(flow);

  const uploadDraftFiles = useCallback(
    async (files: any[]) => {
      const filesToUpload = files?.filter(attachment => !attachment.id) as
        | File[]
        | undefined;
      if (filesToUpload?.length) {
        const filesAfterUploading = await uploadDraftAttachements?.(
          filesToUpload
        );
        return arrayMergeAndUniqueBy(
          files,
          filesAfterUploading as any[],
          'name'
        ).filter(attachment => attachment.id);
      }
      return files;
    },
    [uploadDraftAttachements]
  );

  // TODO: Handle multiple draft payload attachments structure in hooks separately
  const submit = useCallback(async () => {
    // eslint-disable-next-line prefer-const
    let [draftPayload, draftComment] = updateDraftPayload();
    const draftFiles =
      draftPayload.clause?.attachments ?? draftPayload.attachments ?? [];
    const attachmentsAfterUploading = await uploadDraftFiles(draftFiles);
    if (draftPayload.clause?.attachments) {
      draftPayload = {
        ...draftPayload,
        clause: {
          ...draftPayload.clause,
          attachments: attachmentsAfterUploading || []
        } as ArgumentsClause
      };
    }
    if (draftPayload.attachments) {
      draftPayload = {
        ...draftPayload,
        attachments: attachmentsAfterUploading
      };
    }
    updateDraft?.(draftPayload, draftComment)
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
    updateDraftPayload,
    uploadDraftFiles,
    updateDraft,
    t,
    contentContext,
    goRedirect
  ]);

  if (!updateDraft || !flowEditable) {
    return null;
  }

  return flowDraft?.EDIT ? (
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
              if (isBeneficiaryExternalParty) {
                externalBeneModalRef.current?.open();
              } else {
                modalRef.current?.open();
              }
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
                i18nKey={
                  isApproverAction
                    ? 'text:internalApproval'
                    : 'text:internalEdit'
                }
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
              onClick={submit}
            />
          )
        }}
      </OneModal>
      <OneModal
        ref={externalBeneModalRef}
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
                externalBeneModalRef.current?.close();
              }}
            />
          )
        }}
      </OneModal>
    </>
  ) : (
    <Button
      primary
      label={t('button:internalEdit', { context: flowI18nKey })}
      onClick={() => {
        editMode();
      }}
    />
  );
};

export default ActionInternalEdit;

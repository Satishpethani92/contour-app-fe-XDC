import React from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { useCallback, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { partiesToUIStrings } from 'src/appv2/components/Form/utils/transform';
import {
  setModalProps,
  versionSelector
} from 'src/appv2/features/LetterOfCredit/redux';
import { useAppDispatch } from 'src/store';
import { DcFlowType, FlowApplicationDraft } from 'src/types';
import {
  useFormDraftActions,
  useFormFlow,
  useFormParty,
  useFormPayload
} from '../../../../hooks';
import { UseFormAction } from '../../../../hooks/useFormAction';
import { useAppI18nContext } from '../../../../i18n';
import { useViewFormActions } from '../../hooks';
import { issueOrRejectDC } from '../../redux';

type ActionApplicationIssueProps = {
  onSubmit?: UseFormAction['formSubmit'];
};

/*
Note for DC Apply and E2E flow type: 
We are introducing a new Synthetic flow for issuing bank to mark as issued and edit!
We will toggle the Button and API for E2E and Apply flow type.
*/

const ActionApplicationIssue = ({ onSubmit }: ActionApplicationIssueProps) => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { editMode, goRedirect } = useViewFormActions();
  const { flow, flowI18nKey, flowType } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { issuePayload, markAsIssuePayload } = useFormPayload();

  const { getLowerPartiesMap, formParty } = useFormParty();
  const documentContractVersion = useSelector(versionSelector);

  const isFlowTypeApply = useMemo(
    () => flowType === DcFlowType.APPLY,
    [flowType]
  );

  const issueButtonProps = useMemo(() => {
    const label = isFlowTypeApply
      ? t('button:addBankDetailsAndMarkAsIssued')
      : t('button:applicationIssue');
    const onClickFlowAction = isFlowTypeApply
      ? FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED
      : FlowApplicationDraft.ISSUING_BANK_ISSUE;
    return {
      label: label,
      onClick: () => editMode(onClickFlowAction)
    };
  }, [editMode, isFlowTypeApply, t]);

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(
      issueOrRejectDC(isFlowTypeApply ? markAsIssuePayload() : issuePayload())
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
    goRedirect,
    isFlowTypeApply,
    issuePayload,
    markAsIssuePayload,
    t
  ]);

  return flow === FlowApplicationDraft.ISSUING_BANK_ISSUE ||
    flow === FlowApplicationDraft.ISSUING_BANK_MARK_AS_ISSUED ||
    flow === FlowApplicationDraft.ISSUING_BANK_ISSUE_EDIT ? (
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
              {t('text:internalApproval', {
                context: contentContext || `${flowI18nKey}exception`
              })}
            </Paragraph>
          ),
          action: (
            <Button
              primary
              disabled={pending}
              label={t(isApproverAction ? 'button:issue' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  ) : (
    <Button primary {...issueButtonProps} />
  );
};

export default ActionApplicationIssue;

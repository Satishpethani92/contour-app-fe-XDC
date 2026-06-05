import React from 'react';
import { useCallback, useMemo, useRef } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { ChevronDown } from '@contour/ui-templates/icons';
import {
  Menu,
  Button,
  Paragraph,
  toast
} from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import { FlowAmendment } from 'src/types';
import {
  useFormFlow,
  useFormDraftActions,
  useFormPayload
} from '../../../../hooks';
import { useAppI18nContext } from '../../../../../../i18n';
import { approveAmendment } from '../../redux';
import { useAmendViewFormActions } from '../../hooks';

const ActionAmendmentAdviseConfirmation = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const modalRef = useRef<OneModalElement>();
  const { goRedirect, editMode, revertMode } = useAmendViewFormActions();
  const { flowI18nKey } = useFormFlow();
  const { isApproverAction } = useFormDraftActions();
  const { adviseAmendmentPayload } = useFormPayload();

  const contentContext = useMemo(
    () => (isApproverAction ? flowI18nKey : ''),
    [flowI18nKey, isApproverAction]
  );

  const submit = useCallback(() => {
    dispatch(approveAmendment(adviseAmendmentPayload()))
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
  }, [dispatch, adviseAmendmentPayload, t, contentContext, goRedirect]);

  const handleClick = useCallback(
    (confirmation: boolean) => {
      editMode(
        confirmation
          ? FlowAmendment.BANK_ADVISE_WITH_CONFIRMATION_CONFIRMING_BANK
          : FlowAmendment.BANK_ADVISE_WITHOUT_CONFIRMATION_CONFIRMING_BANK
      );
      modalRef.current?.open();
    },
    [editMode]
  );

  return (
    <>
      <Menu
        primary
        icon={<ChevronDown color="white" />}
        label={t('button:amendmentAdvise')}
        dropProps={{
          align: { top: 'bottom', right: 'right' }
        }}
        items={[
          {
            label: t('button:adviseConfirm'),
            onClick: () => {
              handleClick(true);
            }
          },
          {
            label: t('button:adviseNoConfirm'),
            onClick: () => {
              handleClick(false);
            }
          }
        ]}
      />
      <OneModal
        ref={modalRef}
        containerProps={{ width: '560px' }}
        cancel={{ disabled: pending, label: t('common.button.cancel') }}
        onClose={revertMode}
      >
        {{
          header: t('title:internalApprove', { context: flowI18nKey }),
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
              label={t(isApproverAction ? 'button:advise' : 'button:send')}
              onClick={submit}
            />
          )
        }}
      </OneModal>
    </>
  );
};

export default ActionAmendmentAdviseConfirmation;

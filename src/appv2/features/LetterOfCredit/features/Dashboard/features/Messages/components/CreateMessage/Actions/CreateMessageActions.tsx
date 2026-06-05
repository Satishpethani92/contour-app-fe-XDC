import React from 'react';
import { Box } from '@contour/ui-templates/components';
import { Send, Delete } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../../../i18n';
import useSendMessageLabel from '../../../hooks/useSendMessageLabel';
import ActionsModal from '../../ActionsModal';
import AttachmentActionModal from './AttachmentActionModal';

type CreateMessageButtonsProps = {
  triggerSubmitModal: (action: () => void) => void;
  onSubmit: () => void;
  onAttach: (files: File[]) => void;
  onDiscard: () => void;
  canAttach: boolean;
  loading: boolean;
  formValue?: any;
};

const CreateMessageActions = ({
  triggerSubmitModal,
  onSubmit,
  onAttach,
  onDiscard,
  canAttach,
  loading,
  formValue
}: CreateMessageButtonsProps) => {
  const t = useAppI18nContext();
  const [sendLabel] = useSendMessageLabel(formValue);
  return (
    <Box
      direction="row"
      justify="end"
      gap="small"
      pad="small"
      border="bottom"
      align="center"
    >
      <ActionsModal
        title={t('discardModal', { context: 'title' })}
        subtitle={t('discardModal', { context: 'subtitle' })}
        triggerProps={{
          label: t('createMessageActionsBtn', { context: 'discard' }),
          icon: <Delete />,
          disabled: loading
        }}
        actionProps={{
          color: 'red',
          label: t('createMessageActionsBtn', { context: 'discard' }),
          onClick: onDiscard
        }}
      />
      <AttachmentActionModal
        canAttach={canAttach}
        onAttach={onAttach}
        disabled={loading}
      />
      <ActionsModal
        title={t('sendModal', { context: 'title' })}
        subtitle={t('sendModal', { context: 'subtitle' })}
        triggerProps={{
          primary: true,
          label: sendLabel,
          icon: <Send />,
          onClick: triggerSubmitModal
        }}
        actionProps={{
          color: 'brand',
          label: sendLabel,
          onClick: onSubmit
        }}
        loading={loading}
      />
    </Box>
  );
};

export default CreateMessageActions;

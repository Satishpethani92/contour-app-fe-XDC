import React, { useRef } from 'react';
import { OneModal } from '@contour/ui-templates';
import { Button, ModalElement, Text } from '@contour/ui-templates/components';
import { useAppI18nContext } from 'src/appv2/i18n';

type FormCommentDeleteProps = {
  onDelete: () => void;
  title: string;
  description?: string;
};

const FormCommentDelete = ({
  title,
  description,
  onDelete
}: FormCommentDeleteProps) => {
  const t = useAppI18nContext();
  const modalRef = useRef<ModalElement>();

  return (
    <OneModal
      containerProps={{ width: '560px' }}
      ref={modalRef}
      cancel={{ label: t('common.button.cancel') }}
    >
      {{
        trigger: (
          <Button>
            <Text weight="bold">{t('Delete')}</Text>
          </Button>
        ),
        header: title,
        body: description,
        action: (
          <Button
            primary
            label={t('common.button.delete')}
            onClick={() => {
              onDelete();
              modalRef.current?.close?.();
            }}
          />
        )
      }}
    </OneModal>
  );
};

FormCommentDelete.defaultProps = {
  description: ''
};

export default FormCommentDelete;

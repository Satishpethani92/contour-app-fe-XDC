import React from 'react';
import { OneModal } from '@contour/ui-templates';
import {
  Button,
  ModalElement,
  Paragraph,
  toast
} from '@contour/ui-templates/components';
import { Delete } from '@contour/ui-templates/icons';
import { useRef } from 'react';
import { useAppDispatch } from 'src/store';
import { DocumentCreditTemplate } from '../../../../redux';
import { useAppI18nContext } from './i18n';
import { removeTemplate } from './redux';

type TDeleteTemplateModal = {
  template: DocumentCreditTemplate;
};

const DeleteTemplateModal = ({ template }: TDeleteTemplateModal) => {
  const modalRef = useRef<ModalElement>();
  const [dispatch, pending] = useAppDispatch();
  const t = useAppI18nContext();

  const handleDeleteTemplate = () => {
    dispatch(removeTemplate(template.id))
      .then(() => {
        toast.success({
          title: t('template', { context: 'deleteSuccessfully' })
        });
      })
      .catch(() => {
        toast.error({
          title: t('template', { context: 'deleteFailed' })
        });
      })
      .finally(() => {
        modalRef.current?.close?.();
      });
  };

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        trigger: <Button plain icon={<Delete color="dark-4" />} />,
        header: t('template', {
          context: 'deleteHeader',
          templateName: template.title
        }),

        body: (
          <Paragraph>
            {t('template', { context: 'deleteContentBox' })}
          </Paragraph>
        ),
        action: (
          <Button
            color="persianRed"
            style={{ color: 'white' }}
            label={t('template', {
              context: 'deleteBtn'
            })}
            onClick={handleDeleteTemplate}
            disabled={!!pending}
          />
        )
      }}
    </OneModal>
  );
};

export default DeleteTemplateModal;

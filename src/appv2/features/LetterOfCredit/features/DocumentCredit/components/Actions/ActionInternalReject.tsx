import React from 'react';
import { useRef, useCallback, useState } from 'react';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import { Button, Paragraph, toast } from '@contour/ui-templates/components';
import { InputRestrictions } from 'src/types';
import {
  buildField,
  Field,
  Form,
  FormFieldType
} from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../i18n';
import {
  useFormAction,
  useFormDraftActions,
  useFormPayload
} from '../../hooks';

type InternalRejectData = {
  returnReason: string;
};

const ActionInternalReject = () => {
  const t = useAppI18nContext();
  const modalRef = useRef<OneModalElement>();
  const formRef = useRef<HTMLFormElement>(null);
  const { rejectDraft, pending } = useFormDraftActions();
  const { commentPayload } = useFormPayload();
  const { goRedirect } = useFormAction();
  const [formData, setFormData] = useState<InternalRejectData>({
    returnReason: ''
  });

  const submit = useCallback(
    ({ returnReason }: InternalRejectData) => {
      rejectDraft?.(returnReason || commentPayload().draftComment)
        .then(() => {
          toast.success({
            title: t('toast:internalReject', { context: 'success' })
          });
          goRedirect();
        })
        .catch(error => {
          toast.error(
            {
              title: t('toast:internalReject', { context: 'failed' }),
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
    },
    [commentPayload, goRedirect, rejectDraft, t]
  );

  return rejectDraft ? (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
      onClose={() => {
        setFormData({ returnReason: '' });
      }}
    >
      {{
        trigger: <Button label={t('button:internalReject')} />,
        header: t('title:internalReject'),
        body: (
          <Form
            ref={formRef}
            disabled={pending}
            value={formData}
            onChange={nextValue => {
              setFormData(nextValue);
            }}
          >
            <Paragraph fill margin={{ bottom: 'large' }}>
              {t('text:internalRejection')}
            </Paragraph>
            <Field
              margin="none"
              input={buildField(
                {
                  type: FormFieldType.TextArea,
                  name: 'returnReason',
                  label: t('field', { context: 'returnReason' }),
                  showOptional: true,
                  config: {
                    maxLength: InputRestrictions.length1000
                  }
                },
                t
              )}
            />
          </Form>
        ),
        action: (
          <Button
            primary
            disabled={pending}
            label={t('button:return')}
            onClick={() => {
              submit(formData);
            }}
          />
        )
      }}
    </OneModal>
  ) : null;
};

export default ActionInternalReject;

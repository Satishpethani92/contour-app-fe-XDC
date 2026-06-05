import React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { OneModal, OneModalElement } from '@contour/ui-templates';
import {
  Box,
  Button,
  Paragraph,
  toast
} from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import useQuery, { QueryKey } from 'src/appv2/hooks/useQuery';
import { Field, Form, FormFieldType } from 'src/appv2/components/Form';
import { useAppI18nContext } from '../../../../i18n';
import { useFormValue } from '../../../../hooks';
import { templatedataSelector } from '../../../../redux';
import { saveTemplate } from '../../redux';

export type TemplateSaveProps<T> = {
  data: T;
  onSave?: () => void;
};

type SaveTemplateData = {
  templateTitle: string;
};

const ActionSaveAsTemplate = () => {
  const t = useAppI18nContext();
  const [, setTemplateQuery] = useQuery(QueryKey.template);
  const [dispatch, pending] = useAppDispatch();
  const { formValue } = useFormValue();
  const template = useSelector(templatedataSelector);
  const modalRef = useRef<OneModalElement>();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState<SaveTemplateData>({
    templateTitle: ''
  });
  const [valid, setValid] = useState(false);

  useEffect(() => {
    setFormData({ templateTitle: template?.title ?? '' });
    setValid(!!template);
  }, [template]);

  const submit = useCallback(
    ({ templateTitle }: SaveTemplateData, id?: string) => {
      dispatch(saveTemplate({ id, title: templateTitle, payload: formValue }))
        .then(({ id: templateId }) => {
          toast.success({
            title: t('toast:saveAsTemplate', {
              context: id ? 'overwrite' : 'save'
            })
          });
          modalRef.current?.close();
          setTemplateQuery(templateId);
        })
        .catch(() => {
          toast.error({
            title: t('toast:saveAsTemplate', { context: 'failed' })
          });
        });
    },
    [dispatch, modalRef, formValue, setTemplateQuery, t]
  );

  return (
    <OneModal
      ref={modalRef}
      containerProps={{ width: '560px' }}
      cancel={{ disabled: pending, label: t('common.button.cancel') }}
    >
      {{
        header: t('title', { context: 'saveAsTemplate' }),
        trigger: <Button label={t('button:saveAsTemplate')} />,
        body: (
          <Form
            ref={formRef}
            value={formData}
            disabled={pending}
            validate="change"
            onValidate={({ valid: nextValid }) => {
              /**
               * @description https://fb.me/setstate-in-render
               * use setTimeout task to queue after render.
               */
              setTimeout(() => {
                setValid(nextValid);
              });
            }}
            onChange={nextValue => {
              setFormData(nextValue);
            }}
          >
            <Paragraph fill margin={{ bottom: 'large' }}>
              {t('description', { context: 'saveAsTemplate' })}
            </Paragraph>
            <Field
              margin="none"
              input={{
                type: FormFieldType.TextInput,
                name: 'templateTitle',
                label: t('field', { context: 'templateTitle' }),
                required: true
              }}
            />
          </Form>
        ),
        action: (
          <Box direction="row" gap="small">
            {!!template && (
              <Button
                disabled={!valid || pending}
                label={t('button:overwrite')}
                onClick={() => {
                  submit(formData, template.id);
                }}
                primary
              />
            )}
            <Button
              disabled={!valid || pending}
              label={t('button:save')}
              onClick={() => {
                submit(formData);
              }}
              primary
            />
          </Box>
        )
      }}
    </OneModal>
  );
};

export default ActionSaveAsTemplate;

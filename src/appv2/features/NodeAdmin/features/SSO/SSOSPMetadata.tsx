import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo
} from 'react';
import { useSelector } from 'react-redux';
import { Button, toast } from '@contour/ui-templates/components';
import { useAppDispatch } from 'src/store';
import {
  Form,
  Field,
  buildField,
  FormElement
} from 'src/appv2/components/Form';
import { editSAMLMetadata } from 'src/appv2/services/sso';
import { SAMLMetadata } from 'src/types';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import { useAppI18nContext } from './i18n';
import { providerMetadataFormFields } from './metadata';
import {
  metadataSelector,
  sendSaml,
  configureSamlMetadata,
  hasMetadataSelector
} from './redux';
import SSOSPMetadataDownload from './SSOSPMetadataDownload';

const SSOSPMetadata = () => {
  const t = useAppI18nContext();
  const [dispatch, pending] = useAppDispatch();
  const metadata = useSelector(metadataSelector);
  const hasMetadata = useSelector(hasMetadataSelector);
  const [edit, setEdit] = useState(false);
  const [value, setValue] = useState(metadata);
  const [valid, setValid] = useState(false);

  const formRef = useRef<FormElement>(null);

  useEffect(() => {
    setValue(metadata);
  }, [metadata]);

  const submit = useCallback(
    async (nextValue: SAMLMetadata | null) => {
      try {
        if (!nextValue) return;

        await dispatch(
          sendSaml(() =>
            editSAMLMetadata(nextValue).then(() =>
              configureSamlMetadata(nextValue)
            )
          )
        );

        setEdit(false);

        toast.success({ title: t('toast:metadataConfigured') });
      } catch (e) {
        toast.error({ title: (e as Error).message });
      }
    },
    [dispatch, t]
  );

  const disabledDownload = useMemo(
    () => edit || !hasMetadata,
    [edit, hasMetadata]
  );

  return (
    <BasePanel
      title={t('serviceProviderMetadata')}
      action={{
        edit,
        disabled: pending,
        onEdit: setEdit,
        onCancel: () => {
          formRef.current?.reset();
        }
      }}
    >
      <Form
        ref={formRef}
        readOnly={!edit}
        disabled={pending}
        value={value}
        validate="change"
        onChange={nextValue => {
          setValue(nextValue);
        }}
        onValidate={({ valid: nextValid }) => {
          setValid(nextValid);
        }}
        onSubmit={({ value: nextValue }) => {
          submit(nextValue);
        }}
        onReset={() => {
          setValue(metadata);
        }}
      >
        {providerMetadataFormFields.map(field => (
          <Field key={field.name} input={buildField(field, t)} />
        ))}
        {edit && (
          <Button
            primary
            alignSelf="start"
            label={t('save')}
            disabled={!valid || pending}
            type="submit"
          />
        )}
      </Form>
      <SSOSPMetadataDownload disabled={disabledDownload} />
    </BasePanel>
  );
};

export default SSOSPMetadata;

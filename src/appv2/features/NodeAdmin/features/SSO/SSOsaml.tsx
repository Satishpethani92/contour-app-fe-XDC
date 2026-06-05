import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef
} from 'react';
import { useSelector } from 'react-redux';
import { OneHeading, OneTable, OneTableColumn } from '@contour/ui-templates';
import { Box, Button, toast } from '@contour/ui-templates/components';
import {
  Form,
  FormElement,
  Field,
  FormFieldMetadata,
  buildField,
  buildFields
} from 'src/appv2/components/Form';
import { useAppDispatch } from 'src/store';
import { SAMLInformation, SAMLAttributeMapping } from 'src/types';
import { editSAML } from 'src/appv2/services/sso';
import { userCurrentSelector } from 'src/appv2/modules/user';
import BasePanel from 'src/appv2/features/NodeAdmin/components/BasePanel';
import { useAppI18nContext } from './i18n';
import { samlFormFields, samlInfoFormFields } from './metadata';
import {
  samlInformationSelector,
  requestingSelector,
  sendSaml,
  configureSamlInformation,
  SSORequest
} from './redux';
import SSOsamlUpload from './SSOsamlUpload';

type FormValue = Omit<SAMLInformation, 'attributeMapping'> &
  SAMLAttributeMapping;

// TODO: create form value transform and normalize utils under form component.
const transform = (samlInfo: SAMLInformation): FormValue => {
  const { attributeMapping, ...rest } = samlInfo;
  return { ...rest, ...attributeMapping };
};

const normalize = (formValue: FormValue): SAMLInformation => {
  const { username, email, userRole, displayName, ...rest } = formValue;
  return {
    ...rest,
    attributeMapping: {
      username: username.trim(),
      email: email.trim(),
      userRole: userRole.trim(),
      displayName
    }
  };
};

const SSOsaml = () => {
  const t = useAppI18nContext();
  const user = useSelector(userCurrentSelector);
  const [dispatch, pending] = useAppDispatch();
  const requesting = useSelector(requestingSelector);
  const samlInformation = useSelector(samlInformationSelector);
  const formValue = useMemo(
    () => samlInformation && transform(samlInformation),
    [samlInformation]
  );
  const [edit, setEdit] = useState(false);
  const [value, setValue] = useState(formValue);
  const [valid, setValid] = useState(false);

  const formRef = useRef<FormElement>(null);

  useEffect(() => {
    setValue(formValue);
  }, [formValue]);

  const columns: OneTableColumn<FormFieldMetadata>[] = [
    {
      label: t('contourFieldName'),
      key: 'label',
      cellProps: {
        size: '25%'
      }
    },
    {
      label: t('attributeName'),
      format: ({ label, ...field }) => (
        <Field input={field as FormFieldMetadata} margin="none" />
      )
    }
  ];

  const submit = useCallback(
    async (nextValue: FormValue | null) => {
      try {
        const data = nextValue && normalize(nextValue);
        if (!data) return;

        user?.scopedId &&
          (await dispatch(
            sendSaml(() =>
              editSAML(data).then(() =>
                configureSamlInformation({ data, scopedId: user.scopedId })
              )
            )
          ));

        setEdit(false);

        toast.success({
          title: t('toast:sentForApproval', { type: SSORequest.edit })
        });
      } catch (e) {
        toast.error({ title: (e as Error).message });
      }
    },
    [dispatch, t, user?.scopedId]
  );

  return (
    <BasePanel
      title={t('saml')}
      action={{
        edit,
        disabled: !!requesting || pending,
        onEdit: setEdit,
        onCancel: () => {
          formRef.current?.reset();
        }
      }}
    >
      <SSOsamlUpload
        edit={edit}
        disabled={pending}
        onUpload={idpValue => {
          setValue(
            currentValue => ({ ...currentValue, ...idpValue } as FormValue)
          );
        }}
      />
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
          setValue(formValue);
        }}
      >
        {samlFormFields.map(field => (
          <Field key={field.name} input={buildField(field, t)} />
        ))}
        <Box pad={{ vertical: 'large' }} border="horizontal">
          <OneHeading level="3">{t('attributeMapping')}</OneHeading>
        </Box>
        <OneTable
          data={buildFields(samlInfoFormFields, t)}
          columns={columns}
          alignSelf="start"
        />
      </Form>
      {edit && (
        <Button
          primary
          alignSelf="start"
          label={t('save')}
          margin={{ top: 'large' }}
          disabled={!valid || pending}
          onClick={() => {
            formRef.current?.submit();
          }}
        />
      )}
    </BasePanel>
  );
};

export default SSOsaml;

import {
  FormFieldMetadata,
  FormFieldType,
  validator
} from 'src/appv2/components/Form';
import { isEmpty as isEmptyFn } from 'src/appv2/utils/validation';

const isEmpty = [validator(isEmptyFn, 'validation:pleaseFillIn')];

export const samlFormFields: FormFieldMetadata[] = [
  {
    name: 'idpEntityId',
    label: 'entityId',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'singleSignOnServiceEndPoint',
    label: 'ssoEndpoint',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'nameIDFormat',
    label: 'nameIdFormat',
    value: 'Email address',
    type: FormFieldType.StaticText
  },
  {
    name: 'authRequestSigned',
    label: 'authRequestSigned',
    readOnly: true,
    checked: true,
    type: FormFieldType.CheckBox
  },
  {
    name: 'wantAssertionSigned',
    label: 'wantAssertionSigned',
    readOnly: true,
    checked: true,
    type: FormFieldType.CheckBox
  },
  {
    name: 'idpCert',
    label: 'idpCertificate',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextArea
  }
];

export const samlInfoFormFields: FormFieldMetadata[] = [
  {
    name: 'username',
    label: 'username',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'email',
    label: 'email',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'userRole',
    label: 'userRole',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'displayName',
    label: 'displayName',
    type: FormFieldType.TextInput
  }
];

export const providerMetadataFormFields: FormFieldMetadata[] = [
  {
    name: 'deploymentDomain',
    label: 'deploymentDomain',
    placeholder: 'enterDomain',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'nameIDFormat',
    label: 'nameIdFormat',
    value: 'Email address',
    type: FormFieldType.StaticText
  },
  {
    name: 'authRequestSigned',
    label: 'authRequestSigned',
    readOnly: true,
    checked: true,
    type: FormFieldType.CheckBox
  },
  {
    name: 'wantAssertionSigned',
    label: 'wantAssertionSigned',
    readOnly: true,
    checked: true,
    type: FormFieldType.CheckBox
  },
  {
    name: 'keystorePath',
    label: 'keystorePath',
    placeholder: 'enterFilePath',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'keystorePassword',
    label: 'keystorePassword',
    placeholder: 'enterPassword',
    required: true,
    validation: isEmpty,
    type: FormFieldType.PasswordInput
  },
  {
    name: 'aliasName',
    label: 'keyAlias',
    placeholder: 'enterKeyAlias',
    required: true,
    validation: isEmpty,
    type: FormFieldType.TextInput
  },
  {
    name: 'keyPassword',
    label: 'keyPassword',
    placeholder: 'enterPassword',
    required: true,
    validation: isEmpty,
    type: FormFieldType.PasswordInput
  }
];

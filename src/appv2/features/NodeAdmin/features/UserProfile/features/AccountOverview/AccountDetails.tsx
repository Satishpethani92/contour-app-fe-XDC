import React, { useState, useEffect } from 'react';
import Panel from 'src/appv2/components/Panel';
import { userCurrentSelector } from 'src/appv2/modules/user';
import { useSelector } from 'react-redux';
import {
  Form,
  Field,
  buildField,
  FormFieldMetadata,
  FormFieldType
} from 'src/appv2/components/Form';
import { DateTimeFormat, formatDateTime } from 'src/appv2/utils/moment';
import { useAppI18nContext } from './i18n';
import { lastLoggedInSelector } from './redux';

export const AccountDetailsFormFields: FormFieldMetadata[] = [
  {
    name: 'displayName',
    label: 'fullName',
    type: FormFieldType.StaticText
  },
  {
    name: 'email',
    label: 'email',
    type: FormFieldType.StaticText
  },
  {
    name: 'lastLoggedIn',
    label: 'lastLoggedIn',
    type: FormFieldType.StaticText
  }
];

const AccountDetails = () => {
  const mt = useAppI18nContext();
  const user = useSelector(userCurrentSelector);
  const lastLoggedIn = formatDateTime(
    useSelector(lastLoggedInSelector),
    DateTimeFormat.LongDateShortTimeWithGMT
  );
  const [value, setValue] = useState({
    displayName: user?.displayName,
    email: user?.email,
    lastLoggedIn
  });

  useEffect(() => {
    setValue({
      displayName: user?.displayName,
      email: user?.email,
      lastLoggedIn
    });
  }, [user, lastLoggedIn]);

  return (
    <Panel
      containerProps={{ pad: 'large', gap: 'large' }}
      title={mt('accountDetails')}
    >
      <Form value={value}>
        {AccountDetailsFormFields.map(field => (
          <Field key={field.name} input={buildField(field, mt)} />
        ))}
      </Form>
    </Panel>
  );
};

export default AccountDetails;

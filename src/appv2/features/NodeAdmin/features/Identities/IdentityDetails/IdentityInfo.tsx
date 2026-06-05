import React from 'react';
import { Grid } from '@contour/ui-templates/components';
import { Form, Field } from 'src/appv2/components/Form';
import Panel from 'src/appv2/components/Panel';
import {
  useNodeIdentityDetailsAsFormValue,
  useNodeIdentityDetails
} from '../hooks';
import { useAppI18nContext } from '../i18n';

export default () => {
  const t = useAppI18nContext();
  const nodeIdentityDetails = useNodeIdentityDetails();
  const formValue = useNodeIdentityDetailsAsFormValue(nodeIdentityDetails);

  return (
    <Panel
      containerProps={{ pad: 'large' }}
      title={t('identityDetails')}
      message={
        !nodeIdentityDetails
          ? {
              type: 'error',
              message: t('identityNotFound_help')
            }
          : undefined
      }
    >
      <Form value={formValue}>
        <Grid columns={['50%', '50%']}>
          <Field
            input={{
              label: t('status'),
              name: 'status',
              type: 'StaticText'
            }}
          />
          <Field
            input={{
              label: t('role'),
              name: 'role',
              type: 'StaticText'
            }}
          />
          <Field
            input={{
              label: t('companyName'),
              name: 'legalName',
              type: 'StaticText'
            }}
          />
          <Field
            input={{
              label: t('companyAddress'),
              name: 'address',
              type: 'StaticText'
            }}
          />
          <Field
            input={{
              label: t('leiCode'),
              name: 'lei',
              type: 'StaticText'
            }}
          />
          <Field
            input={{
              label: t('swiftOrBicCode'),
              name: 'swiftBic',
              type: 'StaticText'
            }}
          />
        </Grid>
      </Form>
    </Panel>
  );
};

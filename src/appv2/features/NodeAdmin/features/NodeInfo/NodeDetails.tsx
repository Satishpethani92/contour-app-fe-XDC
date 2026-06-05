import React from 'react';
import Panel from 'src/appv2/components/Panel';

import { useSelector } from 'react-redux';
import {
  Form,
  Field,
  buildField,
  FormFieldMetadata,
  FormFieldType
} from 'src/appv2/components/Form';
import { useAppI18nContext } from './i18n';
import { nodeDetailsSelector } from './redux';

export const NodeDetailsFormFields: FormFieldMetadata[] = [
  {
    name: 'version',
    label: 'contourVersion',
    type: FormFieldType.StaticText
  },
  {
    name: 'x500name',
    label: 'nodeX500Name',
    type: FormFieldType.StaticText
  }
];

const NodeDetails = () => {
  const t = useAppI18nContext();
  const nodeDetails = useSelector(nodeDetailsSelector);
  return (
    <Panel
      containerProps={{ pad: 'large', gap: 'large' }}
      title={t('nodeDetails')}
    >
      <Form value={nodeDetails}>
        {NodeDetailsFormFields.map(field => (
          <Field key={field.name} input={buildField(field, t)} />
        ))}
      </Form>
    </Panel>
  );
};

export default NodeDetails;

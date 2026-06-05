import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { AdviceOfRefusalFields } from '../../../../../redux';
import { AdviceForRefusalTemplate } from '../../../../MessageTemplates';

export const AdviceOfRefusal = (props: AdviceOfRefusalFields) => {
  return (
    <Form value={props}>
      <AdviceForRefusalTemplate readOnly={true} />
    </Form>
  );
};

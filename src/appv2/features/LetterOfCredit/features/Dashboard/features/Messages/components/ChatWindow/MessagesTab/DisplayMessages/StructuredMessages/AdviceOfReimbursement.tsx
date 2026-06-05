import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { AdviceOfReimbursementTemplateFields } from '../../../../../redux';
import { AdviceOfReimbursementTemplate } from '../../../../MessageTemplates';

export const AdviceOfReimbursement = (
  props: AdviceOfReimbursementTemplateFields
) => {
  return (
    <Form value={props}>
      <AdviceOfReimbursementTemplate readOnly={true} />
    </Form>
  );
};

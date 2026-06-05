import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { BillingMessageTemplateFields } from '../../../../../redux';
import { BillOfInstructionTemplate } from '../../../../MessageTemplates';

export const BillOfInstructions = (props: BillingMessageTemplateFields) => {
  return (
    <Form value={props}>
      <BillOfInstructionTemplate readOnly={true} />
    </Form>
  );
};

import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { AdviceOfDischargeMessageTemplateFields } from '../../../../../redux';
import { AdviceForDischargeTemplate } from '../../../../MessageTemplates';

export const AdviceOfDischarge = (
  props: AdviceOfDischargeMessageTemplateFields
) => {
  return (
    <Form value={props}>
      <AdviceForDischargeTemplate readOnly={true} />
    </Form>
  );
};

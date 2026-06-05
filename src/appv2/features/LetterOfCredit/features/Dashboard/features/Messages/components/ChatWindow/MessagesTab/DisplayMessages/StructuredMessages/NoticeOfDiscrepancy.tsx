import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { NoticeOfDiscrepancyFields } from '../../../../../redux';
import { NoticeOfDiscrepancyTemplate } from '../../../../MessageTemplates';

export const NoticeOfDiscrepancy = (props: NoticeOfDiscrepancyFields) => {
  return (
    <Form value={props}>
      <NoticeOfDiscrepancyTemplate
        readOnly={true}
        charges={{ toDeduct: props.chargesToDeduct, toAdd: props.chargesToAdd }}
      />
    </Form>
  );
};

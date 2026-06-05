import React from 'react';
import { Form } from '@contour/ui-templates/components';
import { AuthorisationToPayFields } from '../../../../../redux';
import { AuthorizationToPayTemplate } from '../../../../MessageTemplates';

export const AuthorisationToPay = (props: AuthorisationToPayFields) => {
  return (
    <Form value={props}>
      <AuthorizationToPayTemplate
        readOnly={true}
        charges={{ toDeduct: props.chargesToDeduct }}
      />
    </Form>
  );
};

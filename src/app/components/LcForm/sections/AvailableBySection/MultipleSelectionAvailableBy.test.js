import { waitFor } from '@testing-library/react';
import React from 'react';

import TestUtils from '../../../../utils/TestUtils';

import MultipleSelectionAvailableBy from './MultipleSelectionAvailableBy';

describe('Multiple Selection Available By', () => {
  it('should show component', async () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        cordaVersions: []
      }
    })(
      <MultipleSelectionAvailableBy
        availableTypeOptions={[
          {
            label: 'pipes.enum.availabilityTypeOptions.option.sight',
            value: 'SIGHT'
          },
          {
            label: 'pipes.enum.availabilityTypeOptions.option.deferredPayment',
            value: 'DEFERRED_PAYMENT'
          },
          {
            label: 'pipes.enum.availabilityTypeOptions.option.acceptance',
            value: 'ACCEPTANCE'
          },
          {
            label: 'pipes.enum.availabilityTypeOptions.option.negotiation',
            value: 'NEGOTIABLE_CREDIT'
          }
        ]}
        content={{
          typeCredits: []
        }}
        amendments={{}}
        hasChange={() => {}}
        onChange={() => {}}
        isFieldModified={() => {}}
        isFieldAmended={() => {}}
        hasFieldError={() => {}}
        renderFieldHintIcon={() => () => {}}
        renderFieldHintContent={() => {}}
        disabled={false}
        isFormCreatable={false}
        isFormEditable={false}
      />
    );
    await waitFor(() => {
      expect(el.queryByTestId('type-credits')).toBeInTheDocument();
    });
  });
});

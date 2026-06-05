import { waitFor } from '@testing-library/react';
import React from 'react';

import { DC_AT_BENIFICIARY } from '../../../../mockData/DC/DCAtBenificiary';
import { NEW_DC } from '../../../../mockData/DC/newDC';
import {
  CORDA_VERSION_5_MOCK,
  CORDA_VERSION_6_MOCK
} from '../../../../mockData/indentity/cordaVersion';
import TestUtils from '../../../../utils/TestUtils';

import AvailableBySection from './index';

const SINGLE_PAYMENT_CLASS = 'typeCredit';
const MIXPAYMENT_CLASS = 'type-credits';

const testComponent = () => {
  return function TestComponent() {
    return <div></div>;
  };
};

describe('Available By Section', () => {
  it('should show single payment component for beneficiary when DC at v5', async () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        currentIdentity: CORDA_VERSION_6_MOCK.CORP_B,
        cordaVersions: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_5_MOCK.CORP_C,
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ],
        corporates: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_5_MOCK.CORP_C
        ],
        banks: [
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ]
      }
    })(
      <AvailableBySection
        content={DC_AT_BENIFICIARY}
        bankOptions={undefined}
        disabled={false}
        typeOptions={undefined}
        onChange={() => null}
        hasChange={() => null}
        isFieldModified={() => null}
        isFieldAmended={() => null}
        renderFieldHintIcon={testComponent}
        renderFieldHintContent={() => <div></div>}
        hasFieldError={() => false}
        isFormCreatable={true}
        isFormEditable={true}
        amendments={{}}
        contractVersion={'5.0.0'}
      />
    );
    await waitFor(() => {
      expect(el.queryByTestId(SINGLE_PAYMENT_CLASS)).toBeInTheDocument();
    });
  });

  it('should show single payment component for applicant when only benificiary at v5', async () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        currentIdentity: CORDA_VERSION_6_MOCK.CORP_B,
        cordaVersions: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_5_MOCK.CORP_C,
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ],
        corporates: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_5_MOCK.CORP_C
        ],
        banks: [
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ]
      }
    })(
      <AvailableBySection
        content={NEW_DC}
        bankOptions={undefined}
        disabled={false}
        typeOptions={undefined}
        onChange={() => null}
        hasChange={() => null}
        isFieldModified={() => null}
        isFieldAmended={() => null}
        renderFieldHintIcon={testComponent}
        renderFieldHintContent={() => <div></div>}
        hasFieldError={() => false}
        isFormCreatable={true}
        isFormEditable={true}
        amendments={{}}
        contractVersion={null}
      />
    );
    await waitFor(() => {
      expect(el.queryByTestId(SINGLE_PAYMENT_CLASS)).toBeInTheDocument();
    });
  });

  it('should show single payment component for applicant when only issuing bank at v5', async () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        currentIdentity: CORDA_VERSION_6_MOCK.CORP_B,
        cordaVersions: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_6_MOCK.CORP_C,
          CORDA_VERSION_5_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ],
        corporates: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_6_MOCK.CORP_C
        ],
        banks: [
          CORDA_VERSION_5_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ]
      }
    })(
      <AvailableBySection
        content={NEW_DC}
        bankOptions={undefined}
        disabled={false}
        typeOptions={undefined}
        onChange={() => null}
        hasChange={() => null}
        isFieldModified={() => null}
        isFieldAmended={() => null}
        renderFieldHintIcon={testComponent}
        renderFieldHintContent={() => <div></div>}
        hasFieldError={() => false}
        isFormCreatable={true}
        isFormEditable={true}
        amendments={{}}
        contractVersion={null}
      />
    );
    await waitFor(() => {
      expect(el.queryByTestId(SINGLE_PAYMENT_CLASS)).toBeInTheDocument();
    });
  });

  it('should show single payment component for applicant when all parties at v6', async () => {
    const el = TestUtils.renderWithWrapper({
      identity: {
        currentIdentity: CORDA_VERSION_6_MOCK.CORP_B,
        cordaVersions: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_6_MOCK.CORP_C,
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ],
        corporates: [
          CORDA_VERSION_6_MOCK.CORP_A,
          CORDA_VERSION_6_MOCK.CORP_B,
          CORDA_VERSION_6_MOCK.CORP_C
        ],
        banks: [
          CORDA_VERSION_6_MOCK.BANK_A,
          CORDA_VERSION_6_MOCK.BANK_B,
          CORDA_VERSION_6_MOCK.BANK_C,
          CORDA_VERSION_6_MOCK.BANK_D,
          CORDA_VERSION_6_MOCK.BANK_E
        ]
      }
    })(
      <AvailableBySection
        content={NEW_DC}
        bankOptions={undefined}
        disabled={false}
        typeOptions={undefined}
        onChange={() => null}
        hasChange={() => null}
        isFieldModified={() => null}
        isFieldAmended={() => null}
        renderFieldHintIcon={testComponent}
        renderFieldHintContent={() => <div></div>}
        hasFieldError={() => false}
        isFormCreatable={true}
        isFormEditable={true}
        amendments={{}}
        contractVersion={null}
      />
    );
    await waitFor(() => {
      expect(el.queryByTestId(MIXPAYMENT_CLASS)).toBeInTheDocument();
    });
  });
});

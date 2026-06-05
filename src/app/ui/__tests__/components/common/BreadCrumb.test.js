import { render } from '@testing-library/react';
import React from 'react';

import BreadCrumb from '../../../components/common/BreadCrumb';

describe('BreadCrumb', () => {
  it("should show items' label", () => {
    const { container } = render(
      <BreadCrumb
        items={[
          { value: 'companySettings', label: 'Company Settings' },
          { value: 'userRoles', label: 'User Roles' },
          { value: 'bb02fda0', label: 'bb02fda0' },
          { value: 'edit-mode', label: 'edit' }
        ]}
        data-testid="breadCrumb"
      />
    );

    expect(container.firstChild).toHaveTextContent('Company Settings');
    expect(container.firstChild).toHaveTextContent('User Roles');
    expect(container.firstChild).toHaveTextContent('bb02fda0');
    expect(container.firstChild).toHaveTextContent('edit');
  });

  it('can customize separator', () => {
    const { container } = render(
      <BreadCrumb
        separator=">"
        items={[
          { value: 'companySettings', label: 'Company Settings' },
          { value: 'userRoles', label: 'User Roles' },
          { value: 'bb02fda0', label: 'bb02fda0' },
          { value: 'edit-mode', label: 'edit' }
        ]}
        data-testid="breadCrumb"
      />
    );

    expect(container.firstChild).toHaveTextContent(
      'Company Settings>User Roles>bb02fda0>edit'
    );
  });
});

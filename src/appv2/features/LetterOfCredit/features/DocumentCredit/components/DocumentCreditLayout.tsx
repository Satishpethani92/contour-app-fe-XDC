import React from 'react';
import {
  OneApplicationLayout,
  OneApplicationLayoutProps
} from '@contour/ui-templates';

export type DocumentCreditLayoutProps = {
  children: OneApplicationLayoutProps['children'];
};

const DocumentCreditLayout = ({ children }: DocumentCreditLayoutProps) => {
  return (
    <OneApplicationLayout type="form">
      {{
        ...children,
        header: {
          ...children.header
        }
      }}
    </OneApplicationLayout>
  );
};

export default DocumentCreditLayout;

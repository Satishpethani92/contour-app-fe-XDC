import React from 'react';
import { OneApplicationLayout } from '@contour/ui-templates';
import { ReactNode } from 'react';
import DemandPresentationNav from '../DemandPresentationNav';

export type DemandPresentationLayoutProps = {
  actions: ReactNode;
  main: ReactNode;
};

const DemandPresentationLayout = ({
  actions,
  main
}: DemandPresentationLayoutProps) => (
  <OneApplicationLayout type="form">
    {{
      header: {
        left: <DemandPresentationNav />,
        right: actions
      },
      main
    }}
  </OneApplicationLayout>
);

export default DemandPresentationLayout;

import React, { useMemo } from 'react';
import { OneHeading } from '@contour/ui-templates';
import {
  Box,
  BreadCrumb,
  BreadCrumbItemProps
} from '@contour/ui-templates/components';

type MainTwoColumnLayoutChildren = {
  left?: React.ReactNode;
  right?: React.ReactNode;
};

type MainTwoColumnLayoutProps = {
  action?: React.ReactNode;
  title?: string;
  subtitle?: React.ReactNode;
  crumbs?: BreadCrumbItemProps[];
  children: React.ReactNode | MainTwoColumnLayoutChildren;
};

const MainTwoColumnLayout = ({
  action,
  title,
  subtitle,
  crumbs,
  children
}: MainTwoColumnLayoutProps) => {
  const { left, right } = children as MainTwoColumnLayoutChildren;
  const isTwoColumn = !!(left || right);

  const header = useMemo(() => {
    let layoutTitle = title && <OneHeading level="1">{title}</OneHeading>;

    if (subtitle) {
      layoutTitle = (
        <Box gap="small">
          {layoutTitle}
          <OneHeading level="5" fill>
            {subtitle}
          </OneHeading>
        </Box>
      );
    }

    if (action) {
      layoutTitle = (
        <Box
          direction="row"
          gap="small"
          align="start"
          justify={layoutTitle ? 'between' : 'end'}
        >
          {layoutTitle}
          {action}
        </Box>
      );
    }
    return layoutTitle;
  }, [action, title, subtitle]);

  return (
    <Box fill overflow="auto">
      <Box flex={false} pad="large" gap="large">
        <Box gap="small" {...({ children: undefined } as any)}>
          {crumbs && <BreadCrumb list={crumbs} />}
          {header}
        </Box>
        {isTwoColumn ? (
          <Box direction="row" justify="between" gap="large">
            {left && <Box basis="full">{left}</Box>}
            {right && (
              <Box basis="1/3" width={{ min: '360px' }}>
                {right}
              </Box>
            )}
          </Box>
        ) : (
          (children as React.ReactNode)
        )}
      </Box>
    </Box>
  );
};

MainTwoColumnLayout.defaultProps = {
  action: undefined,
  title: undefined,
  subtitle: undefined,
  crumbs: undefined
};

export default MainTwoColumnLayout;

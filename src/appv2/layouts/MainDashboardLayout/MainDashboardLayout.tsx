import React from 'react';
import { OneHeading, OneModal } from '@contour/ui-templates';
import {
  Box,
  Button,
  BreadCrumb,
  BreadCrumbItemProps,
  useAlert,
  UseAlertOptions
} from '@contour/ui-templates/components';
import { Info } from '@contour/ui-templates/icons';

type MainDashboardLayoutChildren = {
  modalHeader?: string;
  modalBody?: React.ReactNode;
  content?: React.ReactNode;
};

type TitleContainerProps = {
  left?: string;
  right?: React.ReactNode;
};

type MainDashboardLayoutProps = {
  title?: string | TitleContainerProps;
  subtitle?: string;
  crumbs?: BreadCrumbItemProps[];
  message?: UseAlertOptions;
  children?: React.ReactNode | MainDashboardLayoutChildren;
};

const MainDashboardLayout = ({
  title,
  subtitle,
  crumbs,
  message,
  children
}: MainDashboardLayoutProps) => {
  const Alert = useAlert(message);

  const { modalHeader, modalBody, content } =
    children as MainDashboardLayoutChildren;

  const showModal = !!(modalHeader || modalBody);

  const { left, right } = title as TitleContainerProps;

  return (
    <Box fill overflow="auto">
      <Box flex={false} pad="large">
        {crumbs && (
          <Box margin={{ bottom: 'medium' }}>
            <BreadCrumb list={crumbs} />
          </Box>
        )}
        {title && (
          <Box margin={{ bottom: 'large' }}>
            <Box direction="row" align="center" justify="between">
              <Box direction="row" align="center">
                <OneHeading level="1" margin={{ right: 'small' }}>
                  {left ?? title}
                </OneHeading>
                {showModal && (
                  <OneModal
                    close
                    containerProps={{ width: '460px', pad: 'small' }}
                  >
                    {{
                      trigger: (
                        <Button>
                          <Info color="dark-4" />
                        </Button>
                      ),
                      header: modalHeader,
                      body: modalBody
                    }}
                  </OneModal>
                )}
              </Box>
              {right}
            </Box>
            {subtitle && (
              <OneHeading margin={{ top: 'small' }} level="4">
                {subtitle}
              </OneHeading>
            )}
          </Box>
        )}
        {Alert && <Box margin={{ bottom: 'large' }}>{Alert}</Box>}
        {content}
      </Box>
    </Box>
  );
};

MainDashboardLayout.defaultProps = {
  title: undefined,
  subtitle: undefined,
  children: undefined,
  crumbs: undefined,
  message: undefined
};

export default MainDashboardLayout;

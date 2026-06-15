import React from 'react';
import { PropsWithChildren, ReactNode, useContext } from 'react';
import { OneApplicationLayout, OneHeading } from '@contour/ui-templates';
import {
  Box,
  BoxExtendedProps,
  ResponsiveContext
} from '@contour/ui-templates/components';
import Logo from 'src/appv2/components/Logo';
import waveBackgroundImage from 'src/assets/images/banner/wave_background.svg';
import ContourHelpLink from 'src/appv2/components/ContourHelpLink';

export type ScaffoldContentProps = BoxExtendedProps & {
  title: ReactNode;
  subTitle?: ReactNode;
};

const widthLimit = {
  small: '325px',
  medium: '576px',
  large: '576px'
} as { [key: string]: string };

export const ScaffoldContent = ({
  children,
  title,
  subTitle,
  ...props
}: PropsWithChildren<ScaffoldContentProps>) => {
  const responsiveSize = useContext(ResponsiveContext);
  return (
    <Box
      flex
      data-testid="login-form"
      align="center"
      justify="center"
      {...props}
    >
      <Box
        gap="large"
        width={{
          max: widthLimit[responsiveSize] ?? widthLimit.small,
          width: '100%'
        }}
        background="white"
        round="xsmall"
        height={{ max: '700px' }}
        overflow="auto"
      >
        <Box
          flex={false}
          gap="large"
          pad={{ horizontal: 'xlarge', vertical: 'xlarge' }}
        >
          <Box fill="horizontal" gap="small">
            {title && <OneHeading>{title}</OneHeading>}

            {subTitle}
          </Box>

          {children}
        </Box>
      </Box>
    </Box>
  );
};

export type ScaffoldProps = {
  modal?: ReactNode | null;
  main?: ReactNode | null;
  rightContent?: ReactNode;
};

export const Scaffold = ({ modal, main, rightContent }: ScaffoldProps) => {
  return (
    <OneApplicationLayout>
      {{
        header: {
          left: <Logo />,
          right: <ContourHelpLink />
        },
        main: (
          <>
            <Box
              background={{
                image: `url(${waveBackgroundImage})`,
                position: 'left center',
                size: 'cover',
                color: 'deepBlue'
              }}
              fill
              justify="center"
            >
              {rightContent ? (
                <Box
                  flex
                  direction="row"
                  gap="xxlarge"
                  justify="center"
                  align="center"
                  basis="full"
                  pad={{ horizontal: 'xlarge', vertical: 'xxlarge' }}
                >
                  <Box basis="1/2">{main}</Box>
                  <Box basis="1/2">{rightContent}</Box>
                </Box>
              ) : (
                main
              )}
            </Box>
            {modal}
          </>
        )
      }}
    </OneApplicationLayout>
  );
};
Scaffold.defaultProps = {
  modal: undefined
} as ScaffoldProps;

export default Scaffold;

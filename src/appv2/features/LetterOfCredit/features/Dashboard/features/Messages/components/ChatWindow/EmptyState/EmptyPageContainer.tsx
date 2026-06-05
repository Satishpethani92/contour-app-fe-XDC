import React from 'react';
import { Box, Text, Heading } from '@contour/ui-templates/components';
import { ReactNode } from 'react';

const EmptyPageContainer = ({
  icon,
  title,
  subTitle
}: {
  icon: ReactNode;
  title: string;
  subTitle: string;
}) => {
  return (
    <Box margin="auto" align="center">
      <Box
        background="lightBlue"
        round="full"
        width="72px"
        height="72px"
        align="center"
        justify="center"
      >
        {icon}
      </Box>

      <Heading level={3} margin={{ top: 'large' }}>
        {title}
      </Heading>
      <Text margin={{ top: 'small' }}>{subTitle}</Text>
    </Box>
  );
};

export default EmptyPageContainer;

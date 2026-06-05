import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';

const ThreadItemSubject = ({
  isThreadHighligted,
  subject
}: {
  isThreadHighligted: boolean;
  subject: string;
}) => {
  return (
    <Box flex direction="row" align="center">
      <Text
        weight={600}
        truncate
        color={`${isThreadHighligted ? 'infoBlue' : 'slateGrey'}`}
      >
        {subject}
      </Text>
    </Box>
  );
};

export default ThreadItemSubject;

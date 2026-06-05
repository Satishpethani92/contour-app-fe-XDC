import { Box, Text } from '@contour/ui-templates/components';
import React from 'react';
import { useAppI18nContext } from '../i18n';

const AuditLogNoResults = () => {
  const mt = useAppI18nContext();

  return (
    <Box
      pad={{ vertical: 'small', left: 'small' }}
      fill="horizontal"
      align="center"
      border={{ side: 'top' }}
    >
      <Text color="dark-3">{mt('noResults')}</Text>
    </Box>
  );
};

export default AuditLogNoResults;

import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { appSettingsSelector } from 'src/appv2/modules/app';
import { PublicVersion } from 'src/types';

type PublicVerionItemProps = {
  item: PublicVersion;
};

const PublicVersionItem = ({ item }: PublicVerionItemProps) => {
  return (
    <Box round="5px" background="rgba(0, 0, 0, 0.6)" pad="10px">
      <Text size="xsmall">{item.name}</Text>
      <Text size="xsmall">Version: {item.version}</Text>
      <Text size="xsmall">Git Hash: {item.vcsRef.substring(0, 10)}</Text>
    </Box>
  );
};

const PublicVersionSection = () => {
  const { publicVersions } = useSelector(appSettingsSelector) || {};
  if (process.env.CONTOUR_DEBUG_MODE !== 'true') return null;
  return (
    <Box
      flex
      direction="row"
      gap="20px"
      style={{ position: 'fixed', bottom: '20px', right: '20px' }}
    >
      {publicVersions?.map(item => (
        <PublicVersionItem key={item.name} item={item} />
      ))}
    </Box>
  );
};

export default PublicVersionSection;

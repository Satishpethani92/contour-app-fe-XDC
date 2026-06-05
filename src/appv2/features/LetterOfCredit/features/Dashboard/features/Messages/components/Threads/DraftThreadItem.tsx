import React from 'react';
import { Box, Text } from '@contour/ui-templates/components';
import { useSelector } from 'react-redux';
import { useAppI18nContext } from '../../i18n';
import { composeMessageVersionLabelSelector } from '../../redux';

const DraftThreadItem = () => {
  const mt = useAppI18nContext();
  const composeMessageVersionType = useSelector(
    composeMessageVersionLabelSelector
  );
  return (
    <Box
      pad={{
        vertical: 'small',
        left: 'large',
        right: 'small'
      }}
      flex
      direction="column"
      background="white"
      border="bottom"
      focusIndicator={false}
    >
      <Text weight={600} truncate color="slateGrey">
        {mt('threads', {
          context: 'draftItemTitle',
          versionLabel: composeMessageVersionType
        })}
      </Text>
    </Box>
  );
};

export default DraftThreadItem;

import React from 'react';
import { Box, Text, Tag } from '@contour/ui-templates/components';
import AnchorLink from 'src/appv2/components/AnchorLink';
import { useAppI18nContext } from '../i18n';

type RoleNameDescriptionProps = {
  name: string;
  description: string;
  to: string;
  tag?: boolean;
};

const RoleNameDescription = ({
  name,
  description,
  to,
  tag
}: RoleNameDescriptionProps) => {
  const t = useAppI18nContext();

  return (
    <Box gap="xxsmall">
      <Box direction="row" gap="xsmall">
        <AnchorLink to={to} underline>
          {name}
        </AnchorLink>
        {tag && <Tag value={t('defaultSystemRole') as string} />}
      </Box>
      {description && <Text size="small">{description}</Text>}
    </Box>
  );
};

export default RoleNameDescription;

import React from 'react';
import { useSelector } from 'react-redux';
import { Avatar, Anchor, Box, Text } from '@contour/ui-templates/components';
import { OneHeading } from '@contour/ui-templates/one';
import { User } from '@contour/ui-templates/icons';
import { useAppI18nContext } from '../i18n';
import { heroSelector } from '../redux';

const AdminsHero = () => {
  const mt = useAppI18nContext();
  const hero = useSelector(heroSelector);

  return hero ? (
    <Box
      background="white"
      flex={{ shrink: 0 }}
      margin={{ bottom: 'large' }}
      pad="large"
      round="xxsmall"
    >
      <Box
        alignSelf="center"
        align="center"
        gap="small"
        width={{ max: '556px' }}
      >
        <Avatar background="lightBlue" size="large">
          <User color="white" size="medium" />
        </Avatar>
        <OneHeading level={3}>{mt('inviteToTeam')}</OneHeading>
        <Text textAlign="center">{mt('inviteToTeam.description')}</Text>
        <Anchor label={mt('inviteToTeam.learnMore')} />
      </Box>
    </Box>
  ) : null;
};

export default AdminsHero;

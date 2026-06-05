import { Box } from '@contour/ui-templates/components';
import React from 'react';
import { useSelector } from 'react-redux';
import AnchorLink from 'src/appv2/components/AnchorLink';
import HeaderRight from 'src/appv2/components/HeaderRight';
import { MainRoutes } from 'src/appv2/routes';
import { backToWorkspaceEnabledSelector } from './redux';
import { useAppI18nContext } from './i18n';

const NodeAdminHeaderRight = () => {
  const mt = useAppI18nContext();
  const backToWorkspace = useSelector(backToWorkspaceEnabledSelector);

  let headerRight = <HeaderRight />;

  if (backToWorkspace) {
    headerRight = (
      <Box align="center" justify="end" direction="row">
        <AnchorLink to={MainRoutes.NODE_ADMIN}>
          {mt('backToWorkSpace')}
        </AnchorLink>
        {headerRight}
      </Box>
    );
  }

  return headerRight;
};

export default NodeAdminHeaderRight;

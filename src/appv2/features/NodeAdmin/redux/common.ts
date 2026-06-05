import { UseNavigateOptions } from 'src/appv2/hooks/useNavigation';
import { Nullable } from 'src/types';

export const IDENTIFIER = 'NodeAdmin';

export type NodeAdminNavs = UseNavigateOptions['navs'];

export type NodeAdminState = {
  backToWorkspace: Nullable<boolean>;
  customDashboardNavs: Nullable<NodeAdminNavs>;
};

export type NodeAdminSliceState = {
  [IDENTIFIER]: NodeAdminState;
};

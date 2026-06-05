import { useMemo } from 'react';
import useRouteState from 'src/appv2/hooks/useRouteState';

export default () => {
  const state = useRouteState<{ refresh?: boolean }>();

  return useMemo(() => state?.refresh ?? false, [state]);
};

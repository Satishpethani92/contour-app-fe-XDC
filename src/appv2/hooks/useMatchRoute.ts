import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

/**
 * Find the route that matches the pathname in `routes` collection
 *
 * @returns The matched path as configured in routes
 */
export default (pathname: string, routes: { [k: string]: string }) => {
  return useMemo(
    () =>
      Object.values(routes).find(route =>
        matchPath(pathname, { path: route, exact: true })
      ),
    [pathname, routes]
  );
};

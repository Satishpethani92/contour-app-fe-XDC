import { ReactNode, useMemo, createElement } from 'react';
import { useHistory, matchPath, generatePath } from 'react-router-dom';
import { OneNavigationItemProp } from '@contour/ui-templates';
import { ArrowBack } from '@contour/ui-templates/icons';

export type UseNavigateOptions = {
  navs: (OneNavigationItemProp & {
    route: string;
    params?: { [key: string]: string | number | boolean };
    search?: string;
  })[];
  back?: string;
  header?: ReactNode;
};

// TODO: store user history in state to faciliate route tracking.
export const useNavigation = ({
  navs,
  back,
  header
}: UseNavigateOptions): OneNavigationItemProp[] => {
  const {
    push,
    goBack,
    location: { pathname }
  } = useHistory();

  const items = useMemo(
    () =>
      navs.map(({ route, params, search, ...rest }) => {
        const path = params ? generatePath(route, params) : route;
        const active = !!matchPath(pathname, {
          path
        });

        return {
          ...rest,
          active,
          onClick: () => {
            !active && push({ pathname: path, search });
          }
        };
      }),
    [navs, pathname, push]
  );

  const headerItems = useMemo(() => {
    const headerNavs = [];
    if (header) {
      headerNavs.push({ label: header });
    }
    if (back) {
      headerNavs.push({
        label: back,
        icon: createElement(ArrowBack),
        onClick: () => goBack()
      });
    }
    return headerNavs;
  }, [back, goBack, header]);

  return [...headerItems, ...items];
};

export default useNavigation;

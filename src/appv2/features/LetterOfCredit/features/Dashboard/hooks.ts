import { BreadcrumbsType } from './redux';
import { BreadCrumbItemProps } from '@contour/ui-templates/components';
import { useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import useQuery from 'src/appv2/hooks/useQuery';

export const useNavigationalBreadcrumbs = (breadcrumbs: BreadcrumbsType[]) => {
  const history = useHistory();
  const [typeQuery] = useQuery('type');
  return useMemo(
    () =>
      breadcrumbs.map(({ label, routeTo }) => {
        const crum: BreadCrumbItemProps = {
          label: label
        };
        if (routeTo) {
          crum.onClick = () =>
            history.push({ pathname: routeTo, search: `?type=${typeQuery}` });
        }
        return crum;
      }),
    [breadcrumbs, history, typeQuery]
  );
};

import React from 'react';
import { useMemo } from 'react';
import { generatePath, useHistory } from 'react-router-dom';
import { Button } from '@contour/ui-templates/components';
import useQuery from 'src/appv2/hooks/useQuery';
import {
  useLocActionable,
  useLocId
} from 'src/appv2/features/LetterOfCredit/hooks';
import { routes } from 'src/appv2/features/LetterOfCredit/features/DemandPresentation/routes';
import { useLinearState } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';

const ActionCreatePresentation = () => {
  const t = useAppI18nContext();
  const { replace } = useHistory();
  const [typeQuery] = useQuery('type');
  const locId = useLocId();
  const { presentable, presentDrafting, requestDrafting } = useLocActionable();
  const { linearId } = useLinearState();

  const presentPath = useMemo(
    () =>
      presentable && linearId
        ? {
            pathname: generatePath(routes.Create, {
              id: locId
            }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [linearId, locId, presentable, typeQuery]
  );

  return presentPath ? (
    <Button
      primary
      label={t('button:createPresentation')}
      disabled={presentDrafting || requestDrafting}
      onClick={() => {
        replace(presentPath);
      }}
    />
  ) : null;
};

export default ActionCreatePresentation;

import React from 'react';
import { useMemo } from 'react';
import { generatePath, useHistory } from 'react-router-dom';
import { Button } from '@contour/ui-templates/components';
import useQuery from 'src/appv2/hooks/useQuery';
import {
  useLocActionable,
  useLocId
} from 'src/appv2/features/LetterOfCredit/hooks';
import { routes } from 'src/appv2/features/LetterOfCredit/features/DocumentCredit/routes';
import { useLinearState } from '../../../../hooks';
import { useAppI18nContext } from '../../../../i18n';

const ActionCreateAmendment = () => {
  const t = useAppI18nContext();
  const { replace } = useHistory();
  const [typeQuery] = useQuery('type');
  const locId = useLocId();
  const { amendable, amendDrafting } = useLocActionable();
  const { linearId } = useLinearState();

  const amendPath = useMemo(
    () =>
      amendable && linearId
        ? {
            pathname: generatePath(routes.DocumentCreditAmend, {
              id: locId,
              linearId
            }),
            search: `?type=${typeQuery}`
          }
        : undefined,
    [amendable, linearId, locId, typeQuery]
  );

  return amendPath && !amendDrafting ? (
    <Button
      label={t('button:createAmendment')}
      onClick={() => {
        replace(amendPath);
      }}
    />
  ) : null;
};

export default ActionCreateAmendment;

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { infoToDetailsUI } from './api';
import { useAppI18nContext } from './i18n';
import { NodeIdentitiesDetailsUI, nodeIdentityRawSelector } from './redux';
import { getNodeIdentityStatusI18n } from './utils';

export const useNodeIdentityIdParam = () => {
  const { id } = useParams<{ id: string }>();
  return id;
};

export const useNodeIdentityDetails = () => {
  const id = useNodeIdentityIdParam();
  const nodeIdentity = useSelector(nodeIdentityRawSelector(id));
  return useMemo(
    () => nodeIdentity && infoToDetailsUI(nodeIdentity),
    [nodeIdentity]
  );
};

export const useNodeIdentityDetailsAsFormValue = (
  ui?: NodeIdentitiesDetailsUI
): { [key in keyof NodeIdentitiesDetailsUI]?: string } => {
  const t = useAppI18nContext();
  return useMemo(
    () =>
      ui
        ? {
            ...ui,
            role: t('role', { context: ui.role }),
            status: t(getNodeIdentityStatusI18n(ui))
          }
        : {},
    [t, ui]
  );
};

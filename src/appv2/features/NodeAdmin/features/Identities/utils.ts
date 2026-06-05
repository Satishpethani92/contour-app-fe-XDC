import { generatePath } from 'react-router-dom';
import { routes } from './routes';
import { NodeIdentitiesInfoUI } from './redux/common';

// TODO integration when final model & api spec is available
export const getNodeDetailsRoute = ({ clientId: id }: NodeIdentitiesInfoUI) =>
  generatePath(routes.IdentityDetails, { id });

export const getNodeIdentityStatusI18n = ({ status }: NodeIdentitiesInfoUI) => {
  if (status.suspended) {
    return 'common.label.suspended';
  }
  if (status.active) {
    return 'common.label.active';
  }
  return 'common.label.inactive';
};

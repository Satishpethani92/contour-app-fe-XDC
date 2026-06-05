import { generatePath } from 'react-router-dom';
import { routes } from './routes';

// eslint-disable-next-line import/prefer-default-export
export function getAdminUserPath(id: string) {
  return id && generatePath(routes.AdminUser, { id });
}

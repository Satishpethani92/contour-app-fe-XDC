import { ErrorMessage } from 'src/types';

// eslint-disable-next-line import/prefer-default-export
export const message = (
  tKey: string,
  tParams?: Record<string, any>
): ErrorMessage => ({
  tKey,
  tParams
});
